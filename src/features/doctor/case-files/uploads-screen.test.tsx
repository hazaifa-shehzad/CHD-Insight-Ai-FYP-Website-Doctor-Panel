// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { doctorSession } from "@/auth/doctor-session";
import { WorkspaceVisible } from "@/auth/components/doctor-access-gate";
import { casesApi } from "@/features/cases/api/cases.api";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";
import type { ClinicalCase } from "@/features/cases/types/case.types";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";
import { ultrasoundImagesApi } from "@/features/ultrasound-images/api/ultrasound-images.api";
import { uploadRequirementsApi } from "@/features/ultrasound-images/api/upload-requirements.api";
import type { UltrasoundImageRecord } from "@/features/ultrasound-images/types/ultrasound-image.types";
import { ApiError } from "@/lib/api-error";
import { caseFilesApi } from "./api/case-files.api";
import { UploadsScreen } from "./components/uploads-screen";
import type { CaseFileRecord } from "./types/case-file.types";
import { fileChecksum } from "./utils/file-content";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/doctor/cases",
  useSearchParams: () => new URLSearchParams(),
}));

const caseId = "10000000-0000-4000-8000-000000000001";
const at = "2026-01-01T00:00:00Z";
const uuid = (n: number) => `30000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const makeImage = (n: number, more: Partial<UltrasoundImageRecord> = {}): UltrasoundImageRecord => ({
  id: uuid(n), caseId, mimeType: "image/png", sizeBytes: 9, width: 256, height: 256,
  cardiacView: "UNKNOWN_OR_UNSUPPORTED", technicalValidationStatus: "PASSED",
  clinicalValidationStatus: "CONFIRMATION_REQUIRED", fetalCardiacUltrasoundConfirmed: false,
  deIdentificationConfirmed: false, qualityConfirmed: false, uploadStatus: "READY",
  usedInAnalysis: false, readOnly: false, uploadedAt: at, updatedAt: at, ...more,
});
const png = (n: number, name = `scan-${n}.png`) =>
  new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, n])], name);
const pdf = (name: string) => new File(["%PDF-1.4"], name);
const letter: CaseFileRecord = {
  fileId: uuid(90), caseId, category: "SUPPORTING_DOCUMENT", originalFilename: "Document-0123456789ab.pdf",
  displayTitle: "Referral letter", mimeType: "application/pdf", fileSize: 8, uploadedAt: at,
  uploadStatus: "READY", readOnly: false, documentCategory: "OTHER",
};
const network = () => new ApiError("network", "Unable to reach the server.");

let client: QueryClient;
let images: UltrasoundImageRecord[];
let documents: CaseFileRecord[];
let status: ClinicalCase["status"];
const urls = new Set<string>();
let nextUrl = 0;

const ui = (open = true) => (
  <QueryClientProvider client={client}>
    <WorkspaceVisible.Provider value={open}>
      <UploadsScreen caseId={caseId} />
    </WorkspaceVisible.Provider>
  </QueryClientProvider>
);
async function show() {
  const view = render(ui());
  await waitFor(() => expect(picker().disabled).toBe(false));
  return view;
}
const picker = () => screen.getByLabelText<HTMLInputElement>("Choose prenatal ultrasound images");
const pick = (...files: File[]) => fireEvent.change(picker(), { target: { files } });
const pickDocuments = (...files: File[]) => {
  fireEvent.click(screen.getByRole("tab", { name: /Supporting documents/ }));
  fireEvent.change(screen.getByLabelText("Choose supporting documents"), { target: { files } });
};
/** A server that stores what it is sent. */
const store = async (_: string, input: { file: File }) => {
  const saved = makeImage(images.length + 1, { checksum: await fileChecksum(input.file) });
  images = [...images, saved];
  return saved;
};

beforeEach(() => {
  client = new QueryClient();
  images = [];
  documents = [];
  status = "draft";
  vi.stubGlobal("Image", class {
    onload = () => {};
    naturalWidth = 256;
    naturalHeight = 256;
    set src(_: string) { queueMicrotask(() => this.onload()); }
  });
  URL.createObjectURL = () => { const url = "blob:" + ++nextUrl; urls.add(url); return url; };
  URL.revokeObjectURL = (url) => void urls.delete(url);
  vi.spyOn(casesApi, "getCase").mockImplementation(async () => ({
    id: caseId, caseReference: "CHD-TEST", status, studyDate: "2026-01-01", referringClinician: "A",
    facility: "B", priority: "routine", imageCount: images.length, timeline: [], createdAt: at, updatedAt: at,
  }));
  vi.spyOn(uploadRequirementsApi, "get").mockResolvedValue({
    minimumImages: 1, maximumImages: 3, maximumFileSizeBytes: 1000, minimumWidth: 224, minimumHeight: 224,
    maximumPixels: 1e6, allowedMimeTypes: ["image/png", "image/jpeg"], supportedCardiacViews: ["FOUR_CHAMBER"],
    maximumDocumentSizeBytes: 1000, allowedDocumentMimeTypes: ["application/pdf"], provisional: true,
  });
  vi.spyOn(ultrasoundImagesApi, "list").mockImplementation(async () => images);
  vi.spyOn(ultrasoundImagesApi, "download").mockResolvedValue(new Blob(["x"], { type: "image/png" }));
  vi.spyOn(ultrasoundImagesApi, "upload").mockImplementation(store);
  vi.spyOn(caseFilesApi, "listSupportingDocuments").mockImplementation(async () => documents);
});
afterEach(() => {
  cleanup();
  client.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  // Every temporary address must be gone when the screen is gone.
  expect(urls.size).toBe(0);
});

it("offers no upload while the server's rules are unknown", async () => {
  vi.mocked(uploadRequirementsApi.get).mockRejectedValue(network());
  render(ui());
  expect((await screen.findAllByText("Uploads are not available right now")).length).toBe(2);
  expect(screen.queryByLabelText("Choose prenatal ultrasound images")).toBeNull();
});

it("uploads one file at a time and keeps the good ones when one is refused", async () => {
  let active = 0;
  let most = 0;
  vi.mocked(ultrasoundImagesApi.upload).mockImplementation(async (id, input) => {
    most = Math.max(most, ++active);
    await new Promise((resolve) => setTimeout(resolve, 5));
    active--;
    if (input.file.name === "scan-2.png")
      throw new ApiError("http", "Image contains embedded metadata.", 422);
    return store(id, input);
  });
  await show();
  pick(png(1), png(2), png(3));
  await screen.findByText(/Image contains embedded metadata/);
  await waitFor(() => expect(screen.getByText("2 of 3 added")).toBeTruthy());
  expect(most).toBe(1);
  expect(ultrasoundImagesApi.upload).toHaveBeenCalledTimes(3);
  // The same file would be refused again.
  expect(screen.queryByRole("button", { name: "Retry upload" })).toBeNull();
});

it("counts saved images before it accepts more", async () => {
  images = [makeImage(1), makeImage(2)];
  await show();
  pick(png(3), png(4));
  await waitFor(() => expect(ultrasoundImagesApi.upload).toHaveBeenCalledTimes(1));
  expect(await screen.findByText(/can hold up to 3/)).toBeTruthy();
  await waitFor(() => expect(picker().disabled).toBe(true));
});

it("does not send an image that is already on the case under another name", async () => {
  images = [makeImage(1, { checksum: await fileChecksum(png(1)) })];
  await show();
  pick(png(1, "renamed.png"));
  expect(await screen.findByText(/already on this case/)).toBeTruthy();
  expect(ultrasoundImagesApi.upload).not.toHaveBeenCalled();
});

it("reads the server's list after a lost reply and does not send a saved file again", async () => {
  vi.mocked(ultrasoundImagesApi.upload).mockImplementation(async (id, input) => {
    await store(id, input);
    throw network();
  });
  await show();
  pick(png(1));
  await waitFor(() => expect(screen.queryByText("scan-1.png")).toBeNull(), { timeout: 4000 });
  expect(screen.getByText("1 of 3 added")).toBeTruthy();
  expect(ultrasoundImagesApi.upload).toHaveBeenCalledTimes(1);
});

it("offers a retry only when the list shows the file is not there", async () => {
  vi.mocked(ultrasoundImagesApi.upload).mockRejectedValueOnce(network());
  await show();
  pick(png(1));
  const retry = await screen.findByRole("button", { name: "Retry upload" }, { timeout: 4000 });
  expect(ultrasoundImagesApi.upload).toHaveBeenCalledTimes(1);
  fireEvent.click(retry);
  await screen.findByText("1 of 3 added");
  expect(ultrasoundImagesApi.upload).toHaveBeenCalledTimes(2);
});

it("does not offer a second upload while the outcome is unknown", async () => {
  await show();
  vi.mocked(ultrasoundImagesApi.upload).mockRejectedValue(network());
  vi.mocked(ultrasoundImagesApi.list).mockRejectedValue(network());
  pick(png(1));
  await screen.findByRole("button", { name: "Check again" }, { timeout: 4000 });
  expect(screen.queryByRole("button", { name: "Retry upload" })).toBeNull();
});

it("cancels a running upload", async () => {
  let signal: AbortSignal | undefined;
  vi.mocked(ultrasoundImagesApi.upload).mockImplementation((_, input) => {
    signal = input.signal;
    return new Promise((_resolve, reject) =>
      input.signal?.addEventListener("abort", () => reject(network())));
  });
  await show();
  pick(png(1));
  await waitFor(() => expect(signal).toBeDefined());
  fireEvent.click(screen.getByRole("button", { name: "Cancel upload" }));
  expect(signal?.aborted).toBe(true);
  await waitFor(() => expect(screen.queryByText("scan-1.png")).toBeNull(), { timeout: 4000 });
  expect(images).toEqual([]);
});

it("does not call a sent file saved", async () => {
  vi.mocked(ultrasoundImagesApi.upload).mockImplementation((_, input) => {
    input.onProgress?.(100);
    return new Promise((_resolve, reject) =>
      input.signal?.addEventListener("abort", () => reject(network())));
  });
  await show();
  pick(png(1));
  expect(await screen.findByText(/server is checking and saving/)).toBeTruthy();
  expect(screen.queryByText("1 of 3 added")).toBeNull();
  expect(screen.getByRole<HTMLButtonElement>("button", { name: /Continue to review/ }).disabled).toBe(true);
});

it("starts with no answer chosen and saves only the doctor's own", async () => {
  images = [makeImage(1)];
  const confirm = vi.spyOn(ultrasoundImagesApi, "confirm").mockImplementation(async (_, __, answers) => {
    images = [makeImage(1, { ...answers, clinicalValidationStatus: "CLINICIAN_CONFIRMED", updatedAt: "2026-01-02T00:00:00Z" })];
    return images[0];
  });
  await show();
  const boxes = () => screen.getAllByRole<HTMLInputElement>("checkbox");
  const button = screen.getByRole<HTMLButtonElement>("button", { name: "Confirm image" });
  expect(boxes().map((box) => box.checked)).toEqual([false, false, false]);
  boxes().forEach((box) => fireEvent.click(box));
  expect(button.disabled).toBe(true);
  const refreshed = vi.spyOn(client, "invalidateQueries");
  fireEvent.change(screen.getByLabelText("Which heart view is this?"), { target: { value: "FOUR_CHAMBER" } });
  fireEvent.click(button);
  await screen.findByText("Confirmed");
  expect(confirm).toHaveBeenCalledWith(caseId, uuid(1), {
    cardiacView: "FOUR_CHAMBER", fetalCardiacUltrasoundConfirmed: true,
    deIdentificationConfirmed: true, qualityConfirmed: true,
  });
  const keys = refreshed.mock.calls.map(([filter]) => filter?.queryKey);
  expect(keys).toContainEqual(ANALYSIS_QUERY_KEYS.readiness(caseId));
  expect(keys).toContainEqual(CASE_QUERY_KEYS.detail(caseId));
});

it("does not show an image as confirmed when saving fails", async () => {
  images = [makeImage(1, { cardiacView: "FOUR_CHAMBER" })];
  vi.spyOn(ultrasoundImagesApi, "confirm").mockRejectedValue(new ApiError("http", "Changed", 409));
  await show();
  screen.getAllByRole("checkbox").forEach((box) => fireEvent.click(box));
  fireEvent.click(screen.getByRole("button", { name: "Confirm image" }));
  await waitFor(() => expect(ultrasoundImagesApi.confirm).toHaveBeenCalled());
  await waitFor(() => expect(screen.getByRole<HTMLButtonElement>("button", { name: "Confirm image" }).disabled).toBe(false));
  expect(screen.getByText("Needs your confirmation")).toBeTruthy();
});

it("lets a doctor withdraw a saved confirmation", async () => {
  const saved = {
    cardiacView: "FOUR_CHAMBER", fetalCardiacUltrasoundConfirmed: true, deIdentificationConfirmed: true,
    qualityConfirmed: true, clinicalValidationStatus: "CLINICIAN_CONFIRMED",
  } as const;
  images = [makeImage(1, saved)];
  const confirm = vi.spyOn(ultrasoundImagesApi, "confirm").mockResolvedValue(makeImage(1));
  await show();
  expect(screen.queryByRole("checkbox")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Change answers" }));
  fireEvent.click(screen.getAllByRole("checkbox")[1]);
  fireEvent.click(screen.getByRole("button", { name: "Withdraw confirmation" }));
  await waitFor(() => expect(confirm.mock.calls[0][2].deIdentificationConfirmed).toBe(false));
});

it("keeps the current image when a replacement is refused", async () => {
  images = [makeImage(1)];
  const replace = vi.spyOn(ultrasoundImagesApi, "replace").mockRejectedValueOnce(
    new ApiError("http", "This ultrasound file is already active on this case.", 409),
  );
  await show();
  fireEvent.click(screen.getByRole("button", { name: "Replace image 1" }));
  const dialog = within(await screen.findByRole("dialog"));
  fireEvent.change(dialog.getByLabelText(/Choose replacement image/), { target: { files: [png(5)] } });
  await waitFor(() => expect(dialog.getByRole<HTMLButtonElement>("button", { name: "Replace image" }).disabled).toBe(false));
  fireEvent.click(dialog.getByRole("button", { name: "Replace image" }));
  expect(await dialog.findByText(/already active on this case/)).toBeTruthy();
  expect(images[0].id).toBe(uuid(1));

  replace.mockImplementation(async () => (images = [makeImage(6)])[0]);
  fireEvent.click(dialog.getByRole("button", { name: "Replace image" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(await screen.findByText("Needs your confirmation")).toBeTruthy();
});

it("removes an image after a question", async () => {
  images = [makeImage(1)];
  const remove = vi.spyOn(ultrasoundImagesApi, "remove").mockImplementation(async () => { images = []; });
  await show();
  fireEvent.click(screen.getByRole("button", { name: "Remove image 1" }));
  expect(remove).not.toHaveBeenCalled();
  fireEvent.click(await screen.findByRole("button", { name: "Remove image" }));
  await waitFor(() => expect(screen.queryByText("Images in this case")).toBeNull());
  expect(remove).toHaveBeenCalledWith(caseId, uuid(1));
});

it("offers no change on a locked case", async () => {
  images = [makeImage(1, { readOnly: true })];
  documents = [{ ...letter, readOnly: true }];
  status = "completed";
  render(ui());
  await screen.findByText("Images in this case");
  await screen.findByText("Referral letter");
  expect(screen.queryByRole("checkbox")).toBeNull();
  expect(screen.queryByRole("button", { name: /Replace|Remove|Choose/ })).toBeNull();
  expect(screen.getByRole("button", { name: "View image 1 larger" })).toBeTruthy();
});

it("closes an open private image while access is being checked, and drops it at sign-out", async () => {
  images = [makeImage(1)];
  const view = await show();
  fireEvent.click(screen.getByRole("button", { name: "View image 1 larger" }));
  await screen.findByRole("dialog");
  view.rerender(ui(false));
  expect(screen.queryByRole("dialog")).toBeNull();
  view.unmount();
  await waitFor(() => expect(client.getQueryCache().find({ queryKey: ["ultrasound-image-file", caseId, uuid(1)] })).toBeUndefined());
  expect(urls.size).toBe(0);
});

it("starts no new upload for a signed-out account", async () => {
  await show();
  vi.spyOn(doctorSession(client), "accountSignal", "get").mockReturnValue(AbortSignal.abort());
  await act(async () => void client.invalidateQueries());
  pick(png(1));
  await act(async () => new Promise((resolve) => setTimeout(resolve, 50)));
  expect(ultrasoundImagesApi.upload).not.toHaveBeenCalled();
  expect(localStorage.length + sessionStorage.length).toBe(0);
});

it("never uses the local file name as a document title", async () => {
  const upload = vi.spyOn(caseFilesApi, "uploadSupportingDocument").mockImplementation(async (input) => {
    documents = [...documents, { ...letter, displayTitle: input.displayTitle }];
    return documents[0];
  });
  await show();
  await waitFor(() => expect(screen.getByLabelText<HTMLInputElement>("Choose supporting documents").disabled).toBe(false));
  pickDocuments(pdf("Jane Doe report.pdf"));
  await screen.findByText("Documents in this case");
  expect(upload.mock.calls[0][0].displayTitle).toBe("Clinical report");
  expect(document.body.textContent).not.toContain("Jane Doe");
});

it("refuses a wrong document and still saves the right one", async () => {
  const upload = vi.spyOn(caseFilesApi, "uploadSupportingDocument").mockImplementation(async () => (documents = [letter])[0]);
  await show();
  await waitFor(() => expect(screen.getByLabelText<HTMLInputElement>("Choose supporting documents").disabled).toBe(false));
  pickDocuments(new File(["hello"], "notes.pdf"), pdf("ok.pdf"));
  expect(await screen.findByText(/notes.pdf: Use a PDF file/)).toBeTruthy();
  expect(upload).toHaveBeenCalledTimes(1);
});

it("asks before it removes a document and reports a failure", async () => {
  documents = [letter];
  const remove = vi.spyOn(caseFilesApi, "removeSupportingDocument").mockRejectedValue(new ApiError("http", "x", 503));
  await show();
  fireEvent.click(screen.getByRole("tab", { name: /Supporting documents/ }));
  fireEvent.click(await screen.findByRole("button", { name: "Remove Referral letter" }));
  expect(remove).not.toHaveBeenCalled();
  fireEvent.click(await screen.findByRole("button", { name: "Remove document" }));
  await waitFor(() => expect(remove).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  expect(screen.getByText("Referral letter")).toBeTruthy();
});
