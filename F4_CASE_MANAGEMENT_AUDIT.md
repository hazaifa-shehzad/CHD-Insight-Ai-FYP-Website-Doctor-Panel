# F4 · Doctor case management integration

Verified January 1, 2027. Paths starting with `app/api`, `app/services`, `app/repositories`, `app/models`, `app/schemas`, `alembic` or `tests/` refer to CHD-Insight-AI-Backend. Below, C means `src/features/doctor/cases` and D means `src/features/doctor`. Line numbers refer to the reviewed source.

## 1. Executive summary

The Doctor Portal creates and retrieves real cases, edits permitted metadata, searches and pages server results, and supports archive, restore and linked draft revisions. The doctor can inspect recorded events. The backend supplies ownership, identity, references, timestamps and lifecycle changes. PostgreSQL, FastAPI and a production Next.js build were exercised together using disposable resources. No backend change was necessary.

## 2. Starting point

Reviewed the F1, F2 and F3 handovers, repository instructions, the installed Next.js guides, frontend routes and adapters, backend contracts, OpenAPI, persistence, permissions, documentation and test isolation. The starting frontend had a redesigned table, drawer, forms and timeline, the shared F2 transport and F3 session gate. Some F2 work was staged and F3 changes remained in the working tree. The initial suite passed 297 tests across 10 files. The backend working tree was clean. The file lists below compare the working tree immediately before F4 edits with the final source, excluding earlier unrelated differences.

## 3–4. Findings and corrections

| Severity | Original issue | Correction and evidence |
| --- | --- | --- |
| High | Only three fields validated on a case reply. The selected ID, page metadata and write result could disagree with the request. | Parse the full DTO, validate operation status codes, IDs, page arithmetic and revision relationship. C/api/cases.api.ts:33–188 and C/schemas/case.schema.ts:57–110. |
| High | Draft deletion was offered despite the retention restriction. Failed edits and failed or archived revisions were too restrictive. Restore and revision lacked confirmation. | C/utils/case-permissions.ts:29–109, C/components/case-action-dialog.tsx:25–107 and C/components/case-table-columns.tsx:22–62. |
| High | Edits could overwrite a known newer version. A lost reply could be described as a failed save. | Compare the captured update timestamp on preflight. Use confirmed responses, safe reconciliation and explicit retry decisions. C/components/edit-case-form.tsx:35–79 and C/hooks/use-case-mutation.ts:20–78. |
| High | A global toast or portalled dialog could outlive the visible protected workspace. Case references appeared in notifications. | Removed case identifiers from F4 toasts, hide Sonner under covers, dismiss on account purge, close portals while hidden and reject late callbacks. See section 20. |
| Medium | Local field limits, clinician search, sorting, draft redirect and date rendering disagreed with the API. Previous pages could appear under new filters. | Matched the DTO, separated search input from the request, passed cancellation signals, removed placeholder results and used UTC for date-only display. |
| Medium | The preview showed invented progress by status. Details requested a second image list to infer a count. | Display event count and server image count. C/components/case-summary-card.tsx:20–44 and C/components/case-details-screen.tsx:74–95. |

## 5. Modified files (30)

- `app/(doctor)/doctor/cases/[caseId]/layout.tsx`
- `app/globals.css`
- `src/features/auth/components/doctor-access-gate.tsx`
- `src/features/auth/doctor-session.ts`
- `src/features/doctor/cases/api/cases.api.ts`
- `src/features/doctor/cases/components/archive-case-dialog.tsx`
- `src/features/doctor/cases/components/case-details-drawer.tsx`
- `src/features/doctor/cases/components/case-details-screen.tsx`
- `src/features/doctor/cases/components/case-search.tsx`
- `src/features/doctor/cases/components/case-status-timeline.tsx`
- `src/features/doctor/cases/components/case-summary-card.tsx`
- `src/features/doctor/cases/components/case-table-columns.tsx`
- `src/features/doctor/cases/components/cases-screen.tsx`
- `src/features/doctor/cases/components/cases-table.tsx`
- `src/features/doctor/cases/components/edit-case-form.tsx`
- `src/features/doctor/cases/components/new-case-form.tsx`
- `src/features/doctor/cases/components/new-case-screen.tsx`
- `src/features/doctor/cases/hooks/use-archive-case.ts`
- `src/features/doctor/cases/hooks/use-case.ts`
- `src/features/doctor/cases/hooks/use-cases.ts`
- `src/features/doctor/cases/hooks/use-create-case-revision.ts`
- `src/features/doctor/cases/hooks/use-create-case.ts`
- `src/features/doctor/cases/hooks/use-restore-case.ts`
- `src/features/doctor/cases/hooks/use-update-case.ts`
- `src/features/doctor/cases/schemas/case.schema.ts`
- `src/features/doctor/cases/types/case.types.ts`
- `src/features/doctor/cases/utils/case-permissions.ts`
- `src/features/doctor/cases/utils/case-query.utils.ts`
- `src/features/doctor/cases/utils/case-status.utils.ts`
- `src/features/doctor/server-answers.test.ts`

