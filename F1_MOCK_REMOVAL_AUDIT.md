# CHD Insight AI — Phase F1 Audit Report

Date: 2026-12-31. Branch: `frontend-redesign`. Nothing was staged, committed or pushed.

Path shorthand used below: `D/` means `src/features/doctor/`, and `P/` means `src/features/public-site/`. Line numbers in section 2 refer to the files as they were before F1.

## 1. Executive Summary

- **Completion status:** F1 is complete. No runtime mock data, demo sign-in, simulated analysis or fabricated result remains in `src/` or `app/`.
- **Scope:** public website, authentication, doctor workspace, all API adapters, browser storage, environment switches and tests.
- **Result:** every doctor feature now talks to the real API or shows an error, empty or unavailable state. The doctor workspace opens only when `GET /auth/me` returns a doctor account.
- **Safe to start F2:** yes.
- **Expected side effect:** without a running, configured backend, the doctor workspace cannot be opened at all. The old demo password no longer works. This is the required safe failure.
- **Not tested:** no request was sent to the real backend. Several contracts do not match yet (section 9). They fail safely, but valid requests and results will be rejected until F2–F10 fix them.

## 2. Issues Identified

| ID | Severity | File | Lines | Original problem | Impact | Correction | Status |
|---|---|---|---|---|---|---|---|
| F1-01 | Critical | `D/results/api/results.api.ts` | 56–81 | A missing base URL or network error produced a completed result, defaulting to `"CHD"` | False positive shown for a real case | Only a complete server result is accepted; no default | Fixed |
| F1-02 | Critical | `app/api/v1/auth/login/route.ts` | 57–72 | Local route accepted any email with one shared password and returned a fake session | Anyone could sign in | Route deleted | Fixed |
| F1-03 | Critical | `app/(doctor)/doctor/layout.tsx` | whole file | Doctor pages opened without sign-in | Clinical screens unguarded | `DoctorAccessGate` fails closed | Fixed |
| F1-04 | Critical | `D/analyses/api/analyses.api.ts` | 102, 153, 194, 292, 365 | Readiness, progress and completion were simulated by a timer | Analyses finished with no model run | Server data only; the mock readiness check before start is gone | Fixed |
| F1-05 | Critical | `D/explainability/api/explainability.api.ts` | 18, 145 | Invented heatmap, attention scores, SHAP-style values and 0.87 probability | Fabricated clinical reasoning | Honest unavailable state | Fixed |
| F1-06 | Critical | `D/reports/api/reports.api.ts` | 37–86 | Reports and PDFs were built in the browser from fabricated results | Official-looking false reports | Server reports only; client PDF code deleted | Fixed |
| F1-07 | High | `D/ultrasound-images/api/ultrasound-images.api.ts` | 61, 80, 153–314 | Failed uploads were stored locally and marked clinician-confirmed | Images looked uploaded and verified | Server confirmation required; statuses unchanged | Fixed |
| F1-08 | High | `D/clinical-data/api/clinical-data.api.ts` | 26, 44, 121, 154 | Clinical records kept in `localStorage`; failed saves reported success | Privacy and data loss | Storage and fallback removed | Fixed |
| F1-09 | High | `D/case-files/api/case-files.api.ts` | 57, 80 | Failed document uploads were stored in the browser as saved | False success | Server confirmation required; status `FAILED` is an error | Fixed |
| F1-10 | High | `D/cases/api/cases.api.ts` | 25, 62, 474, 490 | 12 sample cases, `localStorage` store, client-made references | Fake patients | Server only | Fixed |
| F1-11 | High | `D/dashboard/api/dashboard.api.ts`, `D/dashboard/utils/dashboard.utils.ts` | 78–81; 193–194 | Mock by default; service always "operational" at 184 ms | Fake statistics and health | `GET /doctor/dashboard` only, using the configured base URL | Fixed |
| F1-12 | High | `D/profile/api/profile.api.ts`, `D/feedback/api/feedback.api.ts`, `src/features/notifications/api/notifications.api.ts`, `D/history/api/history.api.ts` | 6–9; 8–22; 6–37; 18, 158 | Mock by default; feedback assumed a CHD prediction; history rebuilt each row in the browser | Fake doctor, alerts and history; hidden failures | Server only, with response checks | Fixed |
| F1-13 | High | `src/features/auth/components/login-form.tsx` | 9, 34–35, 50–61 | Credentials filled in and shown on screen | Credential exposure | Fields start empty; box and form target removed | Fixed |
| F1-14 | Medium | `src/features/auth/hooks/use-logout.ts` | 23 | Failed sign-out still sent the user to the login page | Session could stay open unnoticed | Error shown; cached case data cleared on success | Fixed |
| F1-15 | Medium | `P/contact/api/contact.api.ts` | 11, 26–29 | Fake delay, reference number and "complete" result | User believed something happened | Sending is disabled with a clear notice | Fixed |
| F1-16 | Medium | `D/reports/components/generate-report-button.tsx` | 29–30 | Progress percentage came from a timer | Invented progress | Progress bar without a percentage | Fixed |
| F1-17 | Medium | `app/(doctor)/doctor/cases/[caseId]/explainability/page.tsx` | 16 | Case ID was sent as the analysis ID; only mocks accepted it | Would always fail on the real API | Uses the newest completed analysis | Fixed |
| F1-18 | Medium | `D/cases/utils/case-reference.utils.ts` | 1 | Created cases had to match the mock pattern `CHD-YYYY-NNNN`; the backend uses `CHD-` plus 32 hex characters | A saved case would be reported as failed | Pattern deleted; a non-empty reference is required | Fixed |
| F1-19 | Medium | `P/home/constants/home.constants.ts`, `P/home/content.ts`, home demo scenes, `P/disclaimer/content.ts` | 35, 149 and others | Public text said explanations are available now | Misleading claim | Reworded as planned | Fixed |
| F1-20 | Low | `D/ultrasound-images/components/ultrasound-images-screen.tsx` | 252 | A failed image confirmation showed no message | Silent failure | Error message; readiness is refreshed after success | Fixed |
| F1-21 | Low | `D/dashboard/utils/dashboard.utils.ts` | 44–47 | A response without `confidence` would display `NaN%` | Wrong number on screen | Shows "Not given" | Fixed |
| F1-22 | Low | `src/features/auth/hooks/use-login.ts` | 19 | `redirectTo` accepted `/\host` | Open redirect risk | Rejected | Fixed |

