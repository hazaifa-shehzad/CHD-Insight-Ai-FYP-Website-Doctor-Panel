import axios from "axios";

import { analysesApi } from "@/features/analyses/api/analyses.api";
import { resultsApi } from "@/features/results/api/results.api";
import { casesApi } from "@/features/cases/api/cases.api";
import { DEFAULT_CASE_QUERY } from "@/features/cases/constants/case.constants";
import type { ClinicalCase } from "@/features/cases/types/case.types";
import { clinicalDataApi } from "@/features/clinical-data/api/clinical-data.api";
import { getCardiumClinicalCompletion } from "@/features/clinical-data/utils/cardium-clinical-snapshot";
import type {
  CaseHistoryItem,
  CaseHistoryResponse,
  HistoryQuery,
} from "@/features/doctor/history/types/history.types";
import { serializeHistoryQuery } from "@/features/doctor/history/utils/history-query.utils";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";
const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API !== "false";
const MOCK_DELAY_MS = 300;

const wait = (duration: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, duration));

async function toHistoryItem(
  clinicalCase: ClinicalCase,
  existing?: CaseHistoryItem,
): Promise<CaseHistoryItem> {
  const [clinicalResponse, analyses] = await Promise.all([
    clinicalDataApi.get(clinicalCase.id),
    analysesApi.listByCase(clinicalCase.id),
  ]);
  const completedAnalysis = analyses
    .filter((analysis) => analysis.status === "COMPLETED")
    .sort(
      (left, right) =>
        new Date(right.completedAt ?? right.updatedAt).getTime() -
        new Date(left.completedAt ?? left.updatedAt).getTime(),
    )[0];
  const result = completedAnalysis
    ? await resultsApi.getResult(completedAnalysis.id).catch(() => null)
    : null;
  const predictionResult = (() => {
    if (
      clinicalCase.status === "draft" ||
      clinicalCase.status === "ready_for_analysis"
    )
      return "not_analysed" as const;
    if (clinicalCase.status === "processing") return "in_progress" as const;
    if (clinicalCase.status === "failed") return "analysis_failed" as const;
    if (result)
      return result.prediction === "CHD"
        ? ("chd" as const)
        : ("non_chd" as const);
    return "no_result" as const;
  })();

  return {
    id: clinicalCase.id,
    caseReference: clinicalCase.caseReference,
    studyDate: clinicalCase.studyDate,
    referringClinician: clinicalCase.referringClinician,
    facility: clinicalCase.facility,
    priority: clinicalCase.priority,
    clinicalCompletion: getCardiumClinicalCompletion(
      clinicalResponse.data?.values,
    ),
    status: clinicalCase.status,
    predictionResult,
    modelVersion: result?.model.version ?? existing?.modelVersion ?? null,
    analysisId: completedAnalysis?.id ?? null,
    createdAt: clinicalCase.createdAt,
    updatedAt: clinicalCase.updatedAt,
  };
}

function applyHistoryQuery(
  items: CaseHistoryItem[],
  query: HistoryQuery,
): CaseHistoryResponse {
  const search = query.search.trim().toLowerCase();
  const fromTime = query.dateFrom
    ? new Date(`${query.dateFrom}T00:00:00`).getTime()
    : null;
  const toTime = query.dateTo
    ? new Date(`${query.dateTo}T23:59:59.999`).getTime()
    : null;
  const filtered = items.filter((item) => {
    const matchesSearch =
      !search ||
      [
        item.caseReference,
        item.referringClinician,
        item.facility,
        item.predictionResult,
      ].some((value) => value.toLowerCase().includes(search));
    const matchesStatus =
      query.status === "all" || item.status === query.status;
    const createdTime = new Date(item.createdAt).getTime();
    return (
      matchesSearch &&
      matchesStatus &&
      (fromTime === null || createdTime >= fromTime) &&
      (toTime === null || createdTime <= toTime)
    );
  });

  filtered.sort((left, right) => {
    let result = 0;
    switch (query.sortBy) {
      case "caseReference":
        result = left.caseReference.localeCompare(right.caseReference);
        break;
      case "status":
        result = left.status.localeCompare(right.status);
        break;
      case "createdAt":
        result =
          new Date(left.createdAt).getTime() -
          new Date(right.createdAt).getTime();
        break;
      case "updatedAt":
        result =
          new Date(left.updatedAt).getTime() -
          new Date(right.updatedAt).getTime();
        break;
    }
    return query.sortDirection === "asc" ? result : -result;
  });

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / query.pageSize));
  const page = Math.min(query.page, totalPages);
  const start = (page - 1) * query.pageSize;
  return {
    items: filtered.slice(start, start + query.pageSize),
    page,
    pageSize: query.pageSize,
    totalItems,
    totalPages,
  };
}

async function getMockHistory(
  query: HistoryQuery,
): Promise<CaseHistoryResponse> {
  await wait(MOCK_DELAY_MS);
  const cases = await casesApi.getCases({
    ...DEFAULT_CASE_QUERY,
    page: 1,
    pageSize: 1_000,
  });
  const items = await Promise.all(
    cases.items.map((item) => toHistoryItem(item)),
  );
  return applyHistoryQuery(items, query);
}

async function alignResponseWithCases(
  response: CaseHistoryResponse,
): Promise<CaseHistoryResponse> {
  const items = await Promise.all(
    response.items.map(async (item) => {
      const clinicalCase = await casesApi.getCase(item.id);
      return toHistoryItem(clinicalCase, item);
    }),
  );
  return { ...response, items };
}

export const getCaseHistory = async (
  query: HistoryQuery,
): Promise<CaseHistoryResponse> => {
  if (USE_MOCK_API) return getMockHistory(query);

  const response = await axios.get<CaseHistoryResponse>(
    `${API_BASE_URL}/doctor/cases/history?${serializeHistoryQuery(query)}`,
    { withCredentials: true },
  );
  return alignResponseWithCases(response.data);
};
