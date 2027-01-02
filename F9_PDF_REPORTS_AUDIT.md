# F9: PDF reports audit

2 January 2027. For the project team and for the developer who starts F10.

Paths: `D` is `src/features/doctor`, `be:` is the backend repository.

## 1. Summary

F9 is complete. A Doctor can make a PDF from a completed analysis, open it, download it, find it in the report list and the case, and make a new version. Older versions stay unchanged.

All report tests used synthetic Doctors, synthetic cases and simulated model output. No PDF in F9 came from real model inference.

The running backend must be restarted before the new screens work (section 15).

## 2. Confirmed defects and corrections

| Defect | Correction |
|---|---|
| "View generated report" opened the report list. | It opens the newest report of the analysis on the page. |
| The case Reports tab was always empty. It searched for the case ID, but the server searches case references. | New optional `caseId` and `analysisId` filters on `GET /reports`. |
| A new PDF copied the current Doctor feedback and diagnoses into a report of an earlier analysis. | PDFs contain saved analysis records only. |
| The PDF printed raw field names, Python lists and ISO dates. It had no page numbers. | Readable labels and dates, tables, header, footer and page numbers. |
| Text outside the PDF font, such as Urdu, was printed as broken characters. | The PDF says that the value cannot be printed and points to the report page. |
| The responsible Doctor was shown as an internal ID. | The Doctor's name is shown. |
| Any file labelled as PDF was accepted. | Status, type, size above zero, PDF start and PDF end are checked. |
| Two fast clicks sent two downloads. | One request is sent. |
| After a lost reply the page only said that it failed, so a second request was the natural next step. | The saved reports are read first (sections 5 and 7). |
| After regeneration the old version stayed open. | The new version opens. |
| Refreshing an open report returned to the list. | Every report has its own address. List filters are in the address too. |
| The report page did not show the score or threshold, and it showed an empty explanation section. | Score, threshold and image count are shown. The explanation is hidden while it is empty. |
| The search box promised a search by report ID. | The text now says case reference. |

## 3. Files

**Frontend, created:** `D/reports/components/analysis-report-action.tsx`, `D/reports/components/reports-empty.tsx`, `D/reports/reports.test.tsx`, this document.

**Frontend, removed:** `D/reports/components/generate-report-button.tsx`, replaced by `analysis-report-action.tsx`.

**Frontend, changed:**
- `D/reports`: API, types, constants, hooks, `report.utils.ts` and most components
- `D/results/components`: `result-actions.tsx`, `result-screen.tsx`
- `D/case-files/utils/download-private-file.ts`
- `src/components/routing/doctor-screen-adapters.tsx`
- `app/(doctor)/doctor/reports/page.tsx`, `app/(doctor)/doctor/cases/[caseId]/reports/page.tsx`
- Tests: `server-answers.test.ts`, `clinical-contract.test.ts`, `api-client.test.ts`
- `INTEGRATION_PROGRESS.md`

**Backend, created:** `tests/integration/test_report_pdf_api.py`.

**Backend, changed:** `app/services/pdf_generator.py`, `app/services/report_service.py`, `app/schemas/report.py`, `app/repositories/report_repository.py`, `docs/frontend_integration.md`.

No migration, dependency, model, threshold, preprocessing or Admin Panel change.

## 4. Report API

| Call | Behaviour |
|---|---|
| `GET /reports` | The Doctor's own reports. Filters: `caseId`, `analysisId`, `search` (case reference), `status`, `dateRange`, `result`, `modelVersion`, `sort`, `page`, `pageSize` (up to 100). |
| `POST /reports` with `analysisId` | 201 for a new report, 200 for the newest existing one. 409 when the analysis is not complete. 503 when the PDF could not be made or the existing file is damaged. |
| `GET /reports/{id}` | One finished report. 409 when it was not finished. |
| `POST /reports/{id}/regenerate` with `reason` | 201 with a new version. The server needs a reason that is not blank. The form asks for at least 8 characters. |
| `GET /reports/{id}/download` | The PDF. 503 when the file is missing or changed. |

Another Doctor gets 404 on every call for a single report and never sees it in the list.

## 5. Generation and reuse

1. The result page looks for a report of this exact analysis.
2. If one exists, it offers "View generated report". If none exists, it offers "Generate report".
3. The reply must belong to this analysis, and its case, versions, class, score and threshold must agree. Otherwise it is refused.
4. A POST is never repeated automatically. After an unclear failure the page reads the saved reports again. "Generate report" returns only when the server shows that no report exists. If that reading also fails, only "Check for a report again" is offered.

The server locks the analysis, so two requests at the same time give one report.

## 6. Download security

- The request uses the signed-in API client. The path is built from a checked UUID, never from a link in a reply.
- The server checks ownership, storage location and SHA-256 before it sends a file.
- Headers: `no-store`, `nosniff`, attachment.
- The file name is `CHD-report-<report id>.pdf`. It has no patient, Doctor or case data.
- The object URL is released after use. Nothing is written to browser storage.
- An expired session is renewed once. After sign-out the file is dropped.
- The F6 size check still applies to case files. Reports have no size in the reply, so their content is checked instead.

## 7. Regeneration