## 3. Files Modified

55 files. The verification for all of them is the type check, lint, build and 180 tests in section 12. "Adapter tests" means the file is also exercised by `D/server-answers.test.ts`.

| File | Purpose | Previous behaviour | Updated behaviour | Extra verification |
|---|---|---|---|---|
| `D/cases/api/cases.api.ts` | Case requests | Mock cases | Server only, cookies sent, checked responses | Adapter tests |
| `D/clinical-data/api/clinical-data.api.ts` | Clinical records | Local store and fallback | Server only | Adapter tests |
| `D/clinical-data/api/clinical-schema.api.ts` | Schema and history options | Demo vocabulary | Server only (currently unused) | Build only |
| `D/ultrasound-images/api/ultrasound-images.api.ts` | Images | Local store, automatic confirmation | Server only; also reports replacement progress | Adapter tests |
| `D/ultrasound-images/api/upload-requirements.api.ts` | Upload rules | Returned a constant | Server only (currently unused) | Build only |
| `D/ultrasound-images/components/ultrasound-images-screen.tsx` | Upload screen | Silent confirm failure | Error message | Build only |
| `D/case-files/api/case-files.api.ts` | Documents | Local store | Server only | Adapter tests |
| `D/analyses/api/analyses.api.ts` | Analyses | Timer simulation | Server readiness, then server status change, then start | Adapter tests |
| `D/analyses/types/analysis.types.ts`, `D/analyses/schemas/analysis.schema.ts` | Contract | `demonstrationResult` field | Field removed | Type check |
| `D/results/api/results.api.ts`, `D/results/types/result.types.ts` | Results | Fabricated result | Strict; rejects demonstration results | Adapter tests |
| `D/results/components/case-result-screen.tsx` | Case result | Same message for error and no result | Separate messages; shared lookup | Browser |
| `D/results/components/result-screen.tsx` | Result page | Sample notice | Notice removed | Browser (error state) |
| `D/reports/api/reports.api.ts` | Reports | Built in the browser | Server only; PDF type and size checked | Adapter tests |
| `D/reports/types/report.types.ts`, `D/reports/utils/report.utils.ts` | Report types and helpers | Demo flag, mock filters | Removed; an empty date shows "Not generated yet" | Type check |
| `D/reports/components/report-header.tsx`, `report-preview.tsx` | Report view | Demo labels | Labels removed | Type check |
| `D/reports/components/generate-report-button.tsx`, `report-generation-progress.tsx` | Report creation | Timer percentage | No percentage | Type check |
| `D/explainability/api/explainability.api.ts`, `D/explainability/types/explainability.types.ts` | Explainability | Fabricated data | Accepts only `available: false` | Adapter tests |
| `D/explainability/components/explainability-screen.tsx` | Explainability page | Fake heatmap and charts | Unavailable state | Browser |
| `D/feedback/api/feedback.api.ts` | Feedback | Local store | Server only | Adapter tests |
| `D/profile/api/profile.api.ts` | Profile and sessions | Fake doctor | Server only | Adapter tests |
| `D/history/api/history.api.ts` | History | Mock and rebuilt rows | Server rows unchanged | Adapter tests |
| `src/features/notifications/api/notifications.api.ts` | Notifications | 12 samples | Server only | Adapter tests |
| `D/dashboard/api/dashboard.api.ts` | Dashboard | Built from mock cases | Server only | Adapter tests |
| `D/dashboard/constants/dashboard.constants.ts`, `D/dashboard/types/dashboard.types.ts`, `D/dashboard/utils/dashboard.utils.ts` | Dashboard support | Mock builder and delay | Removed; endpoint uses the base URL | Type check |
| `D/dashboard/components/ai-service-status.tsx` | Service status | Model version always expected | Shows "Not reported" when empty | Type check |
| `src/features/auth/api/auth.api.ts` | Sign-in requests | Any 200 reply accepted | Account and confirmations checked | Adapter tests |
| `src/features/auth/components/login-form.tsx` | Login form | Filled-in credentials | Empty fields, same design | Browser |
| `src/features/auth/constants/auth.constants.ts`, `src/features/auth/types/auth.types.ts` | Auth support | Demo credentials, `accessToken` | Removed; sign-out error text added | Type check |
| `src/features/auth/hooks/use-login.ts`, `use-logout.ts` | Sign-in and sign-out | See F1-14, F1-22 | Corrected | Type check |
| `app/(doctor)/doctor/layout.tsx` | Workspace layout | No guard | Access gate | Gate tests, browser |
| `app/(doctor)/doctor/cases/[caseId]/explainability/page.tsx`, `src/components/routing/doctor-screen-adapters.tsx` | Case explainability | Wrong ID | Newest completed analysis | Browser |
| `P/contact/api/contact.api.ts` | Contact request | Fake confirmation | Honest failure | Contact test |
| `P/contact/components/contact-form.tsx`, `contact-hero.tsx`, `contact-success-state.tsx` | Contact page | Demo wording, response time promise | Disabled button, notice, promise hidden | Browser |
| `P/contact/constants/contact.constants.ts`, `P/contact/types/contact.types.ts` | Contact support | Response window, `local` delivery | Removed | Type check |
| `P/home/content.ts`, `P/home/constants/home.constants.ts` | Home copy | Claimed explainability | Marked as planned | Browser |
| `P/home/components/workflow-demo/demo-scenes.tsx`, `demo-monitor.tsx`, `workflow-demo.tsx` | Public animation | Explanation shown as current | Labelled as planned | Browser (caption changed afterwards; not viewed again) |
| `P/disclaimer/content.ts` | Disclaimer | Implied current explanations | Says there are none yet | Build |
| `vitest.config.ts` | Test paths | Two aliases missing | Added `@/auth` and `@/features/contact` | Tests |

