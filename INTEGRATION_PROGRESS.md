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
