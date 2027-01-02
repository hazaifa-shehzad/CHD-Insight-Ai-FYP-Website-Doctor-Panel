# F2 API connectivity audit

31 December 2026 · CHD Insight AI Doctor Portal

## Decision

**F2 implementation complete. F3 can begin.** The live Doctor gate used FastAPI with credentials and correctly handled an anonymous 401. Restart the existing FastAPI process once to load the response-header change before validating rate-limit handling. Authenticated workflows and medical integration remain unverified.

The frontend started clean. The backend repository already reported its application, tests and other project files as untracked. No file was staged, committed or pushed. For the two existing backend files, removing just the intended edits in memory reproduced both original SHA-256 hashes. The backend Git status listing remained unchanged.

## What changed and why

| Original issue | Correction |
| --- | --- |
| Per-feature Axios configuration or direct calls, inconsistent timeouts, and a relative fallback that could hit Next.js | One Doctor client and a validated absolute FastAPI root. Missing or invalid configuration stops the request. |
| No session-bound CSRF header on writes | Re-read the Doctor CSRF cookie on each protected call, including refresh and logout. Reject missing values before dispatch. |
| Auth expected arbitrary message/error fields. Axios failures could carry request bodies, headers and config. | Convert transport failures to safe errors. Keep HTTP status, validated correlation metadata, cancellation and auth-specific wording. |
| Browser code could not read the backend rate-limit delay | Expose the existing response header via CORS. The running instance still needs to load this change. |

## File inventory and migration coverage

All paths are relative to the frontend root unless marked backend. **24 frontend files modified**, including these 16 adapters. Their endpoint paths, methods, payload construction, filters, progress handlers, existing signals, response types and validation responsibilities remain in the feature modules.

| Modified adapter | Coverage |
| --- | --- |
| `src/features/auth/api/auth.api.ts` | Login, current user, recovery, refresh and logout |
| `src/features/doctor/profile/api/profile.api.ts` | Profile, password and session revocation |
| `src/features/doctor/cases/api/cases.api.ts` | List, case records, revisions and workflow actions |
| `src/features/doctor/clinical-data/api/clinical-data.api.ts` | Clinical reads and writes |
| `src/features/doctor/clinical-data/api/clinical-schema.api.ts` | Existing schema and history options methods |
| `src/features/doctor/ultrasound-images/api/ultrasound-images.api.ts` | Images, multipart uploads, replacement, confirmation and removal |
| `src/features/doctor/ultrasound-images/api/upload-requirements.api.ts` | Existing requirements method |
| `src/features/doctor/case-files/api/case-files.api.ts` | Supporting documents, uploads and downloads |
| `src/features/doctor/analyses/api/analyses.api.ts` | Readiness, analysis, status and explicit retry |
| `src/features/doctor/results/api/results.api.ts` | Prediction results |
| `src/features/doctor/explainability/api/explainability.api.ts` | Existing unavailable-only contract |
| `src/features/doctor/reports/api/reports.api.ts` | Listing, generation, regeneration and PDF downloads |
| `src/features/doctor/feedback/api/feedback.api.ts` | Feedback context and submission |
| `src/features/doctor/history/api/history.api.ts` | Existing serialized history query |
| `src/features/doctor/dashboard/api/dashboard.api.ts` | Range filter and cancellation |
| `src/features/notifications/api/notifications.api.ts` | Listing, unread count and read actions |

The other eight modified frontend files are listed below.

- `.gitignore` allows the example while keeping local configuration ignored.
- `next.config.ts` adds a browser connection policy for redirect protection.
- `src/features/auth/constants/auth.constants.ts` removes the duplicate API root.
- `src/features/auth/components/doctor-access-gate.tsx` checks the typed 401. Rendering order is unchanged.
- `src/features/auth/components/doctor-access-gate.test.tsx` exercises the new error type.
- `src/features/auth/utils/get-auth-error-message.ts` uses safe auth messages and rate-limit delay information.
- `src/features/doctor/dashboard/constants/dashboard.constants.ts` holds just the endpoint path.
- `src/features/doctor/server-answers.test.ts` uses an isolated HTTPS test host and a synthetic readable cookie so protected writes reach the existing test handlers.

**Seven frontend files created** including the ignored local file.

- `.env.local`
- `.env.example`
- `src/lib/api-base-url.ts`
- `src/lib/api-client.ts`
- `src/lib/api-error.ts`
- `src/lib/api-client.test.ts`
- `F2_API_CONNECTIVITY_AUDIT.md`

**Two existing backend files modified** in `CHD-Insight-AI-Backend` are detailed under CORS. No backend files were created. No files were removed in either project. No dependency changes.

## Configuration and transport

Both new frontend environment files define only the public setting `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api/v1`. Git ignores the local file and admits the example. The private backend environment was neither opened nor modified. Use `http://127.0.0.1:3000` for this portal. Host-only cookies cannot bridge a switch to localhost.

