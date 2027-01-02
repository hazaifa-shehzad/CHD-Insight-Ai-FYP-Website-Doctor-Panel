# F7 · AI analysis integration audit

2 January 2027 · Doctor Portal · academic research prototype

## 1. Executive summary

Implemented and verified the path from an owned case to review, acknowledged submission, worker execution, retry and analysis-specific result. One isolated Doctor case progressed from blocked through a real failed attempt to a completed CPU retry. The approved reference workflow also completed independently in the backend suite. The Doctor cannot approve provisional observations. Clinical validation, general clinical deployment and an autonomous Doctor-only workflow remain outside this result.

## 2. Initial Git state

Both working trees were clean. Frontend `9e327ab` and backend `c10c4d0` matched the requested checkpoints. No package installs, migrations, model changes, commits or pushes. Development servers and development records were left alone.

## 3. Files inspected

- Frontend instructions, local Next.js client component guide, integration progress, handovers F1 through F6 including F6 §31, package scripts, route pages and adapters, access gate, session scope, API client, error mapping, Doctor analyses, cases, clinical review, uploads, private preview, results and shared query keys.
- Backend README, frontend integration, API contracts, API module handoff, model integration and security docs. Reviewed the validation contract, clinical mapping and verification matrix, Fold 2 instructions, release metadata and leakage limitations in the context of the existing F5/F6 contracts.
- FastAPI routes, schemas, enums, models, application lifespan, analysis, readiness, clinical, mapping, ultrasound, prediction and worker services, case, clinical, analysis and file repositories, verified storage, approval command, artifact verifier, release compatibility, loader, transformer, predictor, inference and fusion code. Checked integration, worker and research end-to-end tests. Used registered OpenAPI and application behavior to resolve discrepancies.

## 4. Confirmed defects

| Finding | Correction |
|---|---|
| Offset timestamps could fail plain datetime validation. Snapshots accepted arbitrary data. | Offset-aware dates, UUID checks, typed snapshot fields and identity checks. |
| Review was followed by an extra case-status write. A changed but still ready input could be queued. | Fresh check and a review version compared inside the locked start transaction. |
| Progress labels included unexecuted stages. Cancelled or inactive attempts could appear to run. | Use actual server steps and progress. Only active states poll. |
| Case return screen used manual refresh and retry stayed on the failed attempt. | Resolve the latest version and open the returned attempt ID. |
| Unknown POST outcomes encouraged repeating the request. | One write, then a read-only comparison with the pre-submit listing. |
| Result lookup accepted mismatched identities and omitted research checks. | Bind completed analysis, case, snapshot, model preprocessing and timestamps before rendering the stored binary label. |
| Stale retry, related queries, raw errors and dialogs could outlive their context. | Refresh eligibility, invalidate scoped data, limit public error text and use the session visibility boundary. |

## 5. Already correct functionality

F2 central transport, F3 account purge and GET-only replay, F4 ownership and case revisions, F5 separate form and approved inputs, F6 active-file validation and private access. Backend case locking, partial unique active-job index, versioned immutable input records, exclusive worker lease, recovery, prediction validation and atomic completion are retained. No new inference engine.

## 6. Files created

- `F7_AI_ANALYSIS_INTEGRATION_AUDIT.md`
- `src/features/doctor/analyses/analysis-api.test.ts`
- `src/features/doctor/analyses/analysis-monitor.test.tsx`

## 7. Files modified

Frontend

