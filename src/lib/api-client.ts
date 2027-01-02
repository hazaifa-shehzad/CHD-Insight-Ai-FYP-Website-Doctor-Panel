import axios, {type InternalAxiosRequestConfig} from "axios";
import { AUTH_ENDPOINTS } from "@/auth/constants/auth.constants";
import { resolveApiBaseUrl } from "./api-base-url";
import { ApiError, transportError } from "./api-error";

const publicPosts = new Set<string>([
  AUTH_ENDPOINTS.login,
  AUTH_ENDPOINTS.forgotPassword,
  AUTH_ENDPOINTS.resetPassword,
]);

function readDoctorCsrf() {
  const token =
    typeof document !== "undefined" &&
    document.cookie.match(
      /(?:^|;\s*)chd_doctor_csrf=([A-Za-z0-9_-]{1,4096})(?:;|$)/,
    )?.[1];
  return token;
}

export function hasDoctorCsrf() {
  return Boolean(readDoctorCsrf());
}

function doctorCsrf():string {
  const token=readDoctorCsrf();
  if (!token) {
    throw new ApiError(
      "csrf",
      "Your session could not be verified. Please sign in again.",
    );
  }
  return token;
}

export const apiClient = axios.create({
  withCredentials: true,
  withXSRFToken: false,
  maxRedirects: 0,
});

apiClient.interceptors.request.use((config) => {
  const base = resolveApiBaseUrl();
  const path = config.url?.split("?")[0] ?? "";
  // Host-only cookies must be shared with this page. Never resolve against Next.
  if (
    !base ||
    config.baseURL !== undefined ||
    (typeof window !== "undefined" &&
      (window.location.hostname !== base.hostname ||
        window.location.protocol !== base.protocol ||
        window.location.origin === base.origin)) ||
    !/^\/[a-z]/.test(path) ||
    /[\\#\s]|%2f|%5c/i.test(path) ||
    /^\/(?:api|admin)(?:\/|$)/.test(path) ||
    new URL(base.href + path).pathname !== base.pathname + path
  ) {
    throw new ApiError(
      "configuration",
      "The Doctor Portal API address is invalid or missing.",
    );
  }

  config.baseURL = base.href;
  config.headers.delete("X-Request-ID");
  config.headers.delete("X-CSRF-Token");
  const method = config.method ?? "get";
  if (
    !["get", "head", "options"].includes(method) &&
    !(method === "post" && publicPosts.has(path))
  ) {
    config.headers.set("X-CSRF-Token", doctorCsrf());
  }

  const longRequest =
    config.data instanceof FormData ||
    config.responseType === "blob" ||
    (method === "post" && /^\/(analyses|reports)(\/|$)/.test(path));
  config.timeout ||= longRequest ? 300_000 : 60_000;
  return config;
});

// The Doctor gate attaches this callback only to its own protected requests.
// Keep raw Axios failures inside the transport boundary.
export type SessionRequest = InternalAxiosRequestConfig & {
  onUnauthorized?: (replayed:boolean)=>Promise<boolean>;
  replayed?: boolean;
};

apiClient.interceptors.response.use(undefined, async (error: unknown) => {
  const safe=transportError(error);
  const request:SessionRequest|undefined=axios.isAxiosError(error) ? error.config : undefined;
  if (safe instanceof ApiError && safe.status===401 && request?.onUnauthorized && !request.signal?.aborted) {
    const restored=await request.onUnauthorized(Boolean(request.replayed));
    if(request.signal?.aborted) throw new axios.CanceledError("Request canceled.");
    if(restored && !request.replayed && request.method==="get") {
      const {url,params,signal,responseType,timeout}=request;
      const retry={url,params,signal,responseType,timeout,method:"get",replayed:true};
      return apiClient.request(retry);
    }
    // The server checks the session before it runs a write, so a 401 means nothing was saved.
    if(restored && request.method!=="get")
      throw new ApiError("http","Your session was renewed. Nothing was saved, so please try that again.",401);
  }
  throw safe;
});
