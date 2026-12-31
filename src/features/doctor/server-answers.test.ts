import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const API = vi.hoisted(() => {
  process.env.NEXT_PUBLIC_API_BASE_URL = "http://api.test/api/v1";
  return "http://api.test/api/v1";
});

import { authApi } from "@/auth/api/auth.api";
import { analysesApi } from "@/features/analyses/api/analyses.api";
import { casesApi } from "@/features/cases/api/cases.api";
import { DEFAULT_CASE_QUERY } from "@/features/cases/constants/case.constants";
import { clinicalDataApi } from "@/features/clinical-data/api/clinical-data.api";
import { caseFilesApi } from "@/features/doctor/case-files/api/case-files.api";
import { getDoctorDashboard } from "@/features/doctor/dashboard/api/dashboard.api";
import { explainabilityApi } from "@/features/doctor/explainability/api/explainability.api";
import { getFeedback, submitFeedback } from "@/features/doctor/feedback/api/feedback.api";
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
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const DRAFT = { id: "c1", caseReference: "CHD-0A1B", status: "draft" };
const draftCase = http.get(`${API}/cases/c1`, () => HttpResponse.json(DRAFT));
const file = new File(["x"], "scan.png", { type: "image/png" });
const profile = {
  firstName: "A", lastName: "B", title: "", specialization: "",
  medicalLicenseNumber: "", institution: "", phoneNumber: "",
};
const document = {
  caseId: "c1", file, displayTitle: "Letter", documentCategory: "OTHER" as const,
};

const reads: Array<[string, () => Promise<unknown>]> = [
  ["account", () => authApi.getCurrentUser()],
  ["dashboard", () => getDoctorDashboard({ range: "30d" })],
  ["case list", () => casesApi.getCases(DEFAULT_CASE_QUERY)],
  ["case", () => casesApi.getCase("c1")],
  ["clinical data", () => clinicalDataApi.get("c1")],
  ["images", () => ultrasoundImagesApi.list("c1")],
  ["documents", () => caseFilesApi.listSupportingDocuments("c1")],
  ["analyses", () => analysesApi.listByCase("c1")],
  ["analysis status", () => analysesApi.getStatus("a1")],
  ["readiness", () => analysesApi.getReadiness("c1")],
  ["result", () => resultsApi.getResult("a1")],
  ["explainability", () => explainabilityApi.getByAnalysisId("a1")],
  ["reports", () => reportsApi.list(DEFAULT_REPORT_FILTERS)],
  ["report", () => reportsApi.getById("r1")],
  ["report PDF", () => reportsApi.download("r1")],
  ["feedback", () => getFeedback("c1")],
  ["history", () => getCaseHistory(DEFAULT_HISTORY_QUERY)],
  ["notifications", () => getNotifications({ filter: "all", page: 1, pageSize: 10 })],
  ["unread count", () => getUnreadNotificationCount()],
  ["profile", () => getDoctorProfile()],
];

const writes: Array<[string, () => Promise<unknown>]> = [
  ["sign-in", () => authApi.login({ email: "a@b.co", password: "x", rememberMe: false })],
  ["sign-out", () => authApi.logout()],
  ["reset email", () => authApi.forgotPassword({ email: "a@b.co" })],
  ["new password", () => authApi.resetPassword({ token: "t", password: "x" })],
  ["document removal", () => caseFilesApi.removeSupportingDocument("c1", "f1")],
  ["new case", () => casesApi.createCase({ studyDate: "2026-01-01", referringClinician: "A", facility: "B", priority: "routine", initialStatus: "draft" })],
  ["clinical data", () => clinicalDataApi.save("c1", { mode: "draft", values: { ageYears: 30 } })],
  ["image upload", () => ultrasoundImagesApi.upload("c1", { file })],
  ["image removal", () => ultrasoundImagesApi.remove("c1", "i1")],
  ["document upload", () => caseFilesApi.uploadSupportingDocument(document)],
  ["report", () => reportsApi.generate({ analysisId: "a1" })],
  ["feedback", () => submitFeedback({ caseId: "c1", status: "consistent" })],
  ["profile", () => updateDoctorProfile(profile)],
  ["password", () => changeDoctorPassword({ currentPassword: "x", newPassword: "y" })],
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
  it.each(reads)("reading %s fails instead of showing made-up data", async (_name, read) => {
    server.use(http.all(`${API}/*`, answer));
    await expect(read()).rejects.toThrow();
  });

  it.each(writes)("saving %s fails instead of reporting success", async (_name, write) => {
    // the case itself loads, so the save request is what fails
    server.use(draftCase, http.all(`${API}/*`, answer));
    await expect(write()).rejects.toThrow();
  });
});

const RESULT = {
  id: "x1", analysisId: "a1", caseId: "c1", caseReference: "CHD-0A1B",
  prediction: "NON_CHD",
  model: { name: "m", version: "1", preprocessingVersion: "1", supportedClasses: ["CHD", "NON_CHD"] },
  analysis: {
    requestedAt: "2026-01-01T00:00:00Z", completedAt: "2026-01-01T00:01:00Z",
    durationMs: 60_000, requestedBy: "A", inputSnapshotId: "s1",
  },
  reportAvailable: false,
};
const answerResult = (body: object) =>
  server.use(http.get(`${API}/analyses/a1/result`, () => HttpResponse.json(body)));

