import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const API = vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.test/api/v1";
  return "https://api.test/api/v1";
});

import { authApi } from "@/auth/api/auth.api";
import { analysesApi } from "@/features/analyses/api/analyses.api";
import { casesApi } from "@/features/cases/api/cases.api";
import { DEFAULT_CASE_QUERY } from "@/features/cases/constants/case.constants";
import { clinicalDataApi } from "@/features/clinical-data/api/clinical-data.api";
import { caseFilesApi } from "@/features/doctor/case-files/api/case-files.api";
import { getDoctorDashboard } from "@/features/doctor/dashboard/api/dashboard.api";
import { explainabilityApi } from "@/features/doctor/explainability/api/explainability.api";
import {
  getFeedback,
  submitFeedback,
} from "@/features/doctor/feedback/api/feedback.api";
import { getCaseHistory } from "@/features/doctor/history/api/history.api";
import { DEFAULT_HISTORY_QUERY } from "@/features/doctor/history/utils/history-query.utils";
import {
  changeDoctorPassword,
  getDoctorProfile,
  revokeDoctorSession,
  updateDoctorProfile,
} from "@/features/doctor/profile/api/profile.api";
import {
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsRead,
} from "@/features/notifications/api/notifications.api";
import { reportsApi } from "@/features/reports/api/reports.api";
import { DEFAULT_REPORT_FILTERS } from "@/features/reports/constants/report.constants";
import { resultsApi } from "@/features/results/api/results.api";
import { ultrasoundImagesApi } from "@/features/ultrasound-images/api/ultrasound-images.api";

const server = setupServer();
beforeAll(() => {
  // Exercise protected writes through the transport, including rejection cases.
  vi.stubGlobal("document", { cookie: "chd_doctor_csrf=test-only" });
  server.listen({ onUnhandledRequest: "error" });
});
afterEach(() => server.resetHandlers());
afterAll(() => {
  server.close();
  vi.unstubAllGlobals();
});

const attemptId = "20000000-0000-4000-8000-000000000001";
const caseId = "10000000-0000-4000-8000-000000000001";
const DRAFT = {
  id: caseId,
  caseReference: "CHD-0A1B",
  status: "draft",
  studyDate: "2026-01-01",
  referringClinician: "A",
  facility: "B",
  priority: "routine",
  imageCount: 0,
  timeline: [],
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};
const draftCase = http.get(`${API}/cases/${caseId}`, () =>
  HttpResponse.json(DRAFT),
);
const file = new File(["x"], "scan.png", { type: "image/png" });
const profile = {
  firstName: "A",
  lastName: "B",
  title: "",
  specialization: "",
  medicalLicenseNumber: "",
  institution: "",
  phoneNumber: "",
};
const document = {
  caseId,
  file,
  displayTitle: "Letter",
  documentCategory: "OTHER" as const,
};

const reads: Array<[string, () => Promise<unknown>]> = [
  ["account", () => authApi.getCurrentUser()],
  ["dashboard", () => getDoctorDashboard({ range: "30d" })],
  ["case list", () => casesApi.getCases(DEFAULT_CASE_QUERY)],
  ["case", () => casesApi.getCase(caseId)],
  ["clinical data", () => clinicalDataApi.get(caseId)],
  ["images", () => ultrasoundImagesApi.list(caseId)],
  ["documents", () => caseFilesApi.listSupportingDocuments(caseId)],
  ["analyses", () => analysesApi.listByCase(caseId)],
  ["analysis status", () => analysesApi.getStatus(attemptId)],
  ["readiness", () => analysesApi.getReadiness(caseId)],
  ["result", () => resultsApi.getResult(attemptId)],
  ["explainability", () => explainabilityApi.getByAnalysisId("a1")],
  ["reports", () => reportsApi.list(DEFAULT_REPORT_FILTERS)],
  ["report", () => reportsApi.getById(caseId)],
  ["report PDF", () => reportsApi.download(caseId)],
  ["feedback", () => getFeedback(caseId)],
  ["history", () => getCaseHistory(DEFAULT_HISTORY_QUERY)],
  [
    "notifications",
    () => getNotifications({ filter: "all", page: 1, pageSize: 10 }),
  ],
  ["unread count", () => getUnreadNotificationCount()],
  ["profile", () => getDoctorProfile()],
];