## 6. Created files (7)

- `src/features/doctor/cases/case-screens.test.tsx`
- `src/features/doctor/cases/cases.api.test.ts`
- `src/features/doctor/cases/components/case-action-dialog.tsx`
- `src/features/doctor/cases/components/case-boundary.tsx`
- `src/features/doctor/cases/hooks/use-case-mutation.ts`
- `src/features/doctor/cases/utils/case-errors.ts`
- `F4_CASE_MANAGEMENT_AUDIT.md`

## 7. Removed files (2)

- `src/features/doctor/cases/components/delete-draft-dialog.tsx`
- `src/features/doctor/cases/hooks/use-delete-draft-case.ts`

Both were exclusive to the unsupported permanent draft deletion path. The action, adapter method and imports were removed after checking references. File retirement remains separate.

## 8. API compatibility

Paths are relative to `/api/v1`. All operations use the shared credentialed Doctor client. Writes require the existing CSRF header and approved origin. The service requires a Doctor principal. Single-record operations resolve the UUID against that doctor's records. See `app/api/v1/routes/cases.py:76–145`, `app/services/case_service.py:36–155`, `app/repositories/case_repository.py:12–41` and `app/schemas/patient_case.py:10–83`.

| Method and path | Request | Confirmed contract | Frontend |
| --- | --- | --- | --- |
| GET /cases | Query in section 12 | 200 raw CasePage | List, filters and paging |
| POST /cases | Five metadata fields, notes optional | 201 raw draft | Create |
| GET /cases/{id} | No body | 200 raw ClinicalCase including timeline | Boundary, drawer, detail and write preflight |
| PUT /cases/{id} | Four required fields, optional nullable notes | 200 raw updated case | Edit |
| POST /cases/{id}/archive | Required reason | 200 raw archived case | Confirm with reason |
| POST /cases/{id}/restore | No body | 200 raw restored case | Confirm and render returned status |
| POST /cases/{id}/revisions | No body | 201 new linked draft | Confirm and open new UUID |
| PATCH /cases/{id}/status | Only `{"status":"ready_for_analysis"}` | 200 subject to backend readiness, 409 if blocked | Existing F7 adapter only, no manual editor |
| DELETE /cases/{id} | Deprecated | 409 for owned case, no physical removal | No Doctor case deletion call |

Bad input can return 400 or 422. Authentication and CSRF/role failures use 401 or 403. Inaccessible resources return 404 like missing resources. Invalid transitions return 409. The UI uses sanitized messages for these responses, 429, 5xx, timeout, network failure and cancellation. Public field messages come from local validation. No raw error bodies or echoed validation values enter the form.

## 9. Mapping

- `studyDate` is a real YYYY-MM-DD calendar date. `referringClinician` and `facility` are trimmed required single lines of up to 200 and 250 characters. `priority` is routine or urgent. Optional multiline `clinicalNotes` supports 5,000 characters and null. Blank notes become null. No invented patient fields or future-date policy.
- The request whitelist drops owner, ID, reference, status and timestamps. The create schema's optional initialStatus defaults to draft on the server. No lifecycle field is sent by the form.
- The response includes the five metadata fields, `id`, `caseReference`, `status`, `imageCount`, `createdAt`, `updatedAt` and `timeline`. Nullable notes, `archivedAt`, `archivedFromStatus`, `canRestore`, `revisionOfCaseId` and `failureResolution` may be omitted. Failed detail can supply code, message and correction/retry flags. Lists can include explicit nulls. Unknown statuses fail closed. There is no extra data wrapper.
- The server's UUID is the resource key. References are display text. File, analysis, prediction and report identifiers retain their own routes and types.

## 10. Create

C/components/new-case-screen.tsx:25–57,85–123 uses the existing form and optional profile defaults. Save draft opens the returned case overview. Create and continue opens that UUID's clinical workflow. The database service generates identity, reference, owner, timestamps, draft status and the creation event in one transaction. No clinical data, images, consent, diagnoses or predictions are generated.