- `INTEGRATION_PROGRESS.md`
- `app/(doctor)/doctor/cases/[caseId]/analysis/page.tsx`
- `src/features/doctor/analyses/api/analyses.api.ts`
- `src/features/doctor/analyses/components/analysis-confirmation-dialog.tsx`
- `src/features/doctor/analyses/components/analysis-failed-state.tsx`
- `src/features/doctor/analyses/components/analysis-processing-screen.tsx`
- `src/features/doctor/analyses/components/analysis-progress.tsx`
- `src/features/doctor/analyses/components/analysis-readiness-card.tsx`
- `src/features/doctor/analyses/components/analysis-screen.tsx`
- `src/features/doctor/analyses/components/analysis-status-card.tsx`
- `src/features/doctor/analyses/components/case-review-screen.tsx`
- `src/features/doctor/analyses/components/image-review.tsx`
- `src/features/doctor/analyses/components/retry-analysis-dialog.tsx`
- `src/features/doctor/analyses/constants/analysis.constants.ts`
- `src/features/doctor/analyses/hooks/use-analysis-readiness.ts`
- `src/features/doctor/analyses/hooks/use-analysis-status.ts`
- `src/features/doctor/analyses/hooks/use-analysis.ts`
- `src/features/doctor/analyses/hooks/use-latest-completed-analysis.ts`
- `src/features/doctor/analyses/hooks/use-retry-analysis.ts`
- `src/features/doctor/analyses/hooks/use-start-analysis.ts`
- `src/features/doctor/analyses/schemas/analysis.schema.ts`
- `src/features/doctor/analyses/types/analysis.types.ts`
- `src/features/doctor/analyses/utils/analysis-status.utils.ts`
- `src/features/doctor/analyses/utils/calculate-analysis-progress.ts`
- `src/features/doctor/cases/components/case-analysis-screen.tsx`
- `src/features/doctor/cases/components/case-step-navigation.tsx`
- `src/features/doctor/results/api/results.api.ts`
- `src/features/doctor/results/components/case-result-screen.tsx`
- `src/features/doctor/results/components/prediction-result-card.tsx`
- `src/features/doctor/results/components/result-screen.tsx`
- `src/features/doctor/results/components/result-technical-details.tsx`
- `src/features/doctor/results/hooks/use-analysis-result.ts`
- `src/features/doctor/server-answers.test.ts`
- `src/lib/api-client.test.ts`

Backend

- `app/api/v1/routes/analyses.py`
- `app/main.py`
- `app/services/analysis_service.py`
- `tests/integration/test_worker_lifecycle.py`

## 8. Files removed

None.

## 9. Frontend and backend compatibility matrix

| Area | Portal | Authority | Verification |
|---|---|---|---|
| Session | F2 cookies, CSRF, account signal | F3 Doctor gate and owner-scoped records | Live expiry and second account |
| Review | Validated fields, counts, blockers and warnings | Readiness service, separate approved clinical record and verified images | Live blocked and ready |
| Submission | Three explicit checks and current review header | Locked case and fresh validation | Live 202 and backend 409 regression |
| Status | Analysis UUID, version, progress and server step | Persisted analysis and worker | Live polling and remount |
| Retry | Latest eligible failed attempt, optional reason | Existing snapshot checks and new version | Live failure and retry |
| Result | Matching historical identity and stored decision | Completed prediction record | Live reference and negative API tests |

## 10. Analysis API contract matrix

Relative to `/api/v1`. All operations require an authenticated owning Doctor. Writes require trusted origin and CSRF. Confirmed methods and success statuses from FastAPI OpenAPI, route code and real test requests. The Doctor endpoints return bare response objects or an array.

| Method | Route | Request | Success |
|---|---|---|---|
| GET | `/cases/{case_id}/analysis-readiness` | Case ID | 200 AnalysisReadiness, X-Analysis-Review when ready |
| GET | `/cases/{case_id}/analyses` | Case ID | 200 Analysis[] by descending version |
| POST | `/analyses` | StartAnalysis and review header | 202 Analysis |
| GET | `/analyses/{analysis_id}` | Attempt ID | 200 Analysis |
| GET | `/analyses/{analysis_id}/status` | Attempt ID | 200 Analysis |
| POST | `/analyses/{analysis_id}/retry` | OptionalReason object, optional reason up to 500 characters | 202 new Analysis |
| GET | `/analyses/{analysis_id}/result` | Completed attempt ID | 200 AnalysisResult |

Analysis carries UUID, case ID and reference, version, server dates, status, step, progress, message, retry permission and available public snapshot. The internal image manifest, source provenance and model vector stay private. Review exposes identity, checked time, items, blockers, warnings, clinical fields and counts, image observations and counts, and both nullable confirmations. The optional HTTP precondition preserves existing JSON payloads and legacy clients. The updated portal requires the header when ready. Restart FastAPI with this code before accepting new requests in the portal.

## 11. Readiness requirements

