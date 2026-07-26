import axios from "axios";

import type {
  ArchiveCaseInput,
  CaseListQuery,
  CaseListResponse,
  CaseStatus,
  CaseTimelineEvent,
  ClinicalCase,
  CreateCaseInput,
  UpdateCaseInput,
} from "@/features/cases/types/case.types";
import { getCaseStatusLabel } from "@/features/cases/utils/case-status.utils";
import { CASE_REFERENCE_PATTERN } from "@/features/cases/utils/case-reference.utils";
import { assertCaseWriteAllowed } from "@/features/cases/utils/case-permissions";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
  },
});

const shouldUseMockApi = !process.env.NEXT_PUBLIC_API_BASE_URL;
const MOCK_DELAY_MS = 280;

type CreateCaseApiResponse = ClinicalCase | { data: ClinicalCase };

function readCreatedCase(response: CreateCaseApiResponse): ClinicalCase {
  const createdCase = "data" in response ? response.data : response;

  if (
    !createdCase ||
    typeof createdCase.id !== "string" ||
    createdCase.id.trim().length === 0 ||
    !CASE_REFERENCE_PATTERN.test(createdCase.caseReference)
  ) {
    throw new Error("The case was created without a valid unique reference.");
  }

  return createdCase;
}

function createTimelineEvent(
  id: string,
  status: CaseStatus,
  occurredAt: string,
  actor: string,
  description: string,
): CaseTimelineEvent {
  return {
    id,
    status,
    label: getCaseStatusLabel(status),
    description,
    occurredAt,
    actor,
  };
}