const writes: Array<[string, () => Promise<unknown>]> = [
  [
    "sign-in",
    () => authApi.login({ email: "a@b.co", password: "x", rememberMe: false }),
  ],
  ["sign-out", () => authApi.logout()],
  ["reset email", () => authApi.forgotPassword({ email: "a@b.co" })],
  ["new password", () => authApi.resetPassword({ token: "t", password: "x" })],
  [
    "document removal",
    () => caseFilesApi.removeSupportingDocument(caseId, "f1"),
  ],
  [
    "new case",
    () =>
      casesApi.createCase({
        studyDate: "2026-01-01",
        referringClinician: "A",
        facility: "B",
        priority: "routine",
        initialStatus: "draft",
      }),
  ],
  [
    "clinical data",
    () =>
      clinicalDataApi.save(caseId, { mode: "draft", values: { ageYears: 30 } }),
  ],
  ["image upload", () => ultrasoundImagesApi.upload(caseId, { file })],
  ["image removal", () => ultrasoundImagesApi.remove(caseId, "i1")],
  ["document upload", () => caseFilesApi.uploadSupportingDocument(document)],
  ["report", () => reportsApi.generate({ analysisId: attemptId })],
  [
    "feedback",
    () =>
      submitFeedback({
        caseId,
        analysisId: attemptId,
        expectedUpdatedAt: null,
        status: "consistent",
        clinicalLabel: null,
        comments: null,
      }),
  ],
  ["profile", () => updateDoctorProfile(profile)],
  [
    "password",
    () => changeDoctorPassword({ currentPassword: "x", newPassword: "y" }),
  ],
  ["session", () => revokeDoctorSession({ sessionId: "s1" })],
  ["read all", () => markAllNotificationsRead()],
];

const badAnswers: Array<[string, () => Response]> = [
  ["no connection", () => HttpResponse.error()],
  ["a server error", () => HttpResponse.json({ detail: "x" }, { status: 503 })],
  ["an empty answer", () => HttpResponse.json({})],
  ["a web page", () => HttpResponse.html("<html></html>")],
];

describe.each(badAnswers)("with %s", (_, answer) => {
  it.each(reads)(
    "reading %s fails instead of showing made-up data",
    async (_name, read) => {
      server.use(http.all(`${API}/*`, answer));
      await expect(read()).rejects.toThrow();
    },
  );

  it.each(writes)(
    "saving %s fails instead of reporting success",
    async (_name, write) => {
      // the case itself loads, so the save request is what fails
      server.use(draftCase, http.all(`${API}/*`, answer));
      await expect(write()).rejects.toThrow();
    },
  );
});

const RESULT = {
  id: "30000000-0000-4000-8000-000000000001",
  analysisId: attemptId,
  caseId,
  caseReference: "CHD-0A1B",
  prediction: "NON_CHD",
  predictionScore: 0.2,
  selectedThreshold: 0.5,
  evaluatedBranch: "fold2",
  clinicalUse: "RESEARCH_ONLY_NOT_VALIDATED_FOR_DIAGNOSIS",
  disclaimer: "Research only",
  model: {
    name: "m",
    version: "1",
    preprocessingVersion: "1",
    supportedClasses: ["CHD", "NON_CHD"],
  },
  analysis: {
    requestedAt: "2026-01-01T00:00:00Z",
    completedAt: "2026-01-01T00:01:00Z",
    durationMs: 60_000,
    requestedBy: caseId,
    inputSnapshotId: "40000000-0000-4000-8000-000000000001",
  },
  reportAvailable: false,
};
const answerResult = (body: object) =>
  server.use(
    http.get(`${API}/analyses/${attemptId}/result`, () =>
      HttpResponse.json(body),
    ),
  );

describe("prediction results", () => {
  it.each(["CHD", "NON_CHD"])(
    "shows the server's %s answer unchanged",
    async (prediction) => {
      answerResult({
        ...RESULT,
        prediction,
        predictionScore: prediction === "CHD" ? 0.6 : 0.2,
      });
      expect((await resultsApi.getResult(attemptId)).prediction).toBe(
        prediction,
      );
    },
  );

  it.each([
    ["is missing", { prediction: undefined }],
    ["is empty", { prediction: null }],
    ["is unknown", { prediction: "UNKNOWN" }],
    ["is a demonstration", { isDemonstration: true }],
  ])(
    "never falls back to CHD or Non-CHD when the answer %s",
    async (_, change) => {
      answerResult({ ...RESULT, ...change });
      await expect(resultsApi.getResult(attemptId)).rejects.toThrow();
    },
  );

  it("does not add a confidence the server did not send", async () => {
    answerResult({ ...RESULT, predictionScore: 0.2 });
    expect(await resultsApi.getResult(attemptId)).not.toHaveProperty(
      "confidence",
    );
  });
});

