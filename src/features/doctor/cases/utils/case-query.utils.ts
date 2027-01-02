import { DEFAULT_CASE_QUERY } from "@/features/cases/constants/case.constants";
import type {
  CaseListQuery,
  CaseSortField,
  SortDirection,
} from "@/features/cases/types/case.types";

export function updateCaseQuery(
  current: CaseListQuery,
  patch: Partial<CaseListQuery>,
): CaseListQuery {
  const filterChanged =
    patch.search !== undefined ||
    patch.status !== undefined ||
    patch.priority !== undefined ||
    patch.sortBy !== undefined ||
    patch.sortDirection !== undefined ||
    patch.pageSize !== undefined;

  return {
    ...current,
    ...patch,
    page:
      filterChanged && patch.page === undefined
        ? 1
        : (patch.page ?? current.page),
  };
}

export function resetCaseQuery(): CaseListQuery {
  return { ...DEFAULT_CASE_QUERY };
}

export function getCaseResultRange(
  page: number,
  pageSize: number,
  total: number,
): { start: number; end: number } {
  if (total === 0) {
    return { start: 0, end: 0 };
  }

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  return { start, end };
}

export function isCaseSortField(value: string): value is CaseSortField {
  return [
    "caseReference",
    "studyDate",
    "status",
    "priority",
    "updatedAt",
  ].includes(value);
}

export function isSortDirection(value: string): value is SortDirection {
  return value === "asc" || value === "desc";
}
