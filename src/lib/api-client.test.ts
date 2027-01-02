import axios, {
  AxiosError,
  AxiosHeaders,
  type InternalAxiosRequestConfig,
} from "axios";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { authApi } from "@/auth/api/auth.api";
import { getAuthErrorMessage } from "@/auth/utils/get-auth-error-message";
import { reportsApi } from "@/features/reports/api/reports.api";
import { resultsApi } from "@/features/results/api/results.api";
import { apiClient } from "./api-client";
import { ApiError } from "./api-error";

const base = "https://api.test/api/v1";
const server = setupServer();
const capture = vi.fn(async (config: InternalAxiosRequestConfig) => ({
  config,
  data: {},
  status: 200,
  statusText: "OK",
  headers: new AxiosHeaders(),
}));
const originalAdapter = apiClient.defaults.adapter;

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", base);
  vi.stubGlobal("document", {
    cookie: "chd_admin_csrf=other; chd_doctor_csrf=first",
  });
});
afterEach(() => {
  apiClient.defaults.adapter = originalAdapter;
  capture.mockClear();
  server.resetHandlers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
afterAll(() => server.close());

describe("Doctor API destination", () => {
  it("normalizes trailing slashes and keeps pagination, filters and credentials", async () => {
    const local = "http://127.0.0.1:8000/api/v1";
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", local + "//");
    vi.stubGlobal("window", { location: new URL("http://127.0.0.1:3000") });
    const { config } = await apiClient.get("/cases", {
      params: { page: 2, pageSize: 10, status: "draft" },
      adapter: capture,
      headers: { "X-CSRF-Token": "discard", "X-Request-ID": "discard" },
    });
    expect(apiClient.getUri(config)).toBe(
      local + "/cases?page=2&pageSize=10&status=draft",
    );
    expect(config.withCredentials).toBe(true);
    expect(config.headers.has("X-CSRF-Token")).toBe(false);
    expect(config.headers.has("X-Request-ID")).toBe(false);
    expect(config.maxRedirects).toBe(0);
  });

  it.each([
    undefined,
    "",
    "/api/v1",
    "https://api.test/API/V1",
    "http://127.0.0.1:8000",
    "http://other.test/api/v1",
    "https://user@other.test/api/v1",
    "ftp://host/api/v1",
    base + "?a=b",
    base + "#id",
    base + "/api/v1",
    "http://127.0.0.1:99999/api/v1",
  ])("fails closed for configuration %s", async (value) => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", value);
    await expect(
      apiClient.get("/cases", { adapter: capture }),
    ).rejects.toMatchObject({ kind: "configuration" });
    expect(capture).not.toHaveBeenCalled();
  });

  it.each([
    "http://localhost:8000/api/v1",
    "http://127.0.0.1:3000/api/v1",
    "https://other.test/api/v1",
  ])("rejects a mismatched browser destination %s", async (value) => {
    vi.stubGlobal("window", { location: new URL("http://127.0.0.1:3000") });
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", value);
    await expect(
      apiClient.post("/cases", {}, { adapter: capture }),
    ).rejects.toMatchObject({ kind: "configuration" });
    expect(capture).not.toHaveBeenCalled();
  });

  it.each([
    "https://other.test/cases",
    "//other.test/cases",
    "/\\other.test",
    "/api/v1/cases",
    "/cases/%2e%2e/admin",
    "/admin/auth/refresh",
    "/cases/../auth/login",
  ])("blocks untrusted paths before dispatch %s", async (url) => {
    await expect(
      apiClient.post(url, {}, { adapter: capture }),
    ).rejects.toMatchObject({ kind: "configuration" });
    expect(capture).not.toHaveBeenCalled();
  });

  it("rejects per-request base overrides before reading cookies", async () => {
    const read = vi.fn();
    vi.stubGlobal("document", {
      get cookie() {
        return read();
      },
    });
    await expect(
      apiClient.post(
        "/cases",
        {},
        { adapter: capture, baseURL: "https://other.test" },
      ),
    ).rejects.toMatchObject({ kind: "configuration" });
    expect(read).not.toHaveBeenCalled();
    expect(capture).not.toHaveBeenCalled();
  });
});

describe("session-bound CSRF", () => {
  it("does not reuse browser CSRF state during server execution", async () => {
    await apiClient.post("/cases", {}, { adapter: capture });
    vi.unstubAllGlobals();
    await expect(
      apiClient.post("/cases", {}, { adapter: capture }),
    ).rejects.toMatchObject({ kind: "csrf" });
    expect(capture).toHaveBeenCalledTimes(1);
  });

  it.each(["/auth/login", "/auth/forgot-password", "/auth/reset-password"])(
    "omits CSRF for %s",
    async (url) => {
      const { config } = await apiClient.post(url, {}, { adapter: capture });
      expect(config.headers.has("X-CSRF-Token")).toBe(false);
      expect(config.headers.getContentType()).toBe("application/json");
    },
  );

  it.each(["post", "put", "patch", "delete"])(
    "uses the current Doctor cookie for %s",
    async (method) => {
      const send = () =>
        apiClient.request({ method, url: "/cases", adapter: capture });
      expect((await send()).config.headers.get("X-CSRF-Token")).toBe("first");
      document.cookie = "chd_doctor_csrf=second; chd_admin_csrf=other";
      expect((await send()).config.headers.get("X-CSRF-Token")).toBe("second");
    },
  );

  it.each(["/auth/refresh", "/auth/logout"])(
    "requires CSRF for %s",
    async (path) => {
      const { config } = await apiClient.post(path, undefined, {
        adapter: capture,
      });
      expect(config.headers.get("X-CSRF-Token")).toBe("first");
    },
  );

  it.each([
    "chd_admin_csrf=other",
    "chd_doctor_csrf=",
    "unrelated_chd_doctor_csrf=x",
  ])("stops a missing Doctor cookie (%s)", async (cookie) => {
    document.cookie = cookie;
    apiClient.defaults.adapter = capture;
    await expect(authApi.refreshSession()).rejects.toMatchObject({
      kind: "csrf",
    });
    await expect(authApi.logout()).rejects.toMatchObject({ kind: "csrf" });
    expect(capture).not.toHaveBeenCalled();
  });
});

describe("transport failures", () => {
  it.each([400, 401, 403, 404, 409, 413, 415, 422, 429, 500, 503])(
    "rejects HTTP %i without disclosing server data or retrying",
    async (status) => {
      const respond = vi.fn(() =>
        HttpResponse.json(
          { detail: "private detail", message: "private text" },
          { status },
        ),
      );
      server.use(http.post(base + "/cases", respond));
      const error = await apiClient
        .post("/cases", { name: "private input" })
        .catch((e) => e);
      expect(error).toBeInstanceOf(ApiError);
      expect(error).toMatchObject({ kind: "http", status });
      expect(error.message).not.toContain("private");
      expect(JSON.stringify(error)).not.toMatch(/private|config|cookie|csrf/i);
      expect(respond).toHaveBeenCalledTimes(1);
    },
  );

  it("passes known safe file guidance and counts validation issues without echoing them", async () => {
    const detail =
      "Image contains embedded metadata. Provide a de-identified export.";
    server.use(
      http.get(base + "/cases", () =>
        HttpResponse.json({ detail }, { status: 422 }),
      ),
    );
    await expect(apiClient.get("/cases")).rejects.toMatchObject({
      message: detail,
    });
    server.use(
      http.get(base + "/cases", () =>
        HttpResponse.json(
          {
            detail: [
              {
                loc: ["body", "private"],
                msg: "private",
                input: "private",
                type: "missing",
              },
            ],
          },
          { status: 422 },
        ),
      ),
    );
    await expect(apiClient.get("/cases")).rejects.toMatchObject({
      message: "Check the form. One entry is invalid.",
    });
  });

  it("retains server correlation and delay metadata and auth-specific messages", async () => {
    const requestId = "12345678-1234-4123-8123-123456789abc";
    server.use(
      http.get(base + "/auth/me", () =>
        HttpResponse.json(
          { detail: "Too many requests" },
          {
            status: 429,
            headers: { "X-Request-ID": requestId, "Retry-After": "30" },
          },
        ),
      ),
    );
    const error = await authApi.getCurrentUser().catch((e) => e);
    expect(error).toMatchObject({ requestId, retryAfterSeconds: 30 });
    expect(getAuthErrorMessage(error)).toContain("30 seconds");
    expect(getAuthErrorMessage(new ApiError("http", "", 401))).toContain(
      "incorrect",
    );
    expect(getAuthErrorMessage(new Error("private"))).not.toContain("private");
  });

  it("never supplies a prediction on network failure", async () => {
    const analysisId = "20000000-0000-4000-8000-000000000001";
    server.use(
      http.get(`${base}/analyses/${analysisId}/result`, () => HttpResponse.error()),
    );
    await expect(resultsApi.getResult(analysisId)).rejects.toMatchObject({
      kind: "network",
    });
  });

  it.each(["ETIMEDOUT", "ECONNABORTED"])(
    "distinguishes %s from cancellation",
    async (code) => {
      await expect(
        apiClient.get("/cases", {
          adapter: async () => {
            throw new AxiosError("private", code);
          },
        }),
      ).rejects.toMatchObject({ kind: "timeout" });
    },
  );

  it("keeps AbortSignal cancellation recognizable without retaining config", async () => {
    const controller = new AbortController();
    controller.abort();
    apiClient.defaults.adapter = capture;
    const error = await authApi
      .getCurrentUser(controller.signal)
      .catch((e) => e);
    expect(axios.isCancel(error)).toBe(true);
    expect(error.config).toBeUndefined();
    expect(capture).not.toHaveBeenCalled();
  });
});

describe("file transport", () => {
  it("sends multipart with an automatically generated boundary and progress callback", async () => {
    const data = new FormData();
    data.append("file", new File(["abc"], "test.txt"));
    const onUploadProgress = vi.fn();
    server.use(
      http.post(base + "/cases/c/documents", async ({ request }) =>
        HttpResponse.json({
          type: request.headers.get("Content-Type"),
          size: ((await request.formData()).get("file") as File).size,
        }),
      ),
    );
    const response = await apiClient.post("/cases/c/documents", data, {
      onUploadProgress,
    });
    expect(response.data.type).toMatch(/^multipart\/form-data; boundary=/);
    expect(response.data.size).toBe(3);
    expect(response.config.timeout).toBeGreaterThan(60000);
    expect(onUploadProgress).toHaveBeenCalled();
  });

  it("requests a credentialed PDF blob and rejects an invalid download", async () => {
    const id = "00000000-0000-4000-8000-000000000001";
    const blob = new Blob(["%PDF-1.4 test %%EOF"], { type: "application/pdf" });
    apiClient.defaults.adapter = async (config) => ({
      ...(await capture(config)),
      data: blob,
    });
    expect((await reportsApi.download(id)).blob).toBe(blob);
    expect(capture.mock.calls[0][0]).toMatchObject({
      responseType: "blob",
      withCredentials: true,
      url: `/reports/${id}/download`,
    });
    apiClient.defaults.adapter = async (config) => ({
      ...(await capture(config)),
      data: new Blob(["test"], { type: "text/html" }),
    });
    await expect(reportsApi.download(id)).rejects.toThrow("verified");
  });
});
