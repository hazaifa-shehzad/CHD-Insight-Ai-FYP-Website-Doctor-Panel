import { z } from "zod";
import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import { uncertainWrite } from "@/features/cases/utils/case-errors";
import {
  analysisReadinessSchema,
  analysisSchema,
  retryAnalysisInputSchema,
  startAnalysisInputSchema,
} from "../schemas/analysis.schema";
import type {
  Analysis,
  AnalysisReadiness,
  RetryAnalysisInput,
  StartAnalysisInput,
} from "../types/analysis.types";
import { isProcessingAnalysisStatus } from "../utils/analysis-status.utils";

const path = (id: string) => "/analyses/" + z.uuid().parse(id);
const byCase = (id: string) => "/cases/" + z.uuid().parse(id);
const invalid = () =>
  new ApiError("invalid", "The analysis response could not be verified.");
const changed = () =>
  new ApiError(
    "http",
    "The case or analysis changed. Review the latest details before continuing.",
    409,
  );
export class UnconfirmedSubmission extends Error {
  constructor() {
    super(
      "Submission could not be confirmed. Check the latest case analyses before sending another request.",
    );
  }
}

function readRow(body: unknown, id?: string) {
  const result = analysisSchema.safeParse(body);
  if (!result.success || (id && result.data.id !== id)) throw invalid();
  return result.data;
}

async function listByCase(caseId: string, signal?: AbortSignal) {
  const response = await apiClient.get<unknown>(byCase(caseId) + "/analyses", {
    signal,
  });
  const parsed = analysisSchema.array().safeParse(response.data);
  if (response.status !== 200 || !parsed.success) throw invalid();
  const rows = parsed.data;
  if (
    rows.some((row) => row.caseId !== caseId) ||
    new Set(rows.map((r) => r.id)).size !== rows.length ||
    new Set(rows.map((r) => r.version)).size !== rows.length
  )
    throw invalid();
  return rows.sort((a, b) => b.version - a.version);
}

async function getReadiness(
  caseId: string,
  signal?: AbortSignal,
): Promise<AnalysisReadiness> {
  const response = await apiClient.get<unknown>(
    byCase(caseId) + "/analysis-readiness",
    { signal },
  );
  const parsed = analysisReadinessSchema.safeParse(response.data);
  if (
    response.status !== 200 ||
    !parsed.success ||
    parsed.data.caseId !== caseId
  )
    throw invalid();
  const reviewVersion = response.headers["x-analysis-review"];
  if (
    parsed.data.ready &&
    (typeof reviewVersion !== "string" || !/^[a-f0-9]{64}$/.test(reviewVersion))
  )
    throw new ApiError(
      "invalid",
      "The server could not verify the reviewed inputs. Ask the operator to check the analysis service.",
    );
  return {
    ...parsed.data,
    reviewVersion: parsed.data.ready ? reviewVersion : undefined,
  };
}

async function readAnalysis(
  analysisId: string,
  status: boolean,
  signal?: AbortSignal,
) {
  const response = await apiClient.get<unknown>(
    path(analysisId) + (status ? "/status" : ""),
    { signal },
  );
  if (response.status !== 200) throw invalid();
  return readRow(response.data, analysisId);
}

// An attempt has its own identity even on retry. Never infer success from a timeout.
async function submit(
  caseId: string,
  prior: Analysis[],
  url: string,
  body: object,
  signal?: AbortSignal,
  reviewVersion?: string,
) {
  const next = (prior[0]?.version ?? 0) + 1;
  const isNew = (row: Analysis) =>
    row.caseId === caseId &&
    row.version === next &&
    !prior.some((r) => r.id === row.id) &&
    !!row.inputSnapshot &&
    row.status !== "DRAFT" &&
    row.status !== "READY";
  signal?.throwIfAborted();
  try {
    const response = await apiClient.post<unknown>(url, body, {
      signal,
      headers: reviewVersion
        ? { "X-Analysis-Review": reviewVersion }
        : undefined,
    });
    const row = readRow(response.data);
    if (response.status !== 202 || !isNew(row)) throw invalid();
    return row;
  } catch (error) {
    signal?.throwIfAborted();
    if (!uncertainWrite(error)) throw error;
    // A single new server attempt can be opened without attributing it to this request.
    try {
      const rows = await listByCase(caseId, signal);
      const added = rows.filter((r) => !prior.some((p) => p.id === r.id));
      if (added.length === 1 && isNew(added[0])) return added[0];
    } catch {
      signal?.throwIfAborted();
    }
    throw new UnconfirmedSubmission();
  }
}

export const analysesApi = {
  listByCase,
  getReadiness,
  getAnalysis: (id: string, signal?: AbortSignal) =>
    readAnalysis(id, false, signal),
  getStatus: (id: string, signal?: AbortSignal) =>
    readAnalysis(id, true, signal),
  async startAnalysis(
    input: StartAnalysisInput,
    reviewed: AnalysisReadiness,
    signal?: AbortSignal,
  ) {
    const body = startAnalysisInputSchema.parse(input);
    const { caseId } = body;
    if (
      !reviewed.ready ||
      reviewed.caseId !== caseId ||
      !reviewed.reviewVersion
    )
      throw changed();
    const prior = await listByCase(caseId, signal);
    if (prior.some((r) => isProcessingAnalysisStatus(r.status)))
      throw changed();
    const fresh = await getReadiness(caseId, signal);
    if (!fresh.ready || fresh.reviewVersion !== reviewed.reviewVersion)
      throw changed();
    return submit(
      caseId,
      prior,
      "/analyses",
      body,
      signal,
      fresh.reviewVersion,
    );
  },
  async retryAnalysis(
    input: RetryAnalysisInput,
    failed: Analysis,
    signal?: AbortSignal,
  ) {
    const { analysisId, reason } = retryAnalysisInputSchema.parse(input);
    if (
      analysisId !== failed.id ||
      failed.status !== "FAILED" ||
      !failed.canRetry
    )
      throw changed();
    const prior = await listByCase(failed.caseId, signal);
    const latest = prior[0];
    if (
      latest?.id !== analysisId ||
      !latest.canRetry ||
      latest.inputSnapshot?.id !== failed.inputSnapshot?.id
    )
      throw changed();
    return submit(
      failed.caseId,
      prior,
      path(analysisId) + "/retry",
      reason ? { reason } : {},
      signal,
    );
  },
};