## 11–12. Listing, search, filters, sorting and paging

`GET /cases` returns `{items,total,page,pageSize,totalPages}`. The screen differentiates loading, failure with retry, no cases and no matches. The drawer retrieves the selected UUID. Each list key includes the complete query. The search stays in component memory and is sent only as the necessary API parameter. A 300 ms debounce and AbortSignal prevent superseded results from taking over. See C/components/cases-screen.tsx:26–49, C/hooks/use-cases.ts:8–18 and C/utils/case-query.utils.ts:8–28.

| Key | Contract |
| --- | --- |
| search | Trimmed, maximum 200. Backend case-insensitive literal substring of reference or facility. No clinician or date filter. |
| status, priority | all or one supported enum value |
| sortBy, sortDirection | caseReference, studyDate, status, priority or updatedAt. asc or desc. Initial updatedAt descending. Server adds an ID tie-breaker. |
| page, pageSize | One-based page. API size 1–100, UI 10/20/50. Offset at most 100,000. Empty data has zero pages. |

Sort, search, filters and page size reset the page. When the server reports a smaller last page the screen requests that page, with page 1 as the empty-list minimum. Archive retains rows in an all-status list. Filtered lists are invalidated. Filters are local to a mounted list and reset on a fresh visit. There is no local filtering over a partial page.

## 13. Detail and edit

`app/(doctor)/doctor/cases/[caseId]/layout.tsx:12–23` keys C/components/case-boundary.tsx by the selected case. Dependent tab content mounts after a valid case response. Malformed IDs are rejected before fetching. Missing and inaccessible cases share a safe state. Cached details never stand in for another ID. The drawer and screen share the detail key.

PUT requires the full study date, clinician, facility and priority. Omitting notes preserves them, explicit null clears them. The edit form captures the original updatedAt and keeps edits after validation or recoverable errors. A fresh GET checks permission and timestamp before PUT. A known mismatch requires reopening the record. A study date or facility change can invalidate approval and return the case to draft. The form warns about reapproval. The server response controls status. Unchanged data can return without a new event.

## 14. Lifecycle matrix

| Case status | View owned case | Edit metadata | Archive | Restore | New revision |
| --- | --- | --- | --- | --- | --- |
| draft | Yes | Yes | Yes | No | No |
| ready_for_analysis | Yes | Yes | Yes | No | No |
| processing | Yes | No | No | No | No |
| completed | Yes | No | Yes | No | Yes |
| failed | Yes | Yes | Yes | No | Yes |
| archived | Yes | No | No | Only with canRestore | Yes |
| Unknown | No | No | No | No | No |

Clinical, uploads and analysis tabs retain the selected case context. Navigation alone grants no write permission. Failed input correction and retry still depend on server failure-resolution flags. Processing links to analysis status, completed to results and failed to review. The existing completed-tab guard restricts result content. Archived cases preserve history even when a completed-only tab is unavailable. No readiness transition follows from a count, progress percentage or case edit.

## 15–17. Archive, restore, revision and retention

C/components/archive-case-dialog.tsx:25–133 identifies the case, requires a nonblank multiline reason up to 500 characters, locks while pending and retains the reason on rejection. The event description contains the reason. Processing and already archived cases cannot be archived. Restore and revision require confirmation. Restore clears archive markers and follows the previous state, with previously ready returning to draft. It does not confer approval.

A revision copies study date, referring clinician, facility, priority and case notes only. It receives its own ID, reference and creation event, with a link back through revisionOfCaseId. The original remains unchanged. No model inputs, additional clinical records, images, supporting files, snapshots, predictions, reports, research approval, consent or diagnosis are inherited. See `app/services/case_service.py:100–155` and C/components/case-details-screen.tsx:208–238.

The backend retains the permanent deletion restriction. The schema and historical foreign keys in `app/models/patient_case.py:14–33`, `app/models/case_event.py`, `app/models/analysis_input_snapshot.py` and `alembic/versions/20261217_0001_initial_schema.py` remain unchanged.

## 18. Timeline and historical integrity

The case DTO embeds events belonging to that case. The repository orders by creation time and ID. The timeline presents newest first, using event UUID, label, status, optional description, actor and timezone-aware occurredAt. Doctor responses do not expose the internal event_type. No separate events endpoint or reconstructed activity. Study date uses a UTC calendar formatter while timestamps use the viewer's local time. See C/components/case-status-timeline.tsx:20–87 and `app/services/case_service.py:20–30,51–60`.