The existing policy is unchanged: each accepted request makes the next version from the same analysis, and the old PDF is kept.

Before sending, the page reads the newest version number. After an unclear failure it looks for a higher number. It opens that version, says that nothing was saved, or offers only a check. If the same Doctor makes a version in another tab at the same moment, that version can be the one that opens.

Regeneration also recovers from a missing or damaged PDF.

## 8. Historical integrity

- Clinical values, image references, threshold and preprocessing versions come from the saved snapshot. The model comes from the release linked to the analysis.
- A case with a completed analysis cannot be edited. Changes need a revision, which is a new case without reports.
- Tested: after new feedback, a revision, a regeneration and archiving, the first PDF was still identical byte for byte.
- PDFs that were made before F9 are not touched. They keep the old layout and may contain feedback or diagnoses from that time.
- The report page shows the current case status and the Doctor's current name. The PDF keeps the name from when it was made.

## 9. Prediction and threshold

- The class comes from the server. CHD stays CHD and Non-CHD stays Non-CHD. The page only checks that it agrees with the score and threshold.
- A missing or contradicting prediction gives an error, never a default class.
- The PDF uses the same rounding as `formatModelScore`. A score of 0.93499999 is not shown as 0.9350.
- The page and the PDF say that the score is not a percentage chance, a confidence level or a measure of severity.

## 10. PDF content and visual check

Content: report reference and version, dates in UTC, case reference, study date, analysis reference, responsible Doctor, referring clinician, facility, class, score, threshold, image count, clinical values used, fields not recorded, image references, model versions and limitations.

Codes such as tobacco use are printed as "Source code 0", because their meaning is not confirmed.

Pages were turned into images and checked: the old layout, CHD, Non-CHD, and a worst case with 64 images, very long words, HTML-like text and Urdu. Result: A4, no clipped or overlapping text, no blank pages, correct page numbers.

## 11. Test results

| Check | Result |
|---|---|
| Frontend tests | 639 passed in 21 files, 50 of them new report tests |
| TypeScript | 0 errors |
| ESLint | 0 errors, 5 earlier warnings |
| Production build | Succeeded |
| Related backend tests | 63 passed, 10 of them new, on isolated PostgreSQL and temporary storage |

The full backend suite was not run. It belongs to F13.

## 12. Browser verification

Real Next.js pages and a real FastAPI server on a separate port, with an isolated database. 37 checks passed in the final runs. The list scenario was repeated after a mistake in the test script was corrected.

Covered: double click, CHD, Non-CHD, zero score, download, refresh, back and forward, lost reply for generation and regeneration, damaged file, web page disguised as PDF, renewed and ended session, paging, filters, search, case tab, revision, archived case, unknown report, second Doctor, 375 px width and browser storage.

## 13. Database and storage

At the end the test database had 19 report rows and the storage had 19 PDF files. Size and SHA-256 matched for 18. The other file was damaged on purpose by the test.

## 14. Real and simulated

Real: API, database, storage, PDF creation, browser and download. Simulated: every prediction. Making a report from a genuine model result is still open for F13.

## 15. Limitations and owner actions

- **Restart the backend.** The server on port 8000 still runs the old code and refuses the new filters. Until then the result page cannot find reports and the case tab shows an error.
- Urdu and other scripts outside Western European text cannot be printed in the PDF. This needs an approved font and text shaping support.
- If a request times out while the server is still working, a second regeneration can make one extra version. Nothing is overwritten.
- The PDF uses the brand name as text. The backend has no approved logo file.

## 16. Questions for the owner

1. New PDFs no longer contain Doctor feedback or diagnoses. Is that right for the project?
2. May the Doctor's full name appear in the PDF?
3. Is Urdu text needed in the PDF?
4. Still open from F8: the meaning of coded clinical values, and a Non-CHD reference case.

## 17. Manual acceptance for F13

- [ ] Make a report from a real completed analysis and compare page, PDF and result.
- [ ] Repeat with a real Non-CHD result.
- [ ] Open the PDF in Adobe Reader, Edge and on a phone, and print it.
- [ ] Press "View generated report" and check the analysis reference.
- [ ] Regenerate, then download both versions.
- [ ] Open the Reports tab of a case, a revision and an archived case.
- [ ] Sign in as a second Doctor and open the address of the first Doctor's report.
- [ ] Download a report from an Admin account and confirm that it still works.

## 18. F10 handover: Doctor feedback

- Start from `D/feedback`, `app/(doctor)/doctor/cases/[caseId]/feedback/page.tsx` and `be:app/services/feedback_service.py`.
- `GET` and `PUT /doctor/cases/{caseId}/feedback`. The body has `caseId`, `status`, and optional `clinicalLabel` and `comments` (up to 5000 characters).
- The server attaches feedback to the newest completed analysis of the case. The reply has no analysis ID, so the page cannot check which analysis it belongs to.
- A second PUT changes the same record and sets its review status back to new.
- The page uses `CaseCompletedTab`, which shows its content only for status `completed`. Check what an archived case should show.
- Feedback is not a diagnosis and must not change a prediction or a report. Reports no longer contain it, so F10 does not need to refresh report data.
- For an unclear save, use `uncertainWrite` and read the feedback again.