const seedCases: ClinicalCase[] = [
  {
    id: "case-001",
    caseReference: "CHD-2026-1048",
    studyDate: "2026-07-18",
    referringClinician: "Dr. Sana Malik",
    facility: "Islamabad Maternal Care Centre",
    priority: "urgent",
    status: "processing",
    clinicalNotes:
      "Four-chamber view requires specialist review. Outflow tract imaging has been uploaded.",
    imageCount: 14,
    createdAt: "2026-07-18T08:30:00.000Z",
    updatedAt: "2026-07-20T09:15:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-001-a",
        "ready_for_analysis",
        "2026-07-18T08:30:00.000Z",
        "Dr. Sana Malik",
        "Case submitted with ultrasound study and clinical details.",
      ),
      createTimelineEvent(
        "event-001-b",
        "processing",
        "2026-07-20T09:15:00.000Z",
        "Clinical Review Team",
        "Case assigned for specialist review.",
      ),
    ],
  },
  {
    id: "case-002",
    caseReference: "CHD-2026-1047",
    studyDate: "2026-07-17",
    referringClinician: "Dr. Hina Shah",
    facility: "Capital Women Hospital",
    priority: "routine",
    status: "completed",
    clinicalNotes: "Follow-up fetal echocardiography completed.",
    imageCount: 18,
    createdAt: "2026-07-17T07:45:00.000Z",
    updatedAt: "2026-07-19T13:40:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-002-a",
        "ready_for_analysis",
        "2026-07-17T07:45:00.000Z",
        "Dr. Hina Shah",
        "Case submitted for clinical review.",
      ),
      createTimelineEvent(
        "event-002-b",
        "processing",
        "2026-07-18T10:20:00.000Z",
        "Clinical Review Team",
        "Imaging and clinical information reviewed.",
      ),
      createTimelineEvent(
        "event-002-c",
        "completed",
        "2026-07-19T11:05:00.000Z",
        "CHD Insight AI",
        "Multimodal analysis completed successfully.",
      ),
      createTimelineEvent(
        "event-002-d",
        "completed",
        "2026-07-19T13:40:00.000Z",
        "Dr. Farhan Ali",
        "Clinical report reviewed and marked ready.",
      ),
    ],
  },
  {
    id: "case-003",
    caseReference: "CHD-2026-1046",
    studyDate: "2026-07-16",
    referringClinician: "Dr. Rabia Noor",
    facility: "Rawalpindi Fetal Medicine Unit",
    priority: "routine",
    status: "draft",
    clinicalNotes:
      "Clinical history saved. Ultrasound images are pending upload.",
    imageCount: 0,
    createdAt: "2026-07-16T12:10:00.000Z",
    updatedAt: "2026-07-16T12:10:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-003-a",
        "draft",
        "2026-07-16T12:10:00.000Z",
        "Dr. Rabia Noor",
        "Draft created. Required imaging has not yet been submitted.",
      ),
    ],
  },
  {
    id: "case-004",
    caseReference: "CHD-2026-1045",
    studyDate: "2026-07-15",
    referringClinician: "Dr. Amna Qureshi",
    facility: "Federal Diagnostic Centre",
    priority: "urgent",
    status: "completed",
    clinicalNotes:
      "Urgent review requested due to abnormal outflow tract view.",
    imageCount: 21,
    createdAt: "2026-07-15T09:00:00.000Z",
    updatedAt: "2026-07-18T15:25:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-004-a",
        "ready_for_analysis",
        "2026-07-15T09:00:00.000Z",
        "Dr. Amna Qureshi",
        "Urgent case submitted with complete imaging.",
      ),
      createTimelineEvent(
        "event-004-b",
        "processing",
        "2026-07-15T10:15:00.000Z",
        "Clinical Review Team",
        "Urgent specialist review initiated.",
      ),
      createTimelineEvent(
        "event-004-c",
        "completed",
        "2026-07-18T15:25:00.000Z",
        "CHD Insight AI",
        "AI-assisted analysis completed and is awaiting final report review.",
      ),
    ],
  },
  {
    id: "case-005",
    caseReference: "CHD-2026-1044",
    studyDate: "2026-07-14",
    referringClinician: "Dr. Iqra Hassan",
    facility: "Blue Area Medical Complex",
    priority: "routine",
    status: "ready_for_analysis",
    clinicalNotes: "Initial fetal cardiac screening submitted.",
    imageCount: 12,
    createdAt: "2026-07-14T11:35:00.000Z",
    updatedAt: "2026-07-14T11:35:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-005-a",
        "ready_for_analysis",
        "2026-07-14T11:35:00.000Z",
        "Dr. Iqra Hassan",
        "Case submitted and queued for review.",
      ),
    ],
  },
  {
    id: "case-006",
    caseReference: "CHD-2026-1043",
    studyDate: "2026-07-12",
    referringClinician: "Dr. Maham Tariq",
    facility: "Islamabad Maternal Care Centre",
    priority: "routine",
    status: "archived",
    clinicalNotes: "Archived after a duplicate referral was confirmed.",
    imageCount: 8,
    createdAt: "2026-07-12T10:05:00.000Z",
    updatedAt: "2026-07-13T08:45:00.000Z",
    archivedAt: "2026-07-13T08:45:00.000Z",
    archivedFromStatus: "draft",
    canRestore: true,
    timeline: [
      createTimelineEvent(
        "event-006-a",
        "ready_for_analysis",
        "2026-07-12T10:05:00.000Z",
        "Dr. Maham Tariq",
        "Case submitted for screening.",
      ),
      createTimelineEvent(
        "event-006-b",
        "archived",
        "2026-07-13T08:45:00.000Z",
        "Clinical Operations",
        "Duplicate referral confirmed and archived.",
      ),
    ],
  },
  {
    id: "case-007",
    caseReference: "CHD-2026-1042",
    studyDate: "2026-07-11",
    referringClinician: "Dr. Sidra Ahmed",
    facility: "Capital Women Hospital",
    priority: "routine",
    status: "processing",
    clinicalNotes: "Repeat imaging requested for left ventricular assessment.",
    imageCount: 16,
    createdAt: "2026-07-11T14:10:00.000Z",
    updatedAt: "2026-07-17T09:30:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-007-a",
        "ready_for_analysis",
        "2026-07-11T14:10:00.000Z",
        "Dr. Sidra Ahmed",
        "Case submitted with fetal echocardiography images.",
      ),
      createTimelineEvent(
        "event-007-b",
        "processing",
        "2026-07-17T09:30:00.000Z",
        "Clinical Review Team",
        "Additional imaging requested during specialist review.",
      ),
    ],
  },
  {
    id: "case-008",
    caseReference: "CHD-2026-1041",
    studyDate: "2026-07-10",
    referringClinician: "Dr. Fatima Saeed",
    facility: "Rawalpindi Fetal Medicine Unit",
    priority: "routine",
    status: "draft",
    imageCount: 0,
    createdAt: "2026-07-10T06:50:00.000Z",
    updatedAt: "2026-07-10T06:50:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-008-a",
        "draft",
        "2026-07-10T06:50:00.000Z",
        "Dr. Fatima Saeed",
        "Draft case created.",
      ),
    ],
  },
  {
    id: "case-009",
    caseReference: "CHD-2026-1040",
    studyDate: "2026-07-08",
    referringClinician: "Dr. Neha Khan",
    facility: "Federal Diagnostic Centre",
    priority: "urgent",
    status: "completed",
    clinicalNotes: "Final clinical review completed.",
    imageCount: 20,
    createdAt: "2026-07-08T08:20:00.000Z",
    updatedAt: "2026-07-12T16:00:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-009-a",
        "ready_for_analysis",
        "2026-07-08T08:20:00.000Z",
        "Dr. Neha Khan",
        "Urgent case submitted.",
      ),
      createTimelineEvent(
        "event-009-b",
        "processing",
        "2026-07-08T09:10:00.000Z",
        "Clinical Review Team",
        "Specialist review initiated.",
      ),
      createTimelineEvent(
        "event-009-c",
        "completed",
        "2026-07-11T12:30:00.000Z",
        "CHD Insight AI",
        "Analysis completed.",
      ),
      createTimelineEvent(
        "event-009-d",
        "completed",
        "2026-07-12T16:00:00.000Z",
        "Dr. Farhan Ali",
        "Final report approved.",
      ),
    ],
  },
  {
    id: "case-010",
    caseReference: "CHD-2026-1039",
    studyDate: "2026-07-07",
    referringClinician: "Dr. Komal Raza",
    facility: "Blue Area Medical Complex",
    priority: "routine",
    status: "ready_for_analysis",
    imageCount: 10,
    createdAt: "2026-07-07T13:15:00.000Z",
    updatedAt: "2026-07-07T13:15:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-010-a",
        "ready_for_analysis",
        "2026-07-07T13:15:00.000Z",
        "Dr. Komal Raza",
        "Case submitted and queued for review.",
      ),
    ],
  },
  {
    id: "case-011",
    caseReference: "CHD-2026-1038",
    studyDate: "2026-07-05",
    referringClinician: "Dr. Sara Imran",
    facility: "Islamabad Maternal Care Centre",
    priority: "routine",
    status: "failed",
    failureResolution: {
      code: "INPUT_VALIDATION_FAILED",
      message:
        "Input validation failed. Correct the saved inputs, then retry the analysis.",
      allowInputCorrection: true,
      allowRetry: true,
    },
    imageCount: 15,
    createdAt: "2026-07-05T09:45:00.000Z",
    updatedAt: "2026-07-09T14:20:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-011-a",
        "ready_for_analysis",
        "2026-07-05T09:45:00.000Z",
        "Dr. Sara Imran",
        "Case submitted for assessment.",
      ),
      createTimelineEvent(
        "event-011-b",
        "processing",
        "2026-07-06T11:10:00.000Z",
        "Clinical Review Team",
        "Case review started.",
      ),
      createTimelineEvent(
        "event-011-c",
        "failed",
        "2026-07-09T14:20:00.000Z",
        "CHD Insight AI",
        "Analysis failed validation and requires review.",
      ),
    ],
  },
  {
    id: "case-012",
    caseReference: "CHD-2026-1037",
    studyDate: "2026-07-03",
    referringClinician: "Dr. Bushra Khalid",
    facility: "Capital Women Hospital",
    priority: "routine",
    status: "draft",
    clinicalNotes: "Referral details entered. Imaging upload is pending.",
    imageCount: 0,
    createdAt: "2026-07-03T10:30:00.000Z",
    updatedAt: "2026-07-03T10:30:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-012-a",
        "draft",
        "2026-07-03T10:30:00.000Z",
        "Dr. Bushra Khalid",
        "Draft case created.",
      ),
    ],
  },
];