describe("prediction results", () => {
  it.each(["CHD", "NON_CHD"])("shows the server's %s answer unchanged", async (prediction) => {
    answerResult({ ...RESULT, prediction });
    expect((await resultsApi.getResult("a1")).prediction).toBe(prediction);
  });

  it.each([
    ["is missing", { prediction: undefined }],
    ["is empty", { prediction: null }],
    ["is unknown", { prediction: "UNKNOWN" }],
    ["is a demonstration", { isDemonstration: true }],
  ])("never falls back to CHD or Non-CHD when the answer %s", async (_, change) => {
    answerResult({ ...RESULT, ...change });
    await expect(resultsApi.getResult("a1")).rejects.toThrow();
  });

  it("does not add a confidence the server did not send", async () => {
    answerResult({ ...RESULT, predictionScore: 0.2 });
    expect((await resultsApi.getResult("a1")).confidence).toBeUndefined();
  });
});

describe("starting an analysis", () => {
  const readiness = (ready: boolean) =>
    http.get(`${API}/cases/c1/analysis-readiness`, () =>
      HttpResponse.json({
        caseId: "c1", caseReference: "CHD-0A1B", ready, checkedAt: "2026-01-01T00:00:00Z",
        items: [], blockers: ready ? [] : ["Approval is missing."], warnings: [],
        clinical: { completedFields: 0, requiredFields: 26, lastUpdatedAt: "2026-01-01T00:00:00Z", fields: [] },
        images: { acceptedImages: 0, requiredImages: 1, lastUpdatedAt: "2026-01-01T00:00:00Z", images: [] },
        eligibility: { singletonPregnancyConfirmed: null, prenatalFetalCardiacExamConfirmed: null },
      }),
    );
  const start = () =>
    analysesApi.startAnalysis({
      caseId: "c1", acknowledgementAccepted: true,
      singletonPregnancyConfirmed: true, prenatalFetalCardiacExamConfirmed: true,
    });

  it("does not start when the server says the case is not ready", async () => {
    const posted = vi.fn(() => HttpResponse.json({}));
    server.use(draftCase, readiness(false), http.post(`${API}/analyses`, posted));
    await expect(start()).rejects.toThrow("Approval is missing.");
    expect(posted).not.toHaveBeenCalled();
  });

  it("does not start when the server refuses the ready status", async () => {
    const posted = vi.fn(() => HttpResponse.json({}));
    server.use(
      draftCase,
      readiness(true),
      http.patch(`${API}/cases/c1/status`, () => HttpResponse.json({}, { status: 409 })),
      http.post(`${API}/analyses`, posted),
    );
    await expect(start()).rejects.toThrow();
    expect(posted).not.toHaveBeenCalled();
  });
});

describe("files and explanations", () => {
  it("does not mark an uploaded image as confirmed by a clinician", async () => {
    const image = {
      id: "i1", caseId: "c1", uploadStatus: "READY", cardiacView: "UNKNOWN_OR_UNSUPPORTED",
      technicalValidationStatus: "PASSED", clinicalValidationStatus: "CONFIRMATION_REQUIRED",
    };
    server.use(
      draftCase,
      http.post(`${API}/cases/c1/images`, () => HttpResponse.json({ data: image, message: "Saved" })),
      http.get(`${API}/cases/c1/images`, () => HttpResponse.json({ data: [image] })),
    );
    expect((await ultrasoundImagesApi.upload("c1", { file })).data).toEqual(image);
    expect((await ultrasoundImagesApi.list("c1")).data).toEqual([image]);
  });

  it("treats a document the server marked as failed as a failed upload", async () => {
    server.use(
      draftCase,
      http.post(`${API}/cases/c1/documents`, () =>
        HttpResponse.json({ data: { fileId: "f1", caseId: "c1", uploadStatus: "FAILED" } }),
      ),
    );
    await expect(caseFilesApi.uploadSupportingDocument(document)).rejects.toThrow();
  });

  it("only accepts that no explanation is available", async () => {
    const answer = (body: object) =>
      server.use(http.get(`${API}/explainability/a1`, () => HttpResponse.json(body)));
    const base = { analysisId: "a1", limitations: ["Not supported."] };

    answer({ ...base, available: false, heatmapImage: { src: "/fake.svg" } });
    expect(await explainabilityApi.getByAnalysisId("a1")).toEqual({ ...base, available: false });

    answer({ ...base, available: true, predictionProbability: 0.87 });
    await expect(explainabilityApi.getByAnalysisId("a1")).rejects.toThrow();
  });
});

describe("history", () => {
  it("returns the server's cases as they are", async () => {
    const page = {
      items: [{ id: "c1", caseReference: "CHD-0A1B", predictionResult: "no_result" }],
      page: 1, pageSize: 10, totalItems: 1, totalPages: 1,
    };
    server.use(http.get(`${API}/doctor/cases/history`, () => HttpResponse.json(page)));
    expect(await getCaseHistory(DEFAULT_HISTORY_QUERY)).toEqual(page);
  });
});