## 4. Files Removed

12 files. After removal, the type check and production build passed, so nothing imports them.

| File | Responsibility | Reason |
|---|---|---|
| `app/api/v1/auth/login/route.ts` | Demo sign-in route | Fake authentication |
| `src/lib/demo-storage.ts` | Browser storage for demo data | Mock persistence |
| `D/clinical-data/constants/sample-clinical-data.ts` | Sample clinical values | Fake patient data |
| `D/results/constants/sample-model.constants.ts` | Fake model version | Fake prediction data |
| `D/results/components/sample-result-notice.tsx` | "Sample result" notice | No sample results remain |
| `D/reports/utils/report-pdf.ts` | PDF creation in the browser | Reports come from the server |
| `D/cases/utils/case-reference.utils.ts` | Mock reference pattern | Conflicts with the backend |
| `src/features/clinical-data/config/clinical-feature-schema.ts` | Demo history vocabulary | Mock data; the type moved to the schema adapter |
| `public/demo/fetal-ultrasound.svg` | Fake ultrasound | Used only by fake explainability |
| `public/demo/fetal-ultrasound-heatmap.svg` | Fake heatmap | Used only by fake explainability |
| `D/history/api/demo-data.test.ts` | Tested that mocks agreed with each other | Replaced by `D/server-answers.test.ts` |
| `D/history/api/data-alignment.test.ts` | Tested rows rebuilt from mocks | Replaced by `D/server-answers.test.ts` |