The server checks an editable case, approved compatible input, both eligibility answers, registered compatible model, preprocessing and every active image. The queue additionally rejects any concurrent active analysis. Archived, processing and completed cases cannot start. A completed correction requires a new revision. Open the current attempt to resume. Counts, missing values and blockers come from the server. The UI does not infer approval from a percentage or force an arbitrary number of populated fields.

## 12. Clinical input approval behavior

The saved Doctor form, optional notes, field coverage, prenatal examination and singleton confirmations are distinct from the research source. Internal Super Admin approval through the established authenticated workflow requires verified case, provenance and source values. Mapped changes and eligibility edits invalidate approval. Notes remain outside inference. Diagnosis, consent, additional documents and earlier analyses are separate. A new approval can return a case to draft. An approved source can legitimately contain missing observations. All 26 canonical fields and the 97 ordered features remain backend responsibilities. No numeric category guessing or transformation in the portal.

## 13. Ultrasound eligibility behavior

Every active ultrasound must pass integrity, view, technical and clinical checks, including fetal cardiac, de-identification and quality confirmation. Server counts reflect duplicates, unavailable files and limits. The portal shows current views and confirmations, authenticated previews and accepted versus required counts. No re-upload on start. Retired files stay out of current review. Historical snapshots keep their original ordered references. Supporting documents never enter the model. The older blueprint says eight, current backend permits up to twenty. The portal uses the server contract. The eight-image reference does not settle the maximum.

## 14. Doctor acknowledgement

Three initially unchecked controls correspond to `acknowledgementAccepted`, `singletonPregnancyConfirmed` and `prenatalFetalCardiacExamConfirmed`. Each must be true alongside the UUID `caseId`. A separate confirmation dialog precedes submission. A new review version resets all checks. The portal supplies no approval, operator identity, timestamp or file path.

## 15. Analysis creation

Read the case listing, recheck readiness, compare the reviewed version and send one POST. No preliminary PATCH is required because the service accepts editable, ready inputs directly. The backend computes an opaque digest over stable review content, case version information, saved form time, approval and model identity. It excludes the changing check time. The same comparison runs under the existing lock. A mismatch returns 409. Readiness and ownership still apply independently. A 202 identifies an asynchronous attempt. Completion requires a terminal server record.

## 16. Duplicate request prevention

The confirmation guard, immediate ref, per-case mutation check, disabled mutation retries, account abort, prior active check, backend case lock and database constraint work together. A double click produced one accepted start. There is no general exactly-once guarantee or permanent request idempotency key.

## 17. Lost response reconciliation

After uncertain delivery or an invalid success body, compare the authoritative case listing with the pre-write versions. Only a single new, matching next attempt with a snapshot can be opened. This identifies an observed attempt without claiming which client created it. Zero, multiple or unreadable outcomes leave the write unconfirmed and offer a case check. No POST is replayed. Tested with controlled transport faults, separate from live inference.

## 18. Status polling

TanStack Query uses an attempt-specific key and cancellable GET. Normal cadence is three seconds. Active statuses are QUEUED, VALIDATING, PREPROCESSING, IMAGE_ANALYSIS, CLINICAL_ANALYSIS, FUSION and EXPLAINABILITY. The current worker actually writes QUEUED, VALIDATING and IMAGE_ANALYSIS before success or failure. DRAFT and READY are inactive. COMPLETED, FAILED and CANCELLED stop polling. No artificial steps, interpolation of model progress, ETA or completion delay. Temporary failures back off at least ten seconds and respect Retry-After. Queries pause offline, avoid background intervals and refetch on appropriate focus or reconnect. Terminal results resist stale active responses. Session abort and query cancellation protect account changes.

## 19. Retry behavior

Recheck the latest failed attempt, its snapshot ID and `canRetry`. The backend compares approval, case, release, versions, threshold, original manifest, file bytes and saved observations. Changed inputs require a new review. A successful retry creates a new linked ID and snapshot retaining the original acknowledgement. The optional reason belongs to the event. No automatic inference retries or Admin retry permissions.

## 20. Analysis failure handling