## 19–20. Ownership, privacy, authentication and cache

- `app/services/case_service.py:36–41,61–98` obtains the owner from the authenticated actor. `app/repositories/case_repository.py:12–41` constrains by Doctor and case, restricts listing to the Doctor and loads events for the resulting IDs. Mutating existing cases requests a row lock. Cross-Doctor requests do not reveal whether the case exists.
- `src/lib/api-client.ts:36` is the sole Axios client. F3 owns verification, cancellation and rotation. Only an eligible read can replay once after renewal. Writes never auto-replay. The account abort signal in `src/features/auth/doctor-session.ts:65–77,137–146,188–211` also protects F4 mutation completion. Logout, confirmed expiry and identity change discard protected queries, mutations, notifications and keyed form state.
- `src/features/auth/components/doctor-access-gate.tsx:13,51–62` provides workspace visibility. The archive, restore, revision and preview portals stop rendering while the gate is covered. `app/globals.css:517–521` hides the global Sonner host under a cover, including exit animation. No new refresh or authentication interceptor.
- In-memory query keys include filters and selected IDs. No persistent cache, Web Storage, IndexedDB, custom history state, analytics, debug logs or browser search parameters for case fields. UUIDs necessarily occur in scoped routes and HTTP paths. Reference/facility search necessarily goes to the API as a query parameter. Restrict access logs and avoid retaining search strings at deployment.
- C/hooks/use-case-mutation.ts:20–78 cancels stale detail reads, stores confirmed results and invalidates case list variants, history and dashboard aggregates. Existing-case changes also invalidate clinical data, readiness and reports. Revision success populates a new detail without replacing the original. The timeline is embedded in each response. Auth purge is separate from these targeted updates.

## 21. Transaction safety

Synchronous submission locks supplement disabled buttons. Mutations explicitly disable retries and offline queuing. Only complete, operation-appropriate replies count as success. A failed connection, timeout, cancellation, invalid success body or 5xx may leave the transaction outcome unknown. C/utils/case-errors.ts shows a check-before-resubmitting message. Existing detail is invalidated for reconciliation, and uncertain create/revision requests trigger a safe list read. A timed-out create requires the Doctor to acknowledge checking the list before retry. Revision requires a fresh confirmation. A list read alone cannot prove which request created a row. A validation rejection retains entered data. A conflict prompts reopening the current record.

## 22–23. PostgreSQL and backend changes

All database writes ran on disposable PostgreSQL 18 clusters bound to loopback with generated test-only authentication. The harness checked the server data directory, database name `chd_insight_ai_test` and isolated schema before applying the existing Alembic head. Pytest used `tests/conftest.py:85–138` and its separate test schemas. Browser and direct HTTP checks used an isolated schema, temporary private storage, a disabled research worker and synthetic users. Existing development servers were left running. No development database writes, user credentials, production records or real inference. No backend source, schema, migration, environment file, package or model changes.

Fresh SQLAlchemy sessions after browser use verified exactly two new cases alongside the ten pagination fixtures. They had distinct IDs and references, the same authenticated Doctor, the linked original, expected study date, updated facility and null notes. The original had creation, update, archive and restore events. The revision had its own revision event. Independent counts showed no additional clinical records, diagnoses, consents, model inputs, files, analyses, snapshots, predictions or reports. Testing also forced a check-constraint violation in a disposable transaction and verified the pre-transaction record after rollback. Test processes and temporary resources were shut down and removed.

## 24. Frontend verification

| Check | Result |
| --- | --- |
| Starting suite | 297 passed in 10 files |
| Focused case suite | 65 passed in 3 files, included in the total |
| Final full Vitest suite | 355 passed in 12 files, 58 new tests |
| TypeScript, no emit | Passed |
| ESLint | 0 errors, 5 existing warnings |
| Next.js 16.2.10 production build | Passed with the isolated API configuration and again with normal project configuration |
| Git | Staged and unstaged diff checks passed. No staging, commits or pushes by F4. Backend status clean. |

`C/cases.api.test.ts` uses MSW at the transport boundary. `C/case-screens.test.tsx` uses jsdom, Testing Library, a real QueryClient and test-only spies. Coverage includes contracts, errors, nulls, chronology fields, eligibility for each case action, duplicate submits, stale writes, cancellation, cache isolation, temporarily hidden portals, failed reconciliation and empty final pages. The F2 server-answer tests now use a complete synthetic case shape and UUID. No runtime test fixtures were introduced. Existing F1, F2 and F3 checks remain enabled.

