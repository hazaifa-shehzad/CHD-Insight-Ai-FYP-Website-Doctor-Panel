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

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
  },
});

const shouldUseMockApi = !process.env.NEXT_PUBLIC_API_BASE_URL;
const MOCK_DELAY_MS = 280;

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
    caseNumber: "CHD-2026-1048",
    patientIdentifier: "MRN-78241",
    patientName: "Ayesha K.",
    maternalAge: 29,
    gestationalAgeWeeks: 24,
    studyDate: "2026-07-18",
    referringClinician: "Dr. Sana Malik",
    facility: "Islamabad Maternal Care Centre",
    priority: "urgent",
    status: "under_review",
    suspectedChdType: "Tetralogy of Fallot",
    clinicalNotes:
      "Four-chamber view requires specialist review. Outflow tract imaging has been uploaded.",
    imageCount: 14,
    createdAt: "2026-07-18T08:30:00.000Z",
    updatedAt: "2026-07-20T09:15:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-001-a",
        "submitted",
        "2026-07-18T08:30:00.000Z",
        "Dr. Sana Malik",
        "Case submitted with ultrasound study and clinical details.",
      ),
      createTimelineEvent(
        "event-001-b",
        "under_review",
        "2026-07-20T09:15:00.000Z",
        "Clinical Review Team",
        "Case assigned for specialist review.",
      ),
    ],
  },
  {
    id: "case-002",
    caseNumber: "CHD-2026-1047",
    patientIdentifier: "MRN-23915",
    patientName: "Maryam R.",
    maternalAge: 32,
    gestationalAgeWeeks: 22,
    studyDate: "2026-07-17",
    referringClinician: "Dr. Hina Shah",
    facility: "Capital Women Hospital",
    priority: "routine",
    status: "report_ready",
    suspectedChdType: "Ventricular septal defect",
    clinicalNotes: "Follow-up fetal echocardiography completed.",
    imageCount: 18,
    createdAt: "2026-07-17T07:45:00.000Z",
    updatedAt: "2026-07-19T13:40:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-002-a",
        "submitted",
        "2026-07-17T07:45:00.000Z",
        "Dr. Hina Shah",
        "Case submitted for clinical review.",
      ),
      createTimelineEvent(
        "event-002-b",
        "under_review",
        "2026-07-18T10:20:00.000Z",
        "Clinical Review Team",
        "Imaging and clinical information reviewed.",
      ),
      createTimelineEvent(
        "event-002-c",
        "analysis_complete",
        "2026-07-19T11:05:00.000Z",
        "CHD Insight AI",
        "Multimodal analysis completed successfully.",
      ),
      createTimelineEvent(
        "event-002-d",
        "report_ready",
        "2026-07-19T13:40:00.000Z",
        "Dr. Farhan Ali",
        "Clinical report reviewed and marked ready.",
      ),
    ],
  },
  {
    id: "case-003",
    caseNumber: "CHD-2026-1046",
    patientIdentifier: "MRN-58102",
    patientName: "Hira N.",
    maternalAge: 27,
    gestationalAgeWeeks: 21,
    studyDate: "2026-07-16",
    referringClinician: "Dr. Rabia Noor",
    facility: "Rawalpindi Fetal Medicine Unit",
    priority: "routine",
    status: "draft",
    suspectedChdType: "Unspecified / screening",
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
    caseNumber: "CHD-2026-1045",
    patientIdentifier: "MRN-90214",
    patientName: "Mehwish T.",
    maternalAge: 35,
    gestationalAgeWeeks: 25,
    studyDate: "2026-07-15",
    referringClinician: "Dr. Amna Qureshi",
    facility: "Federal Diagnostic Centre",
    priority: "urgent",
    status: "analysis_complete",
    suspectedChdType: "Transposition of the great arteries",
    clinicalNotes:
      "Urgent review requested due to abnormal outflow tract view.",
    imageCount: 21,
    createdAt: "2026-07-15T09:00:00.000Z",
    updatedAt: "2026-07-18T15:25:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-004-a",
        "submitted",
        "2026-07-15T09:00:00.000Z",
        "Dr. Amna Qureshi",
        "Urgent case submitted with complete imaging.",
      ),
      createTimelineEvent(
        "event-004-b",
        "under_review",
        "2026-07-15T10:15:00.000Z",
        "Clinical Review Team",
        "Urgent specialist review initiated.",
      ),
      createTimelineEvent(
        "event-004-c",
        "analysis_complete",
        "2026-07-18T15:25:00.000Z",
        "CHD Insight AI",
        "AI-assisted analysis completed and is awaiting final report review.",
      ),
    ],
  },
  {
    id: "case-005",
    caseNumber: "CHD-2026-1044",
    patientIdentifier: "MRN-44720",
    patientName: "Sadia F.",
    maternalAge: 31,
    gestationalAgeWeeks: 23,
    studyDate: "2026-07-14",
    referringClinician: "Dr. Iqra Hassan",
    facility: "Blue Area Medical Complex",
    priority: "routine",
    status: "submitted",
    suspectedChdType: "Atrial septal defect",
    clinicalNotes: "Initial fetal cardiac screening submitted.",
    imageCount: 12,
    createdAt: "2026-07-14T11:35:00.000Z",
    updatedAt: "2026-07-14T11:35:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-005-a",
        "submitted",
        "2026-07-14T11:35:00.000Z",
        "Dr. Iqra Hassan",
        "Case submitted and queued for review.",
      ),
    ],
  },
  {
    id: "case-006",
    caseNumber: "CHD-2026-1043",
    patientIdentifier: "MRN-11028",
    patientName: "Nimra J.",
    maternalAge: 26,
    gestationalAgeWeeks: 20,
    studyDate: "2026-07-12",
    referringClinician: "Dr. Maham Tariq",
    facility: "Islamabad Maternal Care Centre",
    priority: "routine",
    status: "archived",
    suspectedChdType: "Unspecified / screening",
    clinicalNotes: "Archived after a duplicate referral was confirmed.",
    imageCount: 8,
    createdAt: "2026-07-12T10:05:00.000Z",
    updatedAt: "2026-07-13T08:45:00.000Z",
    archivedAt: "2026-07-13T08:45:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-006-a",
        "submitted",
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
    caseNumber: "CHD-2026-1042",
    patientIdentifier: "MRN-67481",
    patientName: "Kiran A.",
    maternalAge: 30,
    gestationalAgeWeeks: 26,
    studyDate: "2026-07-11",
    referringClinician: "Dr. Sidra Ahmed",
    facility: "Capital Women Hospital",
    priority: "routine",
    status: "under_review",
    suspectedChdType: "Hypoplastic left heart syndrome",
    clinicalNotes: "Repeat imaging requested for left ventricular assessment.",
    imageCount: 16,
    createdAt: "2026-07-11T14:10:00.000Z",
    updatedAt: "2026-07-17T09:30:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-007-a",
        "submitted",
        "2026-07-11T14:10:00.000Z",
        "Dr. Sidra Ahmed",
        "Case submitted with fetal echocardiography images.",
      ),
      createTimelineEvent(
        "event-007-b",
        "under_review",
        "2026-07-17T09:30:00.000Z",
        "Clinical Review Team",
        "Additional imaging requested during specialist review.",
      ),
    ],
  },
  {
    id: "case-008",
    caseNumber: "CHD-2026-1041",
    patientIdentifier: "MRN-31569",
    patientName: "Anum S.",
    maternalAge: 28,
    gestationalAgeWeeks: 19,
    studyDate: "2026-07-10",
    referringClinician: "Dr. Fatima Saeed",
    facility: "Rawalpindi Fetal Medicine Unit",
    priority: "routine",
    status: "draft",
    suspectedChdType: "Unspecified / screening",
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
    caseNumber: "CHD-2026-1040",
    patientIdentifier: "MRN-84803",
    patientName: "Laiba M.",
    maternalAge: 33,
    gestationalAgeWeeks: 24,
    studyDate: "2026-07-08",
    referringClinician: "Dr. Neha Khan",
    facility: "Federal Diagnostic Centre",
    priority: "urgent",
    status: "report_ready",
    suspectedChdType: "Tetralogy of Fallot",
    clinicalNotes: "Final clinical review completed.",
    imageCount: 20,
    createdAt: "2026-07-08T08:20:00.000Z",
    updatedAt: "2026-07-12T16:00:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-009-a",
        "submitted",
        "2026-07-08T08:20:00.000Z",
        "Dr. Neha Khan",
        "Urgent case submitted.",
      ),
      createTimelineEvent(
        "event-009-b",
        "under_review",
        "2026-07-08T09:10:00.000Z",
        "Clinical Review Team",
        "Specialist review initiated.",
      ),
      createTimelineEvent(
        "event-009-c",
        "analysis_complete",
        "2026-07-11T12:30:00.000Z",
        "CHD Insight AI",
        "Analysis completed.",
      ),
      createTimelineEvent(
        "event-009-d",
        "report_ready",
        "2026-07-12T16:00:00.000Z",
        "Dr. Farhan Ali",
        "Final report approved.",
      ),
    ],
  },
  {
    id: "case-010",
    caseNumber: "CHD-2026-1039",
    patientIdentifier: "MRN-72911",
    patientName: "Zainab U.",
    maternalAge: 25,
    gestationalAgeWeeks: 22,
    studyDate: "2026-07-07",
    referringClinician: "Dr. Komal Raza",
    facility: "Blue Area Medical Complex",
    priority: "routine",
    status: "submitted",
    suspectedChdType: "Ventricular septal defect",
    imageCount: 10,
    createdAt: "2026-07-07T13:15:00.000Z",
    updatedAt: "2026-07-07T13:15:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-010-a",
        "submitted",
        "2026-07-07T13:15:00.000Z",
        "Dr. Komal Raza",
        "Case submitted and queued for review.",
      ),
    ],
  },
  {
    id: "case-011",
    caseNumber: "CHD-2026-1038",
    patientIdentifier: "MRN-56634",
    patientName: "Eman B.",
    maternalAge: 34,
    gestationalAgeWeeks: 27,
    studyDate: "2026-07-05",
    referringClinician: "Dr. Sara Imran",
    facility: "Islamabad Maternal Care Centre",
    priority: "routine",
    status: "analysis_complete",
    suspectedChdType: "Atrial septal defect",
    imageCount: 15,
    createdAt: "2026-07-05T09:45:00.000Z",
    updatedAt: "2026-07-09T14:20:00.000Z",
    timeline: [
      createTimelineEvent(
        "event-011-a",
        "submitted",
        "2026-07-05T09:45:00.000Z",
        "Dr. Sara Imran",
        "Case submitted for assessment.",
      ),
      createTimelineEvent(
        "event-011-b",
        "under_review",
        "2026-07-06T11:10:00.000Z",
        "Clinical Review Team",
        "Case review started.",
      ),
      createTimelineEvent(
        "event-011-c",
        "analysis_complete",
        "2026-07-09T14:20:00.000Z",
        "CHD Insight AI",
        "Analysis completed and awaiting report approval.",
      ),
    ],
  },
  {
    id: "case-012",
    caseNumber: "CHD-2026-1037",
    patientIdentifier: "MRN-40317",
    patientName: "Maha Y.",
    maternalAge: 29,
    gestationalAgeWeeks: 20,
    studyDate: "2026-07-03",
    referringClinician: "Dr. Bushra Khalid",
    facility: "Capital Women Hospital",
    priority: "routine",
    status: "draft",
    suspectedChdType: "Unspecified / screening",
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

let mockCases = seedCases.map((clinicalCase) => ({
  ...clinicalCase,
  timeline: clinicalCase.timeline.map((event) => ({ ...event })),
}));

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

function getNextCaseNumber(): string {
  const year = new Date().getFullYear();
  const sequence = Math.max(
    1000,
    ...mockCases.map((clinicalCase) => {
      const value = Number(clinicalCase.caseNumber.split("-").at(-1));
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
        clinicalCase.caseNumber,
        clinicalCase.patientName,
        clinicalCase.patientIdentifier,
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
  const clinicalCase: ClinicalCase = {
    id,
    caseNumber: getNextCaseNumber(),
    patientIdentifier: input.patientIdentifier,
    patientName: input.patientName,
    maternalAge: input.maternalAge,
    gestationalAgeWeeks: input.gestationalAgeWeeks,
    studyDate: input.studyDate,
    referringClinician: input.referringClinician,
    facility: input.facility,
    priority: input.priority,
    status,
    suspectedChdType: input.suspectedChdType,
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
        status === "draft"
          ? "Draft case created."
          : "Case submitted and queued for clinical review.",
      ),
    ],
  };

  mockCases = [clinicalCase, ...mockCases];
  return clinicalCase;
}

async function updateMockCase(
  caseId: string,
  input: UpdateCaseInput,
): Promise<ClinicalCase> {
  await wait();
  const current = findMockCase(caseId);
  if (current.status === "archived") {
    throw new Error("Archived cases cannot be edited.");
  }

  const now = new Date().toISOString();
  const statusChanged = current.status !== input.status;
  const updated: ClinicalCase = {
    ...current,
    ...input,
    updatedAt: now,
    timeline: statusChanged
      ? [
          ...current.timeline,
          createTimelineEvent(
            createId("event"),
            input.status,
            now,
            "Current clinician",
            `Case status changed to ${getCaseStatusLabel(input.status).toLowerCase()}.`,
          ),
        ]
      : current.timeline,
  };

  mockCases = mockCases.map((item) => (item.id === caseId ? updated : item));
  return updated;
}

async function archiveMockCase(
  caseId: string,
  input: ArchiveCaseInput,
): Promise<ClinicalCase> {
  await wait();
  const current = findMockCase(caseId);
  if (current.status === "archived") {
    return current;
  }

  const now = new Date().toISOString();
  const archived: ClinicalCase = {
    ...current,
    status: "archived",
    archivedAt: now,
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
  return archived;
}

async function deleteMockDraft(caseId: string): Promise<void> {
  await wait();
  const current = findMockCase(caseId);
  if (current.status !== "draft") {
    throw new Error("Only draft cases can be deleted.");
  }

  mockCases = mockCases.filter((item) => item.id !== caseId);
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

    const response = await apiClient.post<ClinicalCase>("/cases", input);
    return response.data;
  },

  async updateCase(
    caseId: string,
    input: UpdateCaseInput,
  ): Promise<ClinicalCase> {
    if (shouldUseMockApi) {
      return updateMockCase(caseId, input);
    }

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

    const response = await apiClient.post<ClinicalCase>(
      `/cases/${caseId}/archive`,
      input,
    );
    return response.data;
  },

  async deleteDraftCase(caseId: string): Promise<void> {
    if (shouldUseMockApi) {
      return deleteMockDraft(caseId);
    }

    await apiClient.delete(`/cases/${caseId}`);
  },
};