- `src/lib/api-base-url.ts:2–22` reads the static public variable Next.js can inline. It requires a full HTTP(S) v1 URL, strips trailing slashes and restricts plain HTTP to loopback. It rejects userinfo, other prefixes, query strings and fragments. Rebuild production bundles when changing the public value.
- `src/lib/api-client.ts:27–76` owns the Axios instance. The browser requires the configured backend to share its protocol and hostname on a separate origin, matching this direct, different-port deployment. Paths must be relative to the API root. Absolute destinations, base overrides, duplicate API prefixes, traversal and Admin routes are rejected before CSRF lookup.
- Axios manages JSON and multipart boundaries. Ordinary requests have a 60-second timeout. Multipart, blob downloads and analysis/report POSTs get five minutes by default. These are transport choices, not backend execution deadlines. Check server state after an uncertain write. The client does not retry or refresh. React Query retains its existing read policies and zero default mutation retries (`app/providers.tsx:12–17`).
- Node redirects are disabled. Browser XHR follows redirects internally, so `next.config.ts:5–20` limits document connections to self, blob URLs and the configured API origin across entry routes. This applies to public pages as well because navigation can keep the original document. Reassess this policy before adding an external connection. No remote delivery service was enabled.
- No server-side session cache, manual Cookie header, bearer credentials, browser persistence or client-generated request ID was added. Browser authentication relies on `withCredentials: true`. The singleton stores no per-user data. Successful responses retain their headers for adapter use. Error metadata is retained without holding the original request.

## Cookies and CSRF

`app/core/security.py:108–143` sets HttpOnly access and refresh cookies scoped to the API and a readable Doctor CSRF cookie at the site root. The client reads only `chd_doctor_csrf` immediately before a protected write and sends `X-CSRF-Token`. It ignores Admin cookies and clears caller-provided CSRF and request-ID headers. A missing or invalid Doctor cookie produces a local CSRF error. No request is sent.

Login, forgot-password and reset-password POSTs omit CSRF. Backend trusted-Origin validation still applies (`app/api/v1/routes/auth.py:20–60`). Protected writes require trusted Origin and session verification (`app/api/dependencies.py:100–120`). Refresh and logout also validate a live refresh session's CSRF in `app/services/session_service.py:61–73`. Current rotation returns the existing CSRF value alongside a new refresh credential at lines 80–91. Reading the cookie anew also handles a changed value. No automatic refresh was introduced.

## Backend correction and CORS

The running service returned `Access-Control-Expose-Headers: X-Request-ID` alone. `app/core/exceptions.py:55–60` supplies a numeric `Retry-After` on 429. Browser code needs explicit cross-origin exposure to read that delay.

1. Backend `app/main.py:65` adds only `Retry-After` to exposed response headers alongside `X-Request-ID`. Allowed origins, request headers, methods, credentials, cookies and auth checks are unchanged.
2. Backend `tests/integration/test_health_api.py:143–159` sends an allowed Origin to the existing synthetic 429 route and asserts the delay plus both exposed header names. This uses an offline application fixture. No live login attempts were made.

`app/core/middleware.py:13–27` generates request IDs. The separate unexpected-500 path at `app/core/exception_handlers.py:37–43` already exposes the ID and does not emit a retry delay. `app/main.py:61–76` enables credential sharing and write methods only when application services are enabled. Live OpenAPI and anonymous 401s confirm those routes are active here. Settings default to local origins and health-only service activation. `app/core/config.py:30–45, 156–160` defines development/test environments and enforces HTTPS and secure cookies outside loopback. There is no verified production deployment profile. A frontend production build does not establish deployment security.

## Error handling

`src/lib/api-error.ts:27–93` distinguishes configuration, CSRF, HTTP, network and timeout failures. A fresh Axios cancellation preserves `axios.isCancel` without the original config. The UI still receives an Error. Typed HTTP failures retain status, a UUID-shaped server request ID and numeric retry seconds when present. Responses for 400, 401, 403, 404, 409, 413, 415, 422, 429, 500 and 503 have safe messages. Only known backend file guidance is passed through verbatim. Structured validation details produce an issue count. Arbitrary messages, input, field paths, stack traces and raw responses are excluded from user-facing errors. Binary error responses retain HTTP status even when their bodies are unreadable as JSON.

The gate and auth message utility were the two Axios-specific runtime consumers. The former checks `ApiError.status`, and the latter preserves login and recovery wording and can display the rate-limit wait. Domain checks such as `src/lib/api-response.ts`, Zod parsing, permissions and PDF validation still run after transport success.

## Verification results