## 25. Backend verification

**25 selected pytest tests passed** in the isolated environment. Selection comprised integration tests `test_cases_api.py`, `test_access_control.py`, `test_clinical_api.py`, `test_database_integrity.py`, `test_auth_api.py`, `test_sessions.py`, the retention/OpenAPI test in `test_portal_contracts.py`, `tests/e2e/test_doctor_workflow.py` and unit tests for permissions and security. The clinical suite includes study-change approval invalidation and documentation-only edits at `tests/integration/test_clinical_api.py:97–119`.

Separate direct HTTP checks against real FastAPI, excluded from pytest counts, verified an empty second-Doctor listing and identical 404 bodies for another Doctor's detail including events, PUT, archive, restore, revision and status requests. Seven invalid or prohibited changes left the original and timeline unchanged, including partial PUT, injected owner, blank archive reason, premature restore/revision, invalid status and permanent deletion. Excess offset returned 422. Synthetic lifecycle fixtures verified processing locks, completed edit restrictions, failed and completed revisions, repeat archive rejection, ready-to-draft restoration and preservation of failed and completed states. These fixtures used no prediction results.

## 26. Browser verification

**21 grouped checks passed** in installed headless Chrome with Playwright against a production Next.js server, real FastAPI and disposable PostgreSQL. The final run supersedes earlier runs. Browser traffic was restricted to the isolated origins. A refresh was delayed to observe the gate and then forwarded unchanged. Zero response bodies were mocked. The development API received no browser test requests.

1. First Doctor sign-in, redirect and authorized list.
2. Required facility validation without submission.
3. Expired create refused once, values retained after renewal.
4. Manual resubmission with double click produced one accepted create.
5. Reload and stable date in America/Los_Angeles.
6. Edit, clear notes, reload and verify the update event.
7. Second server page.
8. Facility search and page reset.
9. Priority and status filters, including zero matches.
10. Server sorting and reference search.
11. Preview drawer to selected full case.
12. Workspace, archive portal and notifications hidden during delayed renewal.
13. Recovered read and confirmed archive with reason.
14. Distinct linked draft and preserved archived original.
15. Restore with updated timeline.
16. Logout clears the other tab and its open archive dialog.
17. Second Doctor sees an empty list.
18. Cross-Doctor direct navigation is denied.
19. Narrow viewport empty state.
20. Malformed edit route blocks the form.
21. No case deletion requests or uncaught page errors.

## 27–28. Failures, limitations and decisions

- Initial temporary PostgreSQL startup held inherited output handles. The verified temporary cluster was stopped and the harness rerun with redirected handles. TypeScript caught a duplicate permission property and lint flagged ref access in an archive callback. Both were corrected and checks rerun. No unresolved F4 test failures.
- No full backend suite, live patient or development data workflow, real inference, end-to-end clinical approval, uploads, predictions, reports, admin workflows, cross-browser matrix or owner manual acceptance. Timeouts and delayed mutation completion were covered with controlled frontend tests. No deliberate network disruption to development services.
- There is no atomic expected-version or idempotency parameter on the verified case routes. Preflight guards known newer edits. A concurrent write between GET and PUT remains possible. Locking orders writes and cannot guarantee stale data detection across clients. A genuinely lost create response still needs human reconciliation. Stronger guarantees would require separately agreed backend contracts.
- Temporary renewal can retain an unsaved form, query data and local state in browser memory while hidden. This avoids data loss on transient outages. Hiding content does not erase memory or protect against a compromised browser. Confirmed session loss or account change clears it. Avoid shared unlocked sessions. The synthetic browser run establishes the observed behavior only.

## 29. Deferred F13 owner checklist

- [ ] Review narrow, tablet and desktop layouts, both themes, reduced motion, zoom, keyboard focus, screen readers and long references/notes.
- [ ] Exercise date-only fields near midnight across timezones, edit conflicts in multiple tabs and a dropped response after commit.
- [ ] Confirm search, status, priority and sort combinations across multiple pages, including archiving the last matching row.
- [ ] Verify direct links, switching accounts, session expiry, back/forward navigation and logout with open drawers, dialogs and unfinished forms.
- [ ] Verify full clinical approval invalidation, image/document retention, consent separation, completed-case history, reports and revisions after later integrations.
- [ ] Review production logging, cache and retention settings with the deployment owner using approved synthetic records.

## 30. F5 handover