Only the server's FAILED status renders the failure screen. Cancellation and inactive states are distinct. No raw exception is displayed. Validation and bad requests (400, 422), authentication (401), denial or missing records (403, 404), conflict (409), rate limits (429), temporary errors (500, 503), malformed payloads, timeouts and cancellation are handled through the shared client and scoped query paths. The error model keeps request identifiers where supplied. A disconnected status read is never treated as a failed prediction.

## 21. Historical snapshot integrity

The case route selects the newest attempt by backend version and withholds an older success when the latest is unfinished. A specific results URL is keyed by analysis ID. Only a matching completed analysis and result can render. UUIDs, case reference, snapshot ID, request and completion dates, preprocessing version, research use, disclaimer, score and threshold consistency must agree. The stored CHD or NON_CHD label is the only classification. Historical thumbnails are not substituted from current uploads. Detailed history display remains deferred.

## 22. Cache invalidation

Refresh the affected case, lists, readiness, clinical record, ultrasounds, case analyses, attempt detail, results, reports, dashboard, history and notification collections. Status comes from its own observer and previous retry state is invalidated. No application-wide clearing on routine writes. Confirmed session termination purges protected data through F3.

## 23. Authentication and privacy

One credentialed Axios instance, no new browser persistence. No retry of uncertain non-GET requests after authentication recovery. Confirmation portals respect workspace visibility. Tests used synthetic accounts, temporary storage and the project's authorized research reference only. No private development account, patient storage or development database was used for workflows. Test output is summarized without credentials or identifiable records.

## 24. Real inference verification

Using the backend virtual environment, ran the two supported modules in memory with private dotenv loading disabled. The verification wrapper used the following equivalent Python entry points from the backend root.

```python
import os, runpy
from app.core.config import Settings
Settings.model_config["env_file"] = None
for key in tuple(os.environ):
    if key.lower() in Settings.model_fields:
        os.environ.pop(key)
for name in ("verify_model_artifacts", "smoke_test_model"):
    runpy.run_module("scripts." + name, run_name="__main__")
```

- Artifact and configuration verification passed with 97 ordered features. The trained Fold 2 release was registered active in the isolated test database using the project's research test helper.
- Original strict research fixture, eight verified ultrasound images, 26 canonical observations and 97 transformed features. The existing CPU pipeline performed image and clinical encoding and patient-level multimodal aggregation. No model parameters or reference values changed.
- The smoke script returned CHD, score 0.957129921 and threshold 0.935. Maximum feature difference 2.81926381e-07. Reference criteria were feature difference at most 1e-6, absolute score tolerance 0.005 and threshold tolerance 1e-12. The end-to-end and browser database checks separately verified agreement.
- These are software compatibility results. The score is uncalibrated. They establish no clinical accuracy or diagnostic validity.

## 25. Frontend tests and results

Commands from the frontend root, PowerShell.

| Command | Outcome |
|---|---|
| `npm.cmd test -- --reporter=dot` | Baseline 490 passed, runtime mock scan timed out at five seconds |
| `npm.cmd test -- --reporter=dot --testTimeout=30000` | Baseline 491/491 in 17 files |
| `npm.cmd test -- --testTimeout=30000 --reporter=dot src/features/doctor/analyses src/features/doctor/server-answers.test.ts` | Intermediate 210 passed, included in later full run |
| `npm.cmd test -- --reporter=dot --testTimeout=30000` | Intermediate 546/548 during simultaneous build. One obsolete network fixture used a non-UUID. An upload assertion also timed out. Updated the test ID, left upload code and assertions unchanged. |
| `npm.cmd test -- --reporter=dot --testTimeout=30000 --maxWorkers=2` | Final 548 passed, 19 files, 42.43 seconds |
| `.\node_modules\.bin\tsc.cmd --noEmit --incremental false` | Passed, exit 0 |
| `npm.cmd run lint` | Passed, 0 errors and 5 pre-existing React Compiler library warnings |
| `$env:NEXT_PUBLIC_API_BASE_URL="http://127.0.0.1:45281/api/v1"; npm.cmd run build` | Isolated browser build passed. Process-local setting only. |
| `npm.cmd run build` | Passed with normal project settings after isolated verification, 23 static pages |