describe("starting an analysis", () => {
  const start = () =>
    analysesApi.startAnalysis(
      {
        caseId,
        acknowledgementAccepted: true,
        singletonPregnancyConfirmed: true,
        prenatalFetalCardiacExamConfirmed: true,
      },
      review,
    );
  const review = {
    caseId,
    caseReference: "CHD-0A1B",
    ready: true,
    checkedAt: "2026-01-01T00:00:00Z",
    reviewVersion: "b".repeat(64),
    items: [
      {
        id: "1",
        label: "Approval",
        description: "Approval required",
        status: "INCOMPLETE" as const,
      },
    ],
    blockers: [],
    warnings: [],
    clinical: {
      completedFields: 0,
      requiredFields: 26,
      lastUpdatedAt: "2026-01-01T00:00:00Z",
      fields: [],
    },
    images: {
      acceptedImages: 0,
      requiredImages: 1,
      lastUpdatedAt: "2026-01-01T00:00:00Z",
      images: [],
    },
    eligibility: {
      singletonPregnancyConfirmed: true,
      prenatalFetalCardiacExamConfirmed: true,
    },
  };
  it.each([200, 409])(
    "does not start when the readiness check blocks the case (%s)",
    async (status) => {
      const posted = vi.fn(() => HttpResponse.json({}));
      server.use(
        http.get(API + "/cases/" + caseId + "/analyses", () =>
          HttpResponse.json([]),
        ),
        http.get(API + "/cases/" + caseId + "/analysis-readiness", () =>
          HttpResponse.json(
            { ...review, ready: false, blockers: ["Approval is missing."] },
            { status },
          ),
        ),
        http.post(API + "/analyses", posted),
      );
      await expect(start()).rejects.toThrow();
      expect(posted).not.toHaveBeenCalled();
    },
  );
});

describe("files and explanations", () => {
  it("does not mark an uploaded image as confirmed by a clinician", async () => {
    const image = {
      id: caseId,
      caseId,
      uploadStatus: "READY",
      cardiacView: "UNKNOWN_OR_UNSUPPORTED",
      technicalValidationStatus: "PASSED",
      clinicalValidationStatus: "CONFIRMATION_REQUIRED",
      mimeType: "image/png",
      sizeBytes: 1,
      width: 256,
      height: 256,
      fetalCardiacUltrasoundConfirmed: false,
      deIdentificationConfirmed: false,
      qualityConfirmed: false,
      usedInAnalysis: false,
      readOnly: false,
      uploadedAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    };
    server.use(
      draftCase,
      http.post(`${API}/cases/${caseId}/images`, () =>
        HttpResponse.json({ data: image, message: "Saved" }, { status: 201 }),
      ),
      http.get(`${API}/cases/${caseId}/images`, () =>
        HttpResponse.json({ data: [image] }),
      ),
    );
    expect(await ultrasoundImagesApi.upload(caseId, { file })).toEqual(image);
    expect(await ultrasoundImagesApi.list(caseId)).toEqual([image]);
  });

  it("treats a document the server marked as failed as a failed upload", async () => {
    server.use(
      draftCase,
      http.post(`${API}/cases/${caseId}/documents`, () =>
        HttpResponse.json(
          { data: { fileId: caseId, caseId, uploadStatus: "FAILED" } },
          { status: 201 },
        ),
      ),
    );
    await expect(
      caseFilesApi.uploadSupportingDocument(document),
    ).rejects.toThrow();
  });

  it("only accepts that no explanation is available", async () => {
    const answer = (body: object) =>
      server.use(
        http.get(`${API}/explainability/a1`, () => HttpResponse.json(body)),
      );
    const base = { analysisId: "a1", limitations: ["Not supported."] };

    answer({ ...base, available: false, heatmapImage: { src: "/fake.svg" } });
    expect(await explainabilityApi.getByAnalysisId("a1")).toEqual({
      ...base,
      available: false,
    });

    answer({ ...base, available: true, predictionProbability: 0.87 });
    await expect(explainabilityApi.getByAnalysisId("a1")).rejects.toThrow();
  });
});

describe("history", () => {
  it("returns the server's cases as they are", async () => {
    const page = {
      items: [
        {
          id: caseId,
          caseReference: "CHD-0A1B",
          studyDate: "2026-01-01",
          referringClinician: "Dr Test",
          facility: "Test hospital",
          priority: "routine",
          clinicalCompletion: 0,
          status: "draft",
          predictionResult: "not_analysed",
          modelVersion: null,
          analysisId: null,
          createdAt: "2026-01-01T00:00:00+00:00",
          updatedAt: "2026-01-01T00:00:00+00:00",
        },
      ],
      page: 1,
      pageSize: 10,
      totalItems: 1,
      totalPages: 1,
    };
    server.use(
      http.get(`${API}/doctor/cases/history`, () => HttpResponse.json(page)),
    );
    expect(await getCaseHistory(DEFAULT_HISTORY_QUERY)).toEqual(page);
  });
});
