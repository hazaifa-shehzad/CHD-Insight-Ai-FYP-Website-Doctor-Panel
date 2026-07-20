import axios from "axios";
import type { CaseHistoryItem, CaseHistoryResponse, HistoryQuery } from "@/features/doctor/history/types/history.types";
import { serializeHistoryQuery } from "@/features/doctor/history/utils/history-query.utils";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";
const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API !== "false";
const MOCK_DELAY_MS = 500;
const CHD_TYPES = [
  "Ventricular Septal Defect",
  "Atrial Septal Defect",
  "Tetralogy of Fallot",
  "Transposition of the Great Arteries",
  "Hypoplastic Left Heart Syndrome",
] as const;
const STATUSES = ["completed", "completed", "draft", "ready", "processing", "failed"] as const;

const MOCK_CASES: CaseHistoryItem[] = Array.from({ length: 47 }, (_, index) => {
  const status = STATUSES[index % STATUSES.length]!;
  const isCompleted = status === "completed";
  const isChd = index % 3 !== 0;
  const createdAt = new Date(Date.now() - index * 1000 * 60 * 60 * 26);
  const updatedAt = new Date(createdAt.getTime() + (index % 5) * 1000 * 60 * 75);
  return {
    id: `case-${String(index + 1).padStart(4, "0")}`,
    caseReference: `CHD-${String(260700 + index).padStart(6, "0")}`,
    gestationalAgeWeeks: 19 + (index % 18),
    status,
    predictionResult: isCompleted ? (isChd ? "chd" : "non_chd") : "pending",
    predictedChdType: isCompleted && isChd ? CHD_TYPES[index % CHD_TYPES.length]! : null,
    confidence: isCompleted ? 0.71 + (index % 24) / 100 : null,
    modelVersion: isCompleted ? `Fusion-v1.${index % 3}.0` : null,
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
  };
});

const wait = (duration: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, duration));
const compareNullableNumbers = (left: number | null, right: number | null): number => (left ?? -1) - (right ?? -1);

const getMockHistory = (query: HistoryQuery): CaseHistoryResponse => {
  const search = query.search.trim().toLowerCase();
  const fromTime = query.dateFrom ? new Date(`${query.dateFrom}T00:00:00`).getTime() : null;
  const toTime = query.dateTo ? new Date(`${query.dateTo}T23:59:59.999`).getTime() : null;
  const filtered = MOCK_CASES.filter((item) => {
    const matchesSearch = !search || item.caseReference.toLowerCase().includes(search) || item.predictedChdType?.toLowerCase().includes(search) === true;
    const matchesStatus = query.status === "all" || item.status === query.status;
    const createdTime = new Date(item.createdAt).getTime();
    return matchesSearch && matchesStatus && (fromTime === null || createdTime >= fromTime) && (toTime === null || createdTime <= toTime);
  });

  filtered.sort((left, right) => {
    let result = 0;
    switch (query.sortBy) {
      case "caseReference": result = left.caseReference.localeCompare(right.caseReference); break;
      case "status": result = left.status.localeCompare(right.status); break;
      case "confidence": result = compareNullableNumbers(left.confidence, right.confidence); break;
      case "createdAt": result = new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime(); break;
      case "updatedAt": result = new Date(left.updatedAt).getTime() - new Date(right.updatedAt).getTime(); break;
    }
    return query.sortDirection === "asc" ? result : -result;
  });

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / query.pageSize));
  const page = Math.min(query.page, totalPages);
  const start = (page - 1) * query.pageSize;
  return { items: filtered.slice(start, start + query.pageSize), page, pageSize: query.pageSize, totalItems, totalPages };
};

export const getCaseHistory = async (query: HistoryQuery): Promise<CaseHistoryResponse> => {
  if (USE_MOCK_API) {
    await wait(MOCK_DELAY_MS);
    return getMockHistory(query);
  }
  const response = await axios.get<CaseHistoryResponse>(`${API_BASE_URL}/doctor/cases/history?${serializeHistoryQuery(query)}`, { withCredentials: true });
  return response.data;
};