## 5. Files Created

| File | Purpose |
|---|---|
| `src/lib/api-response.ts` | One small helper that turns an invalid reply into an error |
| `src/features/auth/components/doctor-access-gate.tsx` | Keeps the workspace closed until the server confirms a doctor |
| `D/analyses/hooks/use-latest-completed-analysis.ts` | Newest completed analysis of a case |
| `D/server-answers.test.ts` | Adapter and medical safety tests |
| `src/features/auth/components/doctor-access-gate.test.tsx` | Access tests |
| `P/contact/api/contact.api.test.ts` | Contact test |
| `src/runtime-mocks.test.ts` | Fails if mock switches, demo credentials or browser storage return |
| `F1_MOCK_REMOVAL_AUDIT.md` | This report |

## 6. Mock Removal Coverage

| Module | Status | Note |
|---|---|---|
| Public Website | Removed | Explainability claims corrected. Teaching animation is intentionally preserved |
| Authentication | Removed | Real integration pending in F3 |
| Sessions | Removed | Fake sessions and cookie gone |
| Dashboard | Removed | Pending backend integration (F10) |
| Patient cases | Removed | Pending backend integration (F4) |
| Clinical data | Removed | Pending backend integration (F5) |
| Ultrasound images | Removed | Pending backend integration (F6) |
| Supporting documents | Removed | Pending backend integration (F6) |
| AI analysis | Removed | Pending backend integration (F7) |
| Prediction results | Removed | Pending backend integration (F8) |
| Explainability | Removed | Not supported by the backend (F12) |
| Reports | Removed | Pending backend integration (F9) |
| Feedback | Removed | Pending backend integration (F9) |
| History | Removed | Pending backend integration (F9) |
| Notifications | Removed | Pending backend integration (F10) |
| Profile | Removed | Pending backend integration (F10) |
| Contact form | Removed | Blocked: the backend has no contact endpoint |
| Browser storage | Removed | No storage API is used at runtime. Old data needs the cleanup in section 10 |

## 7. Intentionally Preserved Functionality

- Real endpoints, adapters, hooks, forms, validation, case permissions and dropdown options.
- All pages, themes, animations, chart components and the 3D heart.
- The public workflow animation in `P/home/components/workflow-demo/`. It shows fixed example values, says it is not patient data, and is not connected to the portal.
- The drawings in `public/demo/views/`. They are teaching pictures, not patient scans.
- Prediction display components.
- Six explainability components that no page uses now, plus their parts: `clinical-feature-importance`, `explainability-header`, `explainability-method-card`, `explanation-summary`, `image-attention-summary` and `image-comparison-viewer`. They hold no data and are kept for F12.
- `NEXT_PUBLIC_CONTACT_API_ENABLED`. It is a feature switch, not a mock switch.

## 8. Remaining Mock Functionality

None at runtime. Test files contain small invented records. No application file imports them.

## 9. Frontend and Backend Compatibility Findings

### Verified by reading both sides

Backend paths are relative to `CHD-Insight-AI-Backend/`. None of these were run against a live server.

