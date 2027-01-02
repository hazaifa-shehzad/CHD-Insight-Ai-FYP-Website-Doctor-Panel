# Integration progress

F1–F4 are complete. Preserve their working-tree changes and root audit reports.

## F5 · 1 January 2027 · Contract review

- Baseline 355 frontend tests passed in 12 files. Both repositories inspected. No backend changes at entry.
- Compared all 26 keys, sections, types and list limits against the two contract CSVs, backend mapping, validation contract and Fold 2 config. Confirmed 97 feature names in the same order. Only clinicalNotes is additional form documentation. Eligibility has two separate nullable booleans.
- Use the existing GET and PUT, drop redundant optional rawPayload on writes and keep partial vs explicit clears. The schema and history endpoints are authoritative for source codes and history vocabulary. No verified medical ranges, unit conversions or code-to-label semantics. Ask Hashir about these and ordering. Approval remains internal.
- Changed this file only. Next implement strict adapters, ordered inputs, eligibility, summaries and cache integration, then exercise synthetic PostgreSQL and browser checks and finish the audit.

## F5 · Implementation checkpoint

Implemented the field allowlist, server metadata binding, partial PUT, tri-state eligibility, repeated measurements, history limits, privacy controls, validation and review summaries under src/features/doctor/clinical-data. Updated analyses/components for clinical review only and cases/utils/case-permissions.ts to match failed-case clinical edit authority. Removed unused cardium-clinical-snapshot.ts. Added backend tests/integration/test_clinical_integrity.py to exercise version, snapshot, permission and lifecycle boundaries. No backend runtime changes.

Baseline 355 passed. An initial TypeScript check identified a widened notes key and it has been corrected. Isolated tests and build underway. Next run real clinical browser workflows and independent SQL verification, expand regression tests and finalize inventory and handover.

## F5 · Complete · 1 January 2027

**Current phase:** F5 is finished. F6 has not started. The full report is `F5_CLINICAL_DATA_AUDIT.md`.

**Completed:** retrieval, population, draft and complete saves, clearing, repeated measurements, eligibility, histories, review summaries, cache isolation and error handling for all 26 model-related fields, the notes and two eligibility answers. The final review also hid raw source codes, fixed an empty-looking box that stayed invalid, kept older saved spellings readable, and told the doctor when unsaved entries are kept after a dropped connection.

**Partial:** none in the code. The medical definitions are structural only.

**Remaining:** Hashir's answers (audit section 26) and manual acceptance in F13. An analysis also needs an internally approved source record.

**Files changed since the checkpoint:** under `src/features/doctor/clinical-data`: `components/clinical-field.tsx`, `components/clinical-data-screen.tsx`, `schemas/clinical-data.schema.ts`, `utils/clinical-display.utils.ts`, `clinical-form.test.tsx`, `clinical-contract.test.ts`. Also `src/features/doctor/cases/components/case-boundary.tsx`, this file and the audit. No backend source, migration or dependency changes.

**Contract decisions:** changed keys only, null clears, no `rawPayload`, no units, no unverified ranges (the earlier age 14–55 and week 10–42 limits are gone), no source codes offered, approval stays internal.

**Tests:** frontend 446 passed in 15 files; TypeScript and lint 0 errors; build succeeded; final clinical backend run 20 passed; live browser with independent SQL 22 of 22. Run backend tests that start the research worker in one process, because it uses a database-wide lock.

**Open questions:** units, category codes, observation order, pregnancy counting, meaning of `none`, plausible limits, minimum information, WoE limitations, and six empty files in the backend `docs/references`. The stale-save check is in the browser only.

**Exact next step:** start F6 by comparing `be:app/api/v1/routes/ultrasound_images.py` and the document routes with `src/features/doctor/ultrasound-images` and `src/features/doctor/case-files`. Audit section 28 has the handover.

## F6 · Complete · 1 January 2027