Regression coverage includes server readiness, missing approval, missing and negative eligibility, invalid or absent images, stale ready inputs, acknowledgement, precise body and CSRF, 202, duplicates, lost writes, retries, malformed responses, terminal and transient states, status resumption, progress, route binding, role changes, cache isolation and result identity. Network fault tests use controlled responses. No fixture class is a runtime default.

## 26. Backend tests and results

The isolated runner launched `.\.venv\Scripts\python.exe -m pytest --tb=no -q` in the backend root with `CHD_TEST_MODEL=1` and `CHD_TEST_DATABASE_URL` pointing only to the verified temporary loopback test database. TEMP and TMP were scoped to the test directory. No concurrent worker-dependent pytest processes.

| Run | Passed | Duration |
|---|---:|---:|
| Before edits | 307 | 214.52 s |
| After edits | 308 | 164.59 s |

The full suite includes analysis API, authorization, clinical integrity, upload checks, case lifecycle, release compatibility, worker restart, lease loss, interrupted writes, commit reconciliation, stale retry, snapshot identity, persistence and real research inference. Added a still-ready review change test with a stale 409, no job, successful fresh submission and duplicate refusal. The reference workflow separately verifies historical data across creation of a new draft revision. Prior F6 totals are historical and are not added to these counts.

## 27. Live browser verification

Isolated Chrome via the installed Playwright library, production Next.js on loopback port 45282 and Uvicorn with the real FastAPI application on 45281. The launcher ran `node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 45282` and `node -` for the in-memory browser checks. The test runner used the existing loader and started the existing AnalysisJobs worker explicitly after queued-state checks. The standard automatic lifespan startup was covered separately by the research end-to-end test. No browser API responses were fabricated. OpenAPI methods and success codes were checked on the running application.

The runner seeded the existing case through real authenticated API calls. The browser read the persisted form and images. A separately authenticated synthetic Super Admin approved only the matching authorized source fixture through ClinicalService. The test temporarily parked one uploaded copy under the test storage root, started the real worker, observed FAILED, restored the exact bytes and used the portal to retry.

| # | Live checkpoint | Result |
|---:|---|---|
| 1 | Doctor sign-in | Pass |
| 2 | Existing case, persisted draft, negative eligibility, pending approval, images and disabled start | Pass |
| 3 | Review at 390×844 without horizontal overflow | Pass |
| 4 | Refreshed ready review, eight accepted images, all three confirmations initially clear and required | Pass |
| 5 | Double click led to one start POST and a queued attempt | Pass |
| 6 | Reload while queued, navigate away and return through case analysis, observe new polls | Pass |
| 7 | Clear session during polling, observe 401, closed workspace and stopped requests | Pass |
| 8 | Real worker rejection and retry eligibility after restoration | Pass |
| 9 | Single retry POST and distinct processing route | Pass |
| 10 | Completed status, polling stopped, exact attempt results link | Pass |
| 11 | Stored research class rendered without confidence or invented overlay | Pass |
| 12 | Case-level lookup matched the completed result | Pass |
| 13 | Signed-out reload hid the result | Pass |
| 14 | Other Doctor received 404 and no prediction | Pass |
| 15 | No uncaught page errors | Pass |

First run expected an automatic login redirect on a signed-out reload. F3 intentionally renders a sign-in notice. The corrected checks exercised both active expiry and the signed-out reload. Two complete passes including the final isolated build. Counted once. The earlier twenty F6 browser items were not rerun as a standalone suite. Live reload was during QUEUED. A reload precisely during tensor evaluation was not separately timed. Lost responses and timeouts were tested at the transport layer.

## 28. Database and storage verification

Fresh loopback PostgreSQL 18 cluster with a random temporary credential. Verified the cluster's data directory and database name `chd_insight_ai_test` before application writes. Used isolated schemas, existing Alembic head and temporary private storage. Confirmed all eight image identities in order and checked the test copy's bytes and digest. Fresh SQLAlchemy reads confirmed exactly two rows in the browser case, one failed and one completed, correct owner, retry linkage, separate snapshot IDs, unchanged manifest and canonical values, no vector on failure, 97 entries on success and persisted prediction, decision and threshold agreement. Temporary servers stopped and clusters cleaned up. No permanent registration or patient data was created in development.

## 29. Performance observations