const MOCK_CASES_STORAGE_KEY = "chd-insight-ai.mock-cases.v1";

function cloneSeedCases(): ClinicalCase[] {
  return seedCases.map((clinicalCase) => ({
  ...clinicalCase,
  timeline: clinicalCase.timeline.map((event) => ({ ...event })),
  }));
}

function loadMockCases(): ClinicalCase[] {
  if (typeof window === "undefined") return cloneSeedCases();

  try {
    const savedCases = window.localStorage.getItem(MOCK_CASES_STORAGE_KEY);
    if (!savedCases) return cloneSeedCases();

    const parsedCases: unknown = JSON.parse(savedCases);
    return Array.isArray(parsedCases) ? parsedCases as ClinicalCase[] : cloneSeedCases();
  } catch {
    return cloneSeedCases();
  }
}

function saveMockCases(): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(MOCK_CASES_STORAGE_KEY, JSON.stringify(mockCases));
  } catch {
    // Demo persistence is best-effort; the in-memory store remains usable.
  }
}

let mockCases = loadMockCases();

function wait(): Promise<void> {
  return new Promise((resolve) => {
    globalThis.setTimeout(resolve, MOCK_DELAY_MS);
  });
}

function createId(prefix: string): string {
  const randomId =
    globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  return `${prefix}-${randomId}`;
}