| Frontend file | Backend file | Endpoint | Current behaviour | Backend requirement | Required correction | Phase | Severity and impact |
|---|---|---|---|---|---|---|---|
| All adapters | `app/core/security.py` | All protected writes | No CSRF header is sent | `X-CSRF-Token` from the `chd_doctor_csrf` cookie | Add in one shared client | F2 | Critical: writes are refused |
| All adapters | Backend settings | All | Base URL falls back to `/api/v1` | API on port 8000, same host name as the frontend, allowed origin | Configure the base URL | F2 | Critical: requests return 404 |
| All adapters | Backend settings | All | Expects services to be on | `enable_application_services` is off by default | Backend owner must enable it | F2 | Critical: only health works |
| `src/features/auth/utils/get-auth-error-message.ts` | FastAPI errors | All | Reads `message` or `errors` | Errors use `detail` (text or list) | Read `detail` | F2 | Medium: general messages |
| `src/features/auth/hooks/use-refresh-session.ts` | `app/api/v1/routes/auth.py` | `POST /auth/refresh` | Never called | Access lasts 15 minutes | Refresh once, then sign in | F3 | High: frequent sign-in |
| `D/analyses/schemas/analysis.schema.ts`, `D/results/api/results.api.ts` | `app/services/analysis_service.py` | Analyses, readiness, result | `z.string().datetime()` rejects `+00:00` (confirmed by running it) | `isoformat()` can return an offset | Allow offsets | F7, F8 | Critical: valid answers are rejected; fails safely |
| `D/analyses/components/case-review-screen.tsx` | `app/schemas/analysis.py` | `GET /cases/{id}/analysis-readiness` | Expects item IDs such as `clinical-data`, and formatted values | Different item IDs; values are JSON text; 26 required fields | Map the response | F7 | High: wrong labels and links |
| `D/results/api/results.api.ts`, `prediction-result-card.tsx` | `app/schemas/prediction_result.py` | `GET /analyses/{id}/result` | Knows only optional `confidence` | `predictionScore`, `selectedThreshold`, `clinicalUse`, `disclaimer` | Add these fields. Never label the score as confidence | F8 | High: score, threshold and disclaimer not shown |
| `D/clinical-data/utils/clinical-form.utils.ts` | `app/schemas/clinical_data.py` | `PUT /cases/{id}/clinical-data` | `values` use form codes, `rawPayload` uses `YES`/`NO`; history uses `none_recorded` | Both must agree; `none` is the literal option; history limits 8, 8, 9 | Agree one mapping | F5 | Critical: saves can be rejected |
| `D/clinical-data/utils/clinical-form.utils.ts` | `app/schemas/clinical_data.py` | Same | Empty fields are left out | Left-out keys keep the old value; `null` clears it | Send `null` | F5 | High: a cleared value stays saved |
| `D/ultrasound-images/constants/upload.constants.ts` | `app/schemas/upload_requirements.py` | Upload rules | `image/*`, 8 images | PNG or JPEG, 20 images; files with EXIF are refused | Use the server's rules | F6 | Medium: late rejection |
| `D/case-files/components/supporting-documents-screen.tsx` | Document service | `POST /cases/{id}/documents` | 10 MB limit | 20 MB | Align | F6 | Low |
| Image and document previews | Image and document services | Download URLs | Uses `url` directly | Relative `/api/v1/...` path that needs cookies | Resolve against the API host | F6 | High: previews do not load |
| `D/cases/api/cases.api.ts` | `app/services/case_service.py` | `DELETE /cases/{id}` | Offers to delete drafts | Always 409 | Hide delete; offer archive | F4 | Medium: action always fails |
| Revision flow | `app/services/case_service.py` | `POST /cases/{id}/revisions` | Allowed for completed cases only | Also failed and archived; copies no clinical data or images | Adjust rules and text | F4 | Medium |
| `D/reports/types/report.types.ts` | `app/schemas/report.py` | Reports | Optional `confidence` | `predictionScore` and `selectedThreshold` | Update the type and card | F9 | Medium |
| `D/dashboard/types/dashboard.types.ts` | `app/schemas/dashboard.py` | `GET /doctor/dashboard` | `confidence` column | `predictionScore` | Update the column | F10 | Medium: shows "Not given" |
| Change password form | `app/schemas/profile.py` | `POST /doctor/profile/change-password` | Minimum 10 characters | Minimum 12 | Align | F10 | Medium |
| `D/explainability/` | `app/schemas/explainability.py` | `GET /explainability/{id}` | Unavailable state | Availability and limitations only | Agree a contract first | F12 | Expected |
| `P/contact/api/contact.api.ts` | None | `/api/contact` | Sending disabled | No endpoint exists | Decide on a service | Not assigned | Medium |