| Check | Result |
| --- | --- |
| Frontend baseline | 180 tests in eight files passed before edits |
| Focused transport tests | Initial focused run passed 54. Two further checks for case-sensitive API paths and server-side CSRF isolation passed in the final suite. |
| Final `npm.cmd test -- --reporter=dot` | 236 passed in nine files, including all 56 transport tests and the F1 regressions |
| `node_modules/.bin/tsc.cmd --noEmit --incremental false` | Passed. An intermediate run coincided with Next regenerating dev types and reported TS6053 for missing generated files. Clean reruns passed without source workarounds. |
| `npm.cmd run lint` | Zero errors, five existing React Compiler library warnings |
| `npm.cmd run build` | Passed with Next.js 16.2.10, including 23/23 static pages. Local Next CLI guide line 60 documents separate development and build outputs. No second server started. |
| Backend `python -m pytest -q tests/integration/test_health_api.py` | 34 passed. First run had 33 passes and one temporary-directory permission error. The permitted rerun completed with the project interpreter. |
| Diff and searches | Frontend `git diff --check` passed. Reviewed adapter diffs and backend edits. One runtime Axios instance, one runtime public API root lookup, no hardcoded backend host in app source, no duplicate Doctor credentials config. |

Tests use MSW and isolated Axios adapters for JSON, query construction, CSRF rotation and exemptions, invalid URLs, no external dispatch, network failures, status handling, validation privacy, cancellation, multipart boundaries/progress and blob behavior. F1 continues to test rejected writes, missing or malformed results, unavailable explanations, gated access, contact unavailability and absence of runtime mock/storage switches.

### Direct HTTP checks

All backend checks below targeted `http://127.0.0.1:8000` without account credentials. The trusted Origin was `http://127.0.0.1:3000`.

| Request | Observed |
| --- | --- |
| Frontend GET `/` | 200 |
| GET `/api/v1/health` and `/api/v1/health/database` | Both 200 |
| GET `/openapi.json` | 200 with Doctor auth, case and feature routes |
| GET `/api/v1/auth/me` and `/api/v1/cases` | Both 401, as expected without a session |
| OPTIONS `/api/v1/cases` for POST with Content-Type and X-CSRF-Token | 200. Exact Origin echoed, credentials allowed. Methods listed GET, POST, PUT, PATCH, DELETE and OPTIONS. Both headers allowed. X-Request-ID is absent from the request allowlist. |
| Same preflight from `https://untrusted.invalid` | 400 with no allowed Origin |
| Response headers before and after the edit | Backend generated a request ID. The running instance still lists only X-Request-ID for exposure. |

### Browser evidence

An isolated headless Chrome session using the installed Playwright tooling loaded `/doctor/cases` on port 3000. The actual client XHR went to `http://127.0.0.1:8000/api/v1/auth/me` with `withCredentials` true. JavaScript could read the ID and the 401. The sign-in notice appeared. The browser also made separate credentialed GET probes with JSON Content-Type to health (200) and cases (401). Both exposed the ID. No portal API request was observed going to port 3000. A repeat check gave the same outcome.

These checks used an empty browser context. They verify browser CORS and request routing only. They do not verify signed-in cookies, cross-tab behavior, rate-limited login, authenticated uploads or downloads, live clinical workflows, data mappings or model execution. No accounts or database records were created, no patient material was accessed, and no migrations, admin operations, real submissions or inference were run. The full backend suite, other browsers and a complete visual comparison were outside these checks.

## F1 preservation and remaining boundaries

No mock authentication, fallback classifications, fabricated statistics, simulated results, report creation or fake explanation data were added. No changes to layouts, styling, forms, navigation, Heart Atlas, adapters' clinical mappings, eligibility decisions, research consent, model inputs, preprocessing, weights or thresholds. The public contact call at `src/features/public-site/contact/api/contact.api.ts:12–28` is separate from the Doctor client and remains off. No approved delivery route appeared in OpenAPI.

The following findings come from source review and the F1 audit. They need phase-specific validation with approved test data. Paths beginning with `D/` mean `src/features/doctor/`. Paths beginning with `app/` in the backend column are relative to the backend root.