**Selected case.** C/constants/case.constants.ts defines the workflow and detail URLs. C/components/new-case-screen.tsx:38–50 passes the returned UUID to the clinical workflow when requested. The case layout resolves its promise params and mounts the keyed boundary. `app/(doctor)/doctor/cases/[caseId]/clinical-data/page.tsx:3–5` passes the same ID to `src/components/routing/doctor-screen-adapters.tsx:13–26`. D/clinical-data/components/clinical-data-screen.tsx:17–24 calls useCase and useClinicalData. Preserve that UUID for saves, uploads and readiness. Never use the reference or a revision's parent ID.

**Routes.** D/clinical-data/api/clinical-data.api.ts:24–56 already uses GET and PUT `/cases/{id}/clinical-data` and preflights permission. D/clinical-data/api/clinical-schema.api.ts:13–19 exposes GET `/clinical-data/schema` and `/clinical-data/history-options`. Adapter availability does not establish form consumption. Verify UI binding, version, options and validation against `app/api/v1/routes/clinical_data.py:69–96` and `app/services/clinical_service.py:266–322`.

**Contract work.**

1. Compare D/clinical-data/types/clinical-data.types.ts:1–65 and D/clinical-data/utils/clinical-form.utils.ts:10–42 with `app/schemas/clinical_data.py:8–123`. PUT takes values, draft or complete mode, optional eligibility and optional rawPayload. The current builder generates both representations. Backend comparison normalizes recognized yes/no, risk spellings and missing values, so uppercase alone does not prove a mismatch. Divergent categories, histories, notes or case IDs can fail. Preserve observation order and supported scalar or repeated numeric measurements, including nulls. Reconcile the UI history sentinel with the literal exclusive `none`, backend vocabulary and history limits 8/8/9.
2. The form normalizer omits empty strings and arrays. Omitted values can preserve previous fields. Explicitly encode deliberate clearing with null or an appropriate empty collection and keep optional rawPayload consistent. See `app/services/clinical_service.py:69–170`. Do not invent a model code for a UI label.
3. GET returns `{data: record | null}`. PUT returns `{data: record, message}`. Update response validation for case identity, timestamps with offsets, values, eligibility, status, completionPercentage and modelFieldCoveragePercentage. The frontend record currently lacks eligibility and the separate model coverage metric. Draft completion and 26-field model coverage are distinct from analysis readiness.
4. Persist singletonPregnancyConfirmed and prenatalFetalCardiacExamConfirmed as separate nullable booleans. The provisional nested payload currently sends two nulls. The backend merges supplied keys from top-level and nested eligibility, rejects disagreement and treats explicit null as clearing. Hydrate previously saved answers, preserve untouched keys, require explicit confirmation and verify reload. See `app/services/clinical_service.py:108–120,203–226` and `tests/integration/test_clinical_api.py:75–96,143 onward`.
5. Keep case notes separate from clinical form notes, additional documentation, Doctor diagnosis, source-record review and research consent. `app/models/clinical_additional_data.py` and `app/services/clinical_service.py:194–231` persist frontend values, form notes, status, schema version and confirmations while preserving unrelated additional_fields. Confirm an approved schema and write route for any additional documentation before adding fields.
6. Changes to mapped inputs or eligibility can append an unverified clinical version and reset the case to draft. Facility or study date changes do likewise where applicable. Documentation-only changes do not independently grant or invalidate approval. See `app/repositories/clinical_repository.py:17–26`, `app/services/case_service.py:83–100` and `app/services/clinical_service.py:214–260`. Keep historical versions and snapshots intact.
7. D/clinical-data/hooks/use-save-clinical-data.ts:25–38 already invalidates clinicalDataQueryKey(id), readiness, case lists and reports. Also refresh CASE_QUERY_KEYS.detail(id) for status and events, plus affected aggregates and history. Retain F3 cancellation and account guards. Never infer readiness, consent or approval from form percentages.
8. Resolve with the ML engineer the approved CARDIUM codes, missing vs negative values, repeated measurement ordering and units, vocabulary/version mapping and the source-review boundary for the 26 model inputs. Preserve the existing preprocessing, 97 transformed features, thresholds and research model. No F5 implementation was started.

## 31. Readiness

- [x] F4 CRUD within the retention policy, server query controls, lifecycle actions and ownership verified.
- [x] F1 mock removal, F2 single client and F3 protection preserved.
- [x] Frontend, selected backend, isolated browser and independent persistence checks completed.
- [x] No backend edits, dependency changes, real patient access, commits or pushes.
- [x] F5 can begin. No F4 blocker remains. F13 owner acceptance stays deferred.