**Current phase:** F6 is finished. F7 has not started. The full report is `F6_ULTRASOUND_DOCUMENTS_AUDIT.md`.

**Completed:** upload rules from the server, one-by-one image uploads with real progress, private previews, confirmations, replacement, removal, copy detection, recovery after a lost reply, supporting documents with private download, locked cases, and refresh of counts, lists, history and readiness.

**Partial:** none in the code. Orientation, colour mode and bit depth have no confirmed rule and are not checked.

**Remaining:** restart the running backend once, Hashir's answers (audit section 29) and manual acceptance in F13.

**Files changed:** `src/features/doctor/case-files`, `src/features/doctor/ultrasound-images`, small changes in `analyses`, `cases`, `server-answers.test.ts` and `src/components/routing/doctor-screen-adapters.tsx`. Backend: `app/schemas/upload_requirements.py`, `app/services/ultrasound_service.py` and one test. The full list is in audit section 22. No migration or package changes.

**Decisions:** the server's limits are the only limits. A replacement never inherits a view or answers. A local file name is never a document title. Documents are downloaded and not shown inline. Removal retires a file and keeps its bytes.

**Tests:** frontend 491 passed in 17 files; TypeScript and lint 0 errors; build succeeded; 160 related backend tests passed; all 20 browser items passed with separate SQL and storage checks.

**Blockers:** none for F7 code. A real analysis needs an internally approved clinical record and the active model. The image limit is 8 in blueprint v1.2 and 20 in the backend, so it needs confirmation.

**Exact next step:** start F7 by comparing `be:app/api/v1/routes/analyses.py` and `be:app/services/analysis_service.py` with `src/features/doctor/analyses`. Audit section 31 has the handover.

## F7 - in progress

Clean checkpoints 9e327ab and c10c4d0. Verified registered routes in the application OpenAPI and read F6 section 31, source, model contracts and prior audits. Confirmed timestamp, stale review, made-up stages, retry identity, case resume and result validation defects. Preserve internal approval and all existing model decisions. Add an optional HTTP review precondition checked under the existing case lock. No migration. Use existing direct start for editable cases, current server eligibility, exact attempt IDs and snapshots.

Baseline npm.cmd test -- --reporter=dot timed out in runtime-mocks (490 passed). Repeated with --testTimeout=30000 and all 491 passed. Serial PostgreSQL suite including authorized reference in progress. Only this log changed so far. Next implement the review precondition and verify stale submission while still ready.

### F7 checkpoint - worker and portal

Before edits, serial pytest with CHD_TEST_MODEL=1 passed 307 tests. After changes, 308 passed including the new stale review and duplicate conflict regression, 164.59s. Both runs used fresh, verified temporary PostgreSQL 18 clusters and chd_insight_ai_test. Artifact verification and smoke test passed using Settings with private env loading disabled. Eight images, 97 features, max difference 2.81926381e-07 and decision within the existing tolerances.

Backend changes in main, analysis route/service and test_worker_lifecycle. X-Analysis-Review binds ready inputs to the locked POST without a migration or new body fields. Portal changes in analyses, case analysis route and navigation, results and server-answers tests. Added scoped reads, acknowledgement reset, one POST, reconciliation, version-based resume, new retry ID, real progress and result identity checks. Next finish compile, isolated browser with test-only worker fault and real retry, focused tests, lint and builds. No approval policy change.

### F7 checkpoint - live verification

Isolated production build and TypeScript passed. First Chrome run reached the real result, then timed out waiting for a redirect. F3 correctly shows a closed workspace on signed-out reload. Updated the test to expire the session during polling and check the separate signed-out notice on reload. Second run passed 15 browser checkpoints and independent SQL/storage assertions after starting the existing worker against a temporarily unavailable uploaded test copy, restoring it and submitting one Doctor retry. No private files used. The focused frontend run passed 210 tests in three files including the new analysis-api and analysis-monitor suites. Next review remaining cache and retry edge cases, run final frontend checks, restore normal build settings and finish audit.

