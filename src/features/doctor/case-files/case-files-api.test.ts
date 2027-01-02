import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { casesApi } from "@/features/cases/api/cases.api";
import type { ClinicalCase } from "@/features/cases/types/case.types";
import { ultrasoundImagesApi } from "@/features/ultrasound-images/api/ultrasound-images.api";
import { uploadRequirementsApi } from "@/features/ultrasound-images/api/upload-requirements.api";
import { apiClient } from "@/lib/api-client";
import { caseFilesApi } from "./api/case-files.api";
import type { CaseFileRecord } from "./types/case-file.types";
import {
  acceptedExtensions,
  checkFileContent,
  fileChecksum,
  formatNames,
} from "./utils/file-content";

const caseId = "10000000-0000-4000-8000-000000000001";
const other = "20000000-0000-4000-8000-000000000002";
const id = "30000000-0000-4000-8000-000000000003";
const at = "2026-01-01T00:00:00Z";
const image = {
  id,
  caseId,
  mimeType: "image/png",
  sizeBytes: 4,
  width: 256,
  height: 256,
  cardiacView: "UNKNOWN_OR_UNSUPPORTED",
  technicalValidationStatus: "PASSED",
  clinicalValidationStatus: "CONFIRMATION_REQUIRED",
  fetalCardiacUltrasoundConfirmed: false,
  deIdentificationConfirmed: false,
  qualityConfirmed: false,
  uploadStatus: "READY",
  usedInAnalysis: false,
  readOnly: false,
  uploadedAt: at,
  updatedAt: at,
};
const record: CaseFileRecord = {
  fileId: id,
  caseId,
  category: "SUPPORTING_DOCUMENT",
  originalFilename: "Document-0123456789ab.pdf",
  displayTitle: "Clinical report",
  mimeType: "application/pdf",
  fileSize: 4,
  uploadedAt: at,
  uploadStatus: "READY",
  readOnly: false,
  documentCategory: "CLINICAL_REPORT",
};
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const file = (name: string, bytes: number[], type = "") =>
  new File([new Uint8Array(bytes)], name, { type });