| Phase | Frontend evidence | Backend evidence and next work |
| --- | --- | --- |
| F4 | `D/cases/api/cases.api.ts:121–127`, `D/cases/utils/case-permissions.ts:59–87` | `app/services/case_service.py:103–111,149–153` rejects delete and allows revisions of completed, failed and archived cases. Align actions and revision copy. |
| F5 | `D/clinical-data/api/clinical-data.api.ts:43–51`, `D/clinical-data/utils/clinical-form.utils.ts:11–25,30–42` | `app/schemas/clinical_data.py:106` accepts a separate raw payload. Reconcile codes, history options, omission versus clearing and eligibility persistence. Preserve separate documentation and research approval. |
| F6 | `D/ultrasound-images/constants/upload.constants.ts:3–9`, `D/case-files/components/supporting-documents-screen.tsx:40–49,334–345`, `D/ultrasound-images/components/uploaded-images-grid.tsx:96`, `D/ultrasound-images/components/ultrasound-image-viewer.tsx:75` | `app/services/ultrasound_service.py:24,40–42`, `app/services/document_service.py:25`, `app/core/config.py:70–75`. Direct media elements still consume relative preview URLs and can hit Next. Resolve via trusted authenticated downloads in F6. Match JPEG/PNG and server limits. Frontend uses eight images and 10 MB for documents, backend defaults are 20 images and 20 MB. Live settings were not read. |
| F7 | `D/analyses/schemas/analysis.schema.ts:27–30,57–87`, `D/analyses/components/case-review-screen.tsx:11,64–72` | `app/services/analysis_service.py:31–37`, `app/services/readiness_service.py:175–184,238–264`. Check offset dates and readiness IDs. An approved research source record remains mandatory. No Doctor approval endpoint was observed. |
| F8 | `D/results/api/results.api.ts:11–23,48` | `app/schemas/prediction_result.py:33–52`, `app/services/analysis_service.py:137–152`. Align timestamps, score, threshold, clinical use and disclaimer. Never substitute a score for confidence. |
| F9–F10 | `D/reports/types/report.types.ts:58`, `D/dashboard/types/dashboard.types.ts:46`, `D/profile/schemas/change-password.schema.ts:6` | `app/schemas/report.py:63–69`, `app/schemas/dashboard.py:41`, `app/schemas/profile.py:61`. Align prediction summaries and minimum password length (10 versus 12). Verify history, feedback, notifications and report reconciliation separately. |
| F11–F13 | `D/explainability/api/explainability.api.ts:9` | Keep Admin separate. Retain unavailable-only explanations until supported. Complete authenticated end-to-end verification in F13. |

## F3 handover

1. **Address cached clinical content first.** At `src/features/auth/components/doctor-access-gate.tsx:20–30,52–76`, the cached doctor branch renders children before handling a failed recheck. An old doctor result can keep the workspace mounted after a 401 or a failed network recheck. The dialog alone does not unmount the content. Add regressions with a primed query, then a failed recheck. Hide protected content on loss of verification and define when sensitive caches are cleared. F2 changed only error recognition.
2. Validate the Doctor session shape at `src/features/auth/api/auth.api.ts:15–28,74–89`. The role schema still accepts other roles while `app/schemas/auth.py:32–45` specifies doctor. Confirm session expiry and the 204 logout contract. The default access lifetime is 15 minutes (`app/core/config.py:53`), configurable by the deployment.
3. `src/features/auth/hooks/use-current-user.ts:20–25` rechecks on focus with retries off. `src/features/auth/hooks/use-refresh-session.ts:9–18` defines a mutation with no current caller. Coordinate one in-flight refresh per portal, including other tabs and logout. Recheck the current user before rotating. Never send credentials through tab messages.
4. Follow backend `docs/frontend_integration.md:88–98` and `app/services/session_service.py:61–91`. Handle eligible 401s once, avoid recursion, wait and recheck the account on refresh 409, and honor `ApiError.retryAfterSeconds` on 429. Avoid replaying uncertain writes. Keep 403 and CSRF failures distinct from expiry.
5. Verify cache isolation across account changes and sign-out. Preserve `src/features/auth/hooks/use-logout.ts:18–29` clearing the query cache only after confirmed logout and reporting failed sign-out. Test expired access, revoked sessions, lost CSRF cookies, competing tabs and unsuccessful rechecks with isolated accounts.

## Manual action and readiness

**Backend restart required for browser rate-limit metadata.** In the original backend terminal stop the existing Uvicorn process with Ctrl+C. From the backend root relaunch a single instance with the existing environment and startup options. The documented non-reload equivalent is `.\.venv\Scripts\python.exe -m uvicorn app.main:create_app --factory --host 127.0.0.1 --port 8000`. With the trusted Origin, check a health response for both exposed names. Use the offline 429 regression instead of deliberately triggering real rate limits.

**No frontend restart is currently needed.** The existing development process picked up the new configuration, as confirmed in Chrome. Reload any old browser tabs. If an older development process still serves stale settings, stop that instance before running `npm.cmd run dev -- --hostname 127.0.0.1 --port 3000` from the frontend root.

- [x] Shared Doctor client, fail-closed configuration, current CSRF, status handling and cancellation
- [x] Credentialed browser request and anonymous gate verified
- [x] Trusted and rejected preflights verified by direct HTTP
- [x] F1 regressions, frontend suite, type check, lint, build and offline backend checks passed
- [x] F3 may begin. No automatic refresh or later integration implemented.
- [ ] Restart FastAPI and confirm live Retry-After exposure
- [ ] Complete F3 session and cached-content work before relying on protected screens
- [ ] Validate signed-in workflows in the subsequent integration phases