### F7 checkpoint - final checks underway

Added cross-screen submit guard, Retry-After cooldown, refreshed saved form on review change, image cache invalidation, stale active case resume and four edge tests. Isolated build passed. Running the full suite concurrently with build yielded 546/548. One older network test supplied an invalid ID and stopped before Axios. Changed only that fixture in src/lib/api-client.test.ts to a UUID. The F6 upload metadata assertion timed out under load. Its code is unchanged. Next run the suite separately, verify final browser build, lint, type check and rebuild with normal settings.

### F7 complete - 2 January 2027

Implemented and verified for the authorized academic research workflow. The exact file list, contracts, limitations and evidence are in F7_AI_ANALYSIS_INTEGRATION_AUDIT.md, sections 6–10 and 24–34. Two new frontend test suites and one audit created, 34 frontend files including this log modified, four backend files modified. No commit, push, migration, model or policy change.

Final frontend 548/548 tests in 19 files with two workers. TypeScript passed, ESLint zero errors and five existing warnings, isolated and normal production builds passed. Backend 308/308 including real research inference. All 15 live browser checkpoints passed again on the final isolated build, with running OpenAPI, SQL, private test storage and snapshot assertions. The expected failure was induced by temporarily parking one uploaded test copy. Retry completed on CPU. Temporary instances stopped and normal build restored.

Operational dependency — restart FastAPI with the F7 changes so the portal receives X-Analysis-Review, and verify the active registered release and single worker. Ordinary Doctor forms remain subject to independent internal source verification. Owner and Hashir decisions in audit §31 remain open. No change to the running user servers.

Exact next action when F8 is authorized — follow audit §33, starting with the completed-attempt gate in src/features/doctor/results/hooks/use-analysis-result.ts. Preserve immutable analysis identity, server decision and research limitations. F13 acceptance remains deferred.

## F8 - complete - 2 January 2027

**Current phase:** F8 is finished. F9 has not started. The full report is `F8_PREDICTION_RESULTS_AUDIT.md`.

**Completed:** exact result per analysis with class, score, threshold, model, time and saved inputs; separate messages for running, failed, missing and unverified results; results of archived cases; exact links from history; real scores and class names on the dashboard; explainability links hidden.

**Files changed:** mainly `src/features/doctor/results`, with small changes in `dashboard`, `history`, `reports`, `analyses`, `cases` and the routes. Backend: one new test file, no application code. Full list in audit section 3.

**Decisions:** the server's class is shown and never worked out. The score is not called confidence or probability. An older result never replaces a newer failed attempt. Saved inputs are never replaced by current ones.

**Tests:** frontend 589 passed in 20 files; TypeScript and lint 0 errors; build succeeded; 61 related backend tests passed; 29 browser checks passed on an isolated backend with simulated model output. Real CHD inference is F7's evidence. Real Non-CHD inference is not verified.

**Open:** Hashir's answers (audit section 13) and manual acceptance in F13.

**Exact next step:** start F9 from audit section 15, with `src/features/doctor/reports` and `be:app/api/v1/routes/reports.py`.

## F9 - complete - 2 January 2027

**Current phase:** F9 is finished. F10 has not started. The full report is `F9_PDF_REPORTS_AUDIT.md`.

**Completed:** PDF generation, reuse, exact report links, list, details, secure download and regeneration. An unclear reply is settled by reading the saved reports, never by sending again. The PDF layout was corrected and checked as images.

**Files changed:** `src/features/doctor/reports`, with small changes in `results`, `case-files`, the routes and three older tests. Backend: `pdf_generator.py`, `report_service.py`, `schemas/report.py`, `report_repository.py`, one new test file and `docs/frontend_integration.md`. F7, F8 and F9 are not committed.

**Decisions:** `GET /reports` has optional `caseId` and `analysisId` filters. New PDFs contain saved analysis records only, without Doctor feedback or diagnoses. Old PDFs are not touched. The versioning policy is unchanged.