const original = apiClient.defaults.adapter;
const requests: InternalAxiosRequestConfig[] = [];
function answer(data: unknown, status = 200) {
  apiClient.defaults.adapter = async (config) => {
    requests.push(config);
    return { config, data, status, statusText: "", headers: new AxiosHeaders() };
  };
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.test/api/v1");
  vi.stubGlobal("document", { cookie: "chd_doctor_csrf=test-only" });
  vi.spyOn(casesApi, "getCase").mockResolvedValue({
    status: "draft",
  } as ClinicalCase);
});
afterEach(() => {
  apiClient.defaults.adapter = original;
  requests.length = 0;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("file checks before an upload", () => {
  const check = (f: File, types = ["image/png", "image/jpeg"], max = 100) =>
    checkFileContent(f, types, max);

  it("accepts a real PNG and JPEG whatever type the browser reports", async () => {
    expect(await check(file("a.PNG", PNG))).toBeUndefined();
    expect(await check(file("a.jpeg", [0xff, 0xd8, 0xff, 0xe0]))).toBeUndefined();
  });

  it.each([
    ["empty", file("a.png", []), /empty/],
    ["too large", file("a.png", [...PNG, ...Array(200).fill(0)]), /larger/],
    ["another format named as an image", file("a.png", [0x47, 0x49, 0x46, 0x38], "image/png"), /Use a/],
    ["a PDF in the image picker", file("a.pdf", [0x25, 0x50, 0x44, 0x46, 0x2d]), /Use a/],
    ["a wrong name ending", file("a.jpg", PNG), /name ending/],
  ])("refuses a file that is %s", async (_, input, message) => {
    expect(await check(input)).toMatch(message);
  });

  it("lists the names and endings of the server's formats", () => {
    expect(formatNames(["application/pdf", "image/png", "image/jpeg"])).toBe("PDF, PNG or JPG");
    expect(acceptedExtensions(["image/png", "image/jpeg"])).toEqual([".png", ".jpg", ".jpeg"]);
  });

  it("recognises the same content under another name", async () => {
    const [a, b, c] = await Promise.all(
      [file("a.png", PNG), file("b.png", PNG), file("a.png", [1])].map(fileChecksum),
    );
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("upload rules", () => {
  const rules = {
    minimumImages: 1, maximumImages: 20, maximumFileSizeBytes: 10, minimumWidth: 224,
    minimumHeight: 224, allowedMimeTypes: ["image/png", "image/jpeg"],
    supportedCardiacViews: ["FOUR_CHAMBER"], provisional: true,
  };
  it("uses the server's numbers", async () => {
    answer({ ...rules, maximumDocumentSizeBytes: 20 });
    expect(await uploadRequirementsApi.get()).toMatchObject({
      maximumImages: 20, maximumDocumentSizeBytes: 20,
    });
  });
  it.each([
    ["missing", {}],
    ["incomplete", { ...rules, maximumImages: undefined }],
    ["open to any image", { ...rules, allowedMimeTypes: ["image/*"] }],
  ])("fails when they are %s", async (_, data) => {
    answer(data);
    await expect(uploadRequirementsApi.get()).rejects.toThrow("could not be verified");
  });
});

describe("image requests", () => {
  it("sends the selected file itself, one per request, with the CSRF token", async () => {
    answer({ data: image }, 201);
    const source = file("scan.png", PNG);
    await ultrasoundImagesApi.upload(caseId, { file: source });
    const [request] = requests;
    expect(request.method).toBe("post");
    expect(request.headers.get("X-CSRF-Token")).toBe("test-only");
    const body = request.data as FormData;
    expect([...body.keys()]).toEqual(["file", "cardiacView"]);
    const sent = body.get("file") as File;
    expect(new Uint8Array(await sent.arrayBuffer())).toEqual(new Uint8Array(PNG));
  });

  it("never carries the old heart view or answers to a replacement", async () => {
    answer({ data: image });
    await ultrasoundImagesApi.replace(caseId, { imageId: id, file: file("b.png", PNG) });
    expect((requests[0].data as FormData).get("cardiacView")).toBe("UNKNOWN_OR_UNSUPPORTED");
  });

  it("does not send a change for a locked case", async () => {
    answer({ data: image });
    vi.mocked(casesApi.getCase).mockResolvedValue({ status: "completed" } as ClinicalCase);
    const input = { file: file("a.png", PNG) };
    await expect(ultrasoundImagesApi.upload(caseId, input)).rejects.toMatchObject({ status: 409 });
    await expect(ultrasoundImagesApi.replace(caseId, { ...input, imageId: id })).rejects.toMatchObject({ status: 409 });
    await expect(ultrasoundImagesApi.remove(caseId, id)).rejects.toMatchObject({ status: 409 });
    await expect(caseFilesApi.removeSupportingDocument(caseId, id)).rejects.toMatchObject({ status: 409 });
    expect(requests).toEqual([]);
  });

  it("rejects a list or reply that belongs to another case", async () => {
    answer({ data: [{ ...image, caseId: other }] });
    await expect(ultrasoundImagesApi.list(caseId)).rejects.toThrow();
    answer({ data: { ...image, caseId: other } }, 201);
    await expect(ultrasoundImagesApi.upload(caseId, { file: file("a.png", PNG) })).rejects.toThrow();
  });
});

describe("private downloads", () => {
  const stored = { id, caseId, sizeBytes: 4 };

  it("asks the backend by id and ignores any address in the reply", async () => {
    answer({ data: [{ ...image, url: "https://evil.test/a.png" }] });
    const [listed] = await ultrasoundImagesApi.list(caseId);
    expect(listed).not.toHaveProperty("url");
    answer(new Blob(["abcd"], { type: "image/png" }));
    await ultrasoundImagesApi.download(listed);
    const request = requests[1];
    expect(axios.getUri(request)).toBe(`https://api.test/api/v1/cases/${caseId}/images/${id}/download`);
    expect(request.withCredentials).toBe(true);
    expect(request.responseType).toBe("blob");
  });

  it.each([
    ["a web page", new Blob(["<h1>"], { type: "text/html" })],
    ["a JSON error", new Blob(["{\"a\""], { type: "application/json" })],
    ["a cut-off file", new Blob(["abc"], { type: "image/png" })],
    ["no file", {}],
  ])("does not accept %s as an image", async (_, data) => {
    answer(data);
    await expect(ultrasoundImagesApi.download(stored)).rejects.toThrow("could not be verified");
  });

  it("only accepts the document's own type", async () => {
    answer(new Blob(["abcd"], { type: "application/pdf" }));
    expect((await caseFilesApi.downloadSupportingDocument(record)).size).toBe(4);
    answer(new Blob(["abcd"], { type: "text/html" }));
    await expect(caseFilesApi.downloadSupportingDocument(record)).rejects.toThrow();
  });
});

describe("document replies", () => {
  it("hides the uploader and any link, and refuses an unsafe file label", async () => {
    answer({ data: [{ ...record, uploadedBy: "someone", previewUrl: "https://evil.test" }] });
    const [listed] = await caseFilesApi.listSupportingDocuments(caseId);
    expect(listed).toEqual(record);
    answer({ data: [{ ...record, originalFilename: "../../a.html" }] });
    await expect(caseFilesApi.listSupportingDocuments(caseId)).rejects.toThrow();
  });
  it("needs the server's own status for a removal", async () => {
    answer({}, 200);
    await expect(caseFilesApi.removeSupportingDocument(caseId, id)).rejects.toThrow();
    answer("", 204);
    await expect(caseFilesApi.removeSupportingDocument(caseId, id)).resolves.toBeUndefined();
  });
});