The single worker loads the verified model in its process. Readiness checks involve preprocessing and file integrity checks. Status polling avoids repeating readiness for every active poll. The queue test observed a fresh poll over four seconds and no new poll after terminal completion over 3.8 seconds. Test durations above include setup. No clinical throughput or production latency claim is made.

## 30. Remaining limitations

- **Implemented and verified** — the approved research workflow, server-side rejection of changed reviews, Doctor retry, case resumption, terminal handoff, persistence and account isolation.
- **Implemented with partial live coverage** — controlled transport fault recovery, offline and tab visibility handling. Browser checks did not exhaustively exercise every network condition, assistive technology, theme or viewport. Live classification used the authorized positive reference. NON_CHD rendering was checked using API fixtures.
- **Blocked by external decisions** — fully Doctor-driven source approval, unresolved clinical coding, image policy and validation for clinical use. No attempt was made to relax these controls.
- **Operational requirement** — restart the backend with the updated route, service and CORS settings. Verify the registered release and single worker are enabled for authorized local use. Legacy clients omitting the optional header retain their previous readiness behavior.
- **Deferred** — detailed results, reporting, history, dashboard, feedback, explainability, deployment and F13 acceptance.

## 31. Questions requiring Hashir's confirmation

1. Is there an approved mapping from provisional answers to source codes, units, time windows, repeated measurements, missing positions and verification provenance? Which fields must remain source-only?
2. Should the supported maximum be eight or the current twenty? Confirm valid image distributions, cardiac views, overlays, Doppler, orientation, colour modes and bit depth for aggregation.
3. What source coverage and external validation are required before broader evaluation given missing observations and historical WoE leakage? Confirm that scores must remain uncalibrated research outputs.

The owner needs to designate an authorized research verifier, decide how real source records are obtained and matched, and formally approve any future change of approval or release policy. No such decision is required for the current guarded handoff.

## 32. Manual acceptance checklist for F13

- [ ] Use an authorized synthetic case in a separate environment. Confirm the running backend exposes the review header and has exactly one worker.
- [ ] Check desktop, mobile, dark and light themes, screen reader announcements, keyboard focus, dialogs and unsaved edit protection.
- [ ] Check missing and negative eligibility, unapproved form, unconfirmed image, retirement, replacement and reload.
- [ ] Confirm a new ready version clears acknowledgements. Change inputs from a second tab and verify that stale submission fails.
- [ ] Confirm double-click behavior, offline recovery, lost response recovery and a refresh during long inference.
- [ ] Verify changed inputs prevent retry, a permitted retry receives a new version, and historical results survive revision.
- [ ] Test sign-out, session expiry, account switch, unauthorized deep links and browser back. Confirm no stale prediction or private preview.
- [ ] Compare authorized reference output and database snapshot to the registered release. Verify the research limitations remain visible.

## 33. Exact F8 handover instructions

Start from `src/features/doctor/results/hooks/use-analysis-result.ts` and `api/results.api.ts` under the same feature. Retain the completed-attempt gate, case binding, snapshot ID and model preprocessing checks. Use `/doctor/analyses/{analysisId}/results` for a specific attempt. The case result adapter only resolves the latest completed version when it is the newest attempt. Read the protected `GET /analyses/{analysis_id}/result` and its validated research metadata. Use `inputSnapshot` from the matching analysis detail for historical observations and references. Keep unavailable retired previews unavailable until an authorized historical endpoint exists. Preserve explicit CHD and NON_CHD handling, never derive a missing class, and never present a score as confidence. Extend tests for both classes, partial metadata, revision, access loss and stale navigation. Keep reports and explanations outside this handoff.

## 34. Final readiness checklist

- [x] Verified initial checkpoints and compatible routes.
- [x] Preserved F1–F6, approval, ownership, CSRF, snapshot and model boundaries.
- [x] Verified real CPU workflow, failure recovery, retry, result identity and persistence.
- [x] Frontend and backend regression suites passed. Build and static checks recorded in §25.
- [x] Ready for F8 within the authorized academic research scope.
- [ ] Owner restart and local operational readiness check.
- [ ] Hashir and owner decisions before broader use.
- [ ] F13 manual acceptance.