### Model approval

The backend documentation says a form entered by the doctor is a provisional record. Research inference needs a separately approved source record, and there is no public endpoint to approve one. A normal case may therefore stay "not ready". The frontend does not bypass this.

### Assumptions, not verified

- That the deployed backend matches the source that was read.
- That cookies and allowed origins work on the final host names.

## 10. Clinical and AI Safety Review

| Check | Finding |
|---|---|
| Fabricated predictions | None. Missing, empty, unknown and demonstration answers are rejected (tested) |
| Default CHD or Non-CHD | None. Neither value is ever assumed |
| Confidence and thresholds | None are invented, and the server score is not presented as confidence |
| Clinical separation | Model fields, documents, eligibility, doctor diagnosis and consent stay separate |
| Eligibility | The doctor must tick each statement. The clinical form sends `null` for eligibility and never confirms it |
| Research approval | Readiness and the status change come from the server. A refusal stops the analysis (tested) |
| Image confirmation | Uploaded images keep the server's status; nothing is confirmed automatically (tested) |
| Explainability | No heatmap, attention, SHAP value or narrative is produced |
| Fake reports | Reports and PDFs come only from the server. A label that disagrees with the result is rejected |
| Patient data persistence | No `localStorage`, `sessionStorage` or IndexedDB. Query data stays in memory and is cleared on sign-out |

### Old demo data in browsers

F1 does not delete data that older versions saved. To clear it, open the site, press F12, choose **Application**, then **Storage**, then **Clear site data**. To remove only the demo data, delete:

- Local storage keys that start with `chd-insight-ai.mock-` or `chd-insight-ai.demo-`
- The IndexedDB database `chd-insight-ai.demo-files`
- The cookie `chd-demo-session`

## 11. Environment Configuration Changes

No environment file exists in the frontend folder, and none was created or edited.

| Variable | Status |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Kept. If it is missing, requests go to `/api/v1` on the same host and fail; no mock data appears |
| `NEXT_PUBLIC_USE_MOCK_API` | No longer read |
| `NEXT_PUBLIC_ENABLE_MOCK_FALLBACK` | No longer read |
| `NEXT_PUBLIC_USE_DASHBOARD_MOCKS` | No longer read |
| `NEXT_PUBLIC_CONTACT_API_ENABLED` | Kept, off by default. Do not turn it on until a contact service exists |

## 12. Verification Results

The type check, lint, tests and build were run on the final code.

| Command | Purpose | Result | Status | Warnings and remaining problems |
|---|---|---|---|---|
| `npx tsc --noEmit` | Types | 0 errors | Passed | None |
| `npx eslint .` | Lint | 0 errors, 5 warnings | Passed | Existing `react-hooks/incompatible-library` notices about form and table libraries |
| `npx vitest run --config vitest.config.ts` | All tests | 8 files, 180 tests passed | Passed | None failed or skipped |
| `npx next build` | Production build | Completed | Passed | None |
| Text search in `src/` and `app/` | Leftover mocks | None at runtime | Passed | Teaching animation only |
| Browser check of the built app (temporary server on port 3100, now stopped) | Login, access gate, contact, dashboard, cases, result, explainability, home, how it works | Correct states; no sideways scrolling | Passed | Signed-in pages used stubbed answers, not the backend. Explainability was also checked at 375 px |
| `POST /api/v1/auth/login` on the built app | Old demo sign-in | 404 | Passed | None |
| File comparison with the pre-F1 copy | Review of all changes | 55 modified, 12 removed, 8 created | Passed | None |

**Not executed:** requests to the real backend, backend tests, migrations, inference, a full visual comparison, and tests in browsers other than Chrome.