function getNextCaseReference(): string {
  const year = new Date().getFullYear();
  const sequence = Math.max(
    1000,
    ...mockCases.map((clinicalCase) => {
      const value = Number(clinicalCase.caseReference.split("-").at(-1));
      return Number.isFinite(value) ? value : 1000;
    }),
  );

  return `CHD-${year}-${sequence + 1}`;
}

function findMockCase(caseId: string): ClinicalCase {
  const clinicalCase = mockCases.find((item) => item.id === caseId);
  if (!clinicalCase) {
    throw new Error("The requested case could not be found.");
  }
  return clinicalCase;
}

function compareValues(
  left: ClinicalCase,
  right: ClinicalCase,
  query: CaseListQuery,
): number {
  const leftValue = left[query.sortBy];
  const rightValue = right[query.sortBy];

  const comparison = String(leftValue).localeCompare(
    String(rightValue),
    undefined,
    {
      numeric: true,
      sensitivity: "base",
    },
  );

  return query.sortDirection === "asc" ? comparison : -comparison;
}

async function getMockCases(query: CaseListQuery): Promise<CaseListResponse> {
  await wait();
  const normalizedSearch = query.search.trim().toLowerCase();

  const filtered = mockCases.filter((clinicalCase) => {
    const matchesSearch =
      normalizedSearch.length === 0 ||
      [
        clinicalCase.caseReference,
        clinicalCase.referringClinician,
        clinicalCase.facility,
      ].some((value) => value.toLowerCase().includes(normalizedSearch));

    const matchesStatus =
      query.status === "all" || clinicalCase.status === query.status;
    const matchesPriority =
      query.priority === "all" || clinicalCase.priority === query.priority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const sorted = [...filtered].sort((left, right) =>
    compareValues(left, right, query),
  );
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
  const safePage = Math.min(query.page, totalPages);
  const offset = (safePage - 1) * query.pageSize;

  return {
    items: sorted.slice(offset, offset + query.pageSize),
    total,
    page: safePage,
    pageSize: query.pageSize,
    totalPages,
  };
}

async function getMockCase(caseId: string): Promise<ClinicalCase> {
  await wait();
  return findMockCase(caseId);
}

async function createMockCase(input: CreateCaseInput): Promise<ClinicalCase> {
  await wait();
  const now = new Date().toISOString();
  const id = createId("case");
  const status = input.initialStatus;
  const caseReference = getNextCaseReference();

  if (mockCases.some((item) => item.caseReference === caseReference)) {
    throw new Error("The generated case reference is already in use.");
  }

  const clinicalCase: ClinicalCase = {
    id,
    caseReference,
    studyDate: input.studyDate,
    referringClinician: input.referringClinician,
    facility: input.facility,
    priority: input.priority,
    status,
    clinicalNotes: input.clinicalNotes,
    imageCount: 0,
    createdAt: now,
    updatedAt: now,
    timeline: [
      createTimelineEvent(
        createId("event"),
        status,
        now,
        "Current clinician",
        "Draft case created.",
      ),
    ],
  };

  mockCases = [clinicalCase, ...mockCases];
  saveMockCases();
  return clinicalCase;
}

async function createMockRevision(caseId: string): Promise<ClinicalCase> {
  await wait();
  const source = findMockCase(caseId);
  assertCaseWriteAllowed(source, "create_revision");
  const now = new Date().toISOString();
  const revision: ClinicalCase = {
    ...source,
    id: createId("case"),
    caseReference: getNextCaseReference(),
    status: "draft",
    imageCount: 0,
    createdAt: now,
    updatedAt: now,
    archivedAt: undefined,
    failureResolution: undefined,
    revisionOfCaseId: source.id,
    timeline: [
      createTimelineEvent(
        createId("event"),
        "draft",
        now,
        "Current clinician",
        `Revision created from finalized case ${source.caseReference}.`,
      ),
    ],
  };
  mockCases = [revision, ...mockCases];
  saveMockCases();
  return revision;
}

async function updateMockCase(
  caseId: string,
  input: UpdateCaseInput,
): Promise<ClinicalCase> {
  await wait();
  const current = findMockCase(caseId);
  assertCaseWriteAllowed(current, "case_information");

  const now = new Date().toISOString();
  const updated: ClinicalCase = {
    ...current,
    ...input,
    updatedAt: now,
    timeline: current.timeline,
  };

  mockCases = mockCases.map((item) => (item.id === caseId ? updated : item));
  saveMockCases();
  return updated;
}

async function archiveMockCase(
  caseId: string,
  input: ArchiveCaseInput,
): Promise<ClinicalCase> {
  await wait();
  const current = findMockCase(caseId);
  if (current.status === "processing") {
    throw new Error("A processing case cannot be archived.");
  }
  if (current.status === "archived") {
    return current;
  }

  const now = new Date().toISOString();
  const archived: ClinicalCase = {
    ...current,
    status: "archived",
    archivedAt: now,
    archivedFromStatus: current.status,
    canRestore: true,
    updatedAt: now,
    timeline: [
      ...current.timeline,
      createTimelineEvent(
        createId("event"),
        "archived",
        now,
        "Current clinician",
        input.reason,
      ),
    ],
  };

  mockCases = mockCases.map((item) => (item.id === caseId ? archived : item));
  saveMockCases();
  return archived;
}

async function restoreMockCase(caseId: string): Promise<ClinicalCase> {
  await wait();
  const current = findMockCase(caseId);
  assertCaseWriteAllowed(current, "restore_case");
  const now = new Date().toISOString();
  const restoredStatus = current.archivedFromStatus ?? "draft";
  const restored: ClinicalCase = {
    ...current,
    status: restoredStatus,
    archivedAt: undefined,
    archivedFromStatus: undefined,
    canRestore: undefined,
    updatedAt: now,
    timeline: [
      ...current.timeline,
      createTimelineEvent(
        createId("event"),
        restoredStatus,
        now,
        "Current clinician",
        "Case restored from the archive.",
      ),
    ],
  };
  mockCases = mockCases.map((item) => (item.id === caseId ? restored : item));
  saveMockCases();
  return restored;
}

async function setMockWorkflowStatus(
  caseId: string,
  status: Extract<
    CaseStatus,
    "ready_for_analysis" | "processing" | "completed" | "failed"
  >,
): Promise<ClinicalCase> {
  const current = findMockCase(caseId);
  if (current.status === status) return current;
  if (current.status === "archived" || current.status === "completed") {
    throw new Error("The finalized case status cannot be changed.");
  }

  const now = new Date().toISOString();
  const updated: ClinicalCase = {
    ...current,
    status,
    updatedAt: now,
    failureResolution:
      status === "failed"
        ? {
            code: "ANALYSIS_FAILED",
            message:
              "The analysis failed. Review the saved inputs before a controlled retry.",
            allowInputCorrection: true,
            allowRetry: true,
          }
        : undefined,
    timeline: [
      ...current.timeline,
      createTimelineEvent(
        createId("event"),
        status,
        now,
        "CHD Insight AI",
        `Case status changed to ${getCaseStatusLabel(status).toLowerCase()}.`,
      ),
    ],
  };
  mockCases = mockCases.map((item) => (item.id === caseId ? updated : item));
  saveMockCases();
  return updated;
}

async function deleteMockDraft(caseId: string): Promise<void> {
  await wait();
  const current = findMockCase(caseId);
  if (current.status !== "draft") {
    throw new Error("Only draft cases can be deleted.");
  }

  mockCases = mockCases.filter((item) => item.id !== caseId);
  saveMockCases();
}

export const casesApi = {
  async getCases(query: CaseListQuery): Promise<CaseListResponse> {
    if (shouldUseMockApi) {
      return getMockCases(query);
    }

    const response = await apiClient.get<CaseListResponse>("/cases", {
      params: query,
    });
    return response.data;
  },

  async getCase(caseId: string): Promise<ClinicalCase> {
    if (shouldUseMockApi) {
      return getMockCase(caseId);
    }

    const response = await apiClient.get<ClinicalCase>(`/cases/${caseId}`);
    return response.data;
  },

  async createCase(input: CreateCaseInput): Promise<ClinicalCase> {
    if (shouldUseMockApi) {
      return createMockCase(input);
    }

    const response = await apiClient.post<CreateCaseApiResponse>(
      "/cases",
      input,
    );
    return readCreatedCase(response.data);
  },

  async createRevision(caseId: string): Promise<ClinicalCase> {
    if (shouldUseMockApi) {
      return createMockRevision(caseId);
    }

    const current = await this.getCase(caseId);
    assertCaseWriteAllowed(current, "create_revision");
    const response = await apiClient.post<CreateCaseApiResponse>(
      `/cases/${encodeURIComponent(caseId)}/revisions`,
    );
    return readCreatedCase(response.data);
  },

  async setWorkflowStatus(
    caseId: string,
    status: Extract<
      CaseStatus,
      "ready_for_analysis" | "processing" | "completed" | "failed"
    >,
  ): Promise<ClinicalCase> {
    if (shouldUseMockApi) {
      return setMockWorkflowStatus(caseId, status);
    }
    const response = await apiClient.patch<ClinicalCase>(
      `/cases/${encodeURIComponent(caseId)}/status`,
      { status },
    );
    return response.data;
  },

  async updateCase(
    caseId: string,
    input: UpdateCaseInput,
  ): Promise<ClinicalCase> {
    if (shouldUseMockApi) {
      return updateMockCase(caseId, input);
    }

    const current = await this.getCase(caseId);
    assertCaseWriteAllowed(current, "case_information");
    const response = await apiClient.put<ClinicalCase>(
      `/cases/${caseId}`,
      input,
    );
    return response.data;
  },

  async archiveCase(
    caseId: string,
    input: ArchiveCaseInput,
  ): Promise<ClinicalCase> {
    if (shouldUseMockApi) {
      return archiveMockCase(caseId, input);
    }

    const current = await this.getCase(caseId);
    if (current.status === "processing") {
      throw new Error("A processing case cannot be archived.");
    }
    const response = await apiClient.post<ClinicalCase>(
      `/cases/${caseId}/archive`,
      input,
    );
    return response.data;
  },

  async restoreCase(caseId: string): Promise<ClinicalCase> {
    if (shouldUseMockApi) {
      return restoreMockCase(caseId);
    }

    const current = await this.getCase(caseId);
    assertCaseWriteAllowed(current, "restore_case");
    const response = await apiClient.post<ClinicalCase>(
      `/cases/${encodeURIComponent(caseId)}/restore`,
    );
    return response.data;
  },

  async deleteDraftCase(caseId: string): Promise<void> {
    if (shouldUseMockApi) {
      return deleteMockDraft(caseId);
    }

    const current = await this.getCase(caseId);
    if (current.status !== "draft") {
      throw new Error("Only draft cases can be deleted.");
    }
    await apiClient.delete(`/cases/${caseId}`);
  },
};