**Tests:** frontend 639 passed in 21 files; TypeScript and lint 0 errors; build succeeded; 63 related backend tests passed; 37 browser checks passed on an isolated backend with simulated model output.

**Open:** restart the backend on port 8000, answer audit section 16, and do manual acceptance in F13.

**Exact next step:** start F10 from audit section 18, with `src/features/doctor/feedback` and `be:app/services/feedback_service.py`.

## F10 - complete - 2 January 2027

**Current phase:** F10 is finished. F11 has not started. The full report is `F10_DOCTOR_FEEDBACK_AUDIT.md`.

**Completed:** feedback is tied to one exact analysis and one saved version. Save, update, clear, read-only and "not available" states. An unclear reply is settled by reading the saved feedback, never by sending again.

**Files changed:** `src/features/doctor/feedback`, the feedback route, `result-actions.tsx` and one older test. `case-completed-tab.tsx` was removed. Backend: feedback schema, service and route, one new test file and `docs/frontend_integration.md`. F10 is not committed.

**Decisions:** feedback stays limited to the newest completed analysis. `PUT` has optional `analysisId` and `expectedUpdatedAt`, and answers 409 when they are stale or the case is archived. No migration.

**Tests:** frontend 677 passed in 22 files; TypeScript and lint 0 errors; build succeeded; 77 related backend tests passed; 34 browser checks passed on an isolated backend with simulated model output.

**Open:** restart the backend on port 8000, answer audit section 16, and do manual acceptance in F13.

**Exact next step:** start F11 from audit section 18, with `src/features/doctor/dashboard` and `src/features/notifications`.

## F11 - complete - 2 January 2027

**Current phase:** F11 is finished. F12 has not started. The full report is `F11_DASHBOARD_NOTIFICATIONS_AUDIT.md`.

**Completed:** exact dashboard numbers, complete trend days, honest AI service status, exact notification links, one server count for bell, menu and page.

**Files changed:** `src/features/doctor/dashboard` and `src/features/notifications`. Backend: dashboard and notification services and schemas, the notification repository, the analysis worker (it now stores the analysis ID in the notification), one new test file and `docs/frontend_integration.md`. F10 and F11 are not committed.

**Decisions:** counting rules are unchanged. Days are UTC. Unsupported notification types are hidden from the filter, and no new events were added. No migration.

**Tests:** frontend 725 passed in 24 files; TypeScript and lint 0 errors; build succeeded; 81 related backend tests passed; 34 browser checks passed on an isolated backend with simulated model output.

**Open:** restart the backend on port 8000, answer audit section 16, and do manual acceptance in F13.

**Exact next step:** start F12 from audit section 18, with `src/features/doctor/profile` and `src/features/doctor/history`.

## F12 - complete - 2 January 2027

**Current phase:** F12 is finished. F13 has not started. The full report is `F12_PROFILE_HISTORY_INTEGRATION_AUDIT.md`.

**Completed:** profile editing with the server's rules, password change, sessions, history with server search and exact analysis links, a list of all attempts of a case, and safe links for older notifications. All reachable Doctor modules are in the integration matrix.

**Files changed:** `src/features/doctor/profile`, `src/features/doctor/history`, with small changes in analyses, cases, reports, notifications and the top bar. Backend: profile schema and service, `user_service.py`, one new test file and `docs/frontend_integration.md`. F10, F11 and F12 are not committed.

**Decisions:** `PATCH /doctor/profile` changes only the fields that are sent. Study dates stay calendar days. No password rule, migration or dependency was added.

**Tests:** frontend 767 passed in 27 files; TypeScript and lint 0 errors; build succeeded; 125 related backend tests passed; 58 browser checks passed on an isolated backend with simulated model output.

**Open:** restart the backend on port 8000, answer audit sections 21 and 22, and do manual acceptance in F13.

**Exact next step:** start F13 from audit section 23.
