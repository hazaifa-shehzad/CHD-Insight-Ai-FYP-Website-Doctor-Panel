import type {
  CaseStatus,
  HistoryQuery,
  HistorySortField,
} from "@/features/doctor/history/types/history.types";

export const CASE_STATUSES = [
  "draft",
  "ready_for_analysis",
  "processing",
  "completed",
  "failed",
  "archived",
] as const satisfies ReadonlyArray<CaseStatus>;

const SORT_FIELDS: ReadonlyArray<HistorySortField> = [
  "caseReference",
  "createdAt",
  "updatedAt",
  "status",
];

export const HISTORY_PAGE_SIZES = [10, 25, 50] as const;
export const HISTORY_SEARCH_LIMIT = 200;

export const DEFAULT_HISTORY_QUERY: HistoryQuery = {
  search: "",
  status: "all",
  dateFrom: "",
  dateTo: "",
  page: 1,
  pageSize: 10,
  sortBy: "updatedAt",
  sortDirection: "desc",
};

const names = Object.keys(DEFAULT_HISTORY_QUERY) as Array<keyof HistoryQuery>;

export const serializeHistoryQuery = (query: HistoryQuery): string => {
  const params = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sortBy: query.sortBy,
    sortDirection: query.sortDirection,
  });
  if (query.search.trim()) params.set("search", query.search.trim());
  if (query.status !== "all") params.set("status", query.status);
  if (query.dateFrom) params.set("dateFrom", query.dateFrom);
  if (query.dateTo) params.set("dateTo", query.dateTo);
  return params.toString();
};

export const updateHistoryQuery = (
  current: HistoryQuery,
  patch: Partial<HistoryQuery>,
): HistoryQuery => ({
  ...current,
  ...patch,
  page: patch.page ?? 1,
});

export const isCaseStatus = (value: string): value is CaseStatus =>
  (CASE_STATUSES as ReadonlyArray<string>).includes(value);

/** A real calendar day written as YYYY-MM-DD, or an empty string. */
const readDate = (value: string | null): string => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().startsWith(value) &&
    value >= "0001-01-01"
    ? value
    : "";
};

/** The server refuses a range that ends before it starts. */
export const hasValidDates = ({ dateFrom, dateTo }: HistoryQuery): boolean =>
  !dateFrom || !dateTo || dateFrom <= dateTo;

/** Reads the list state from the address. Unknown values fall back to the default. */
export function readHistoryQuery(params: URLSearchParams): HistoryQuery {
  const status = params.get("status") ?? "";
  const sortBy = SORT_FIELDS.find((field) => field === params.get("sortBy"));
  const page = Number(params.get("page"));
  const pageSize = HISTORY_PAGE_SIZES.find(
    (size) => String(size) === params.get("pageSize"),
  );
  return {
    search: (params.get("search") ?? "").trim().slice(0, HISTORY_SEARCH_LIMIT),
    status: isCaseStatus(status) ? status : "all",
    dateFrom: readDate(params.get("dateFrom")),
    dateTo: readDate(params.get("dateTo")),
    page: Number.isInteger(page) && page > 0 && page <= 1_000 ? page : 1,
    pageSize: pageSize ?? DEFAULT_HISTORY_QUERY.pageSize,
    sortBy: sortBy ?? DEFAULT_HISTORY_QUERY.sortBy,
    sortDirection: params.get("sortDirection") === "asc" ? "asc" : "desc",
  };
}

/** The address query for this list state, with a leading "?" when it is not empty. */
export function writeHistoryQuery(
  query: HistoryQuery,
  current = new URLSearchParams(),
): string {
  const params = new URLSearchParams(current);
  for (const name of names) {
    if (query[name] === DEFAULT_HISTORY_QUERY[name]) params.delete(name);
    else params.set(name, String(query[name]));
  }
  const text = params.toString();
  return text && `?${text}`;
}

/** True when the list shows a part of the cases. Sorting and paging do not count. */
export const isHistoryFiltered = (query: HistoryQuery): boolean =>
  query.search !== "" ||
  query.status !== "all" ||
  query.dateFrom !== "" ||
  query.dateTo !== "";