**Existing before F1:** the lint notices. **New failures:** none.

## 13. UI Preservation Review

Visible changes:

- Login: the demo box is gone and the fields start empty.
- Doctor workspace: a small card appears while access is checked or refused.
- Explainability: an unavailable message replaces the fake charts.
- Report creation: a moving bar replaces the percentage.
- Contact: the send button is disabled with a notice, and the response time promise is hidden.
- Home, How It Works and Disclaimer: explanations are described as planned. The hero text says "one review" instead of "one explainable review".

No CSS file was changed and no page was removed.

Manual checks still needed: signed-in pages with real data, phone and tablet widths, the public animation's new caption, and pages in other browsers.

## 14. Pending Work and Blockers

1. The backend must be running with application services enabled, a database and a doctor account.
2. CSRF, base URL and error handling (F2).
3. Session refresh and full sign-in flow (F3).
4. Date format, clinical mapping and result fields (F5, F7, F8). Until then, valid answers can be rejected.
5. No approval path for research inference in the public API.
6. No contact endpoint and no explanation data in the backend.

The access gate protects the screens only. The backend must keep checking every request.

## 15. Handover for Codex

- **F2, API client:** adapters are in `D/*/api/`, `src/features/notifications/api/` and `src/features/auth/api/`. Each creates its own axios client or call and reads `NEXT_PUBLIC_API_BASE_URL`. Replace these with one client that has `withCredentials`, the `X-CSRF-Token` header, `detail` error parsing and `X-Request-ID`. Keep the response checks. The documented backend base is `http://127.0.0.1:8000/api/v1`; use the same host name for the frontend. Review first: `src/lib/api-response.ts`, `src/features/auth/api/auth.api.ts`, `src/features/auth/constants/auth.constants.ts`, `D/cases/api/cases.api.ts`, `D/server-answers.test.ts`.
- **F3, authentication:** `src/features/auth/`, especially `components/doctor-access-gate.tsx` and `hooks/use-refresh-session.ts`. Call refresh once on 401. On 409, check `/auth/me` again. On 429, respect `Retry-After`. Sign-out expects 204.
- **F4, cases:** hide delete, match the revision rules, keep page size at 100 or less.
- **F5, clinical data:** agree one mapping between form codes, `rawPayload` and backend categories. Send `null` to clear a value. Do not invent clinical mappings.
- **F6, files:** use the upload requirements endpoint. Resolve preview URLs against the API host. Handle 409, 413 and 422.
- **F7, analysis:** allow date offsets, map readiness items, keep all three confirmations. `startAnalysis` checks readiness, requests `ready_for_analysis` when needed, then posts.
- **F8, results:** show `predictionScore`, `selectedThreshold`, `clinicalUse` and `disclaimer`. Never call the score confidence. Never add a default result.
- **F9, reports, feedback, history:** update the prediction summary. Report regeneration needs a reason. Download can return 503.
- **F10, dashboard, notifications, profile:** use `predictionScore`. The password minimum is 12. The backend produces only `analysis_completed`, `analysis_failed` and `report_ready`.
- **F11, Admin Panel:** not reviewed or changed in F1.
- **F12, explainability:** unsupported today. Agree a contract before using the preserved components.
- **F13, regression testing:** extend `D/server-answers.test.ts`, then test against a real backend.

## 16. Final Checklist

- [x] Runtime mocks removed (search and `src/runtime-mocks.test.ts`)
- [x] Fake authentication removed (route returns 404; gate tests)
- [x] Fabricated predictions removed (result tests)
- [x] Fabricated explainability disabled (adapter test and browser)
- [x] Patient data is no longer stored in the browser by the app
- [ ] UI fully preserved: main pages were checked, but a full visual comparison was not done
- [x] Backend source untouched (no file in `app/`, `alembic/`, `tests/` or `docs/` is newer than the pre-F1 copy)
- [x] Model artifacts untouched (no command wrote to the backend folder)
- [x] No new dependencies (`package.json` and `package-lock.json` unchanged)
- [x] Type check passed
- [x] Lint passed with no errors
- [x] Tests passed
- [x] Production build passed
- [x] Known issues documented
- [x] Ready for F2
