# F8 audit: AI prediction results

Date: 2 January 2027. Nothing was committed.

`D/` means `src/features/doctor/`. `be:` means `C:\Users\HP\Desktop\BackendCHDinsightAi\CHD-Insight-AI-Backend`. Scores in this report are test values unless stated otherwise. No patient data was used.

## 1. Summary

F8 is complete. A doctor can open the result of one exact analysis and see the saved class, model score, threshold, model version, time and the data that was used. Running, failed, missing or damaged results never show a class. No backend application code changed; one backend test file was added.

## 2. Confirmed defects and corrections

| # | Defect | Correction |
|---|---|---|
| 1 | The score and threshold were never shown | `D/results/components/prediction-result-card.tsx:19` |
| 2 | The disclaimer saved with the result was ignored | Shown first, then the product's own text: `D/results/components/result-disclaimer.tsx:4` |
| 3 | The headings were "CHD pattern detected" and "No CHD pattern detected", with a green tick for the second | Exact labels "CHD" and "Non-CHD". A neutral icon, because Non-CHD does not rule out disease |
| 4 | Every problem gave the same message | Separate messages for running, failed, cancelled, not found, unreachable and not verified: `D/results/components/result-message.tsx:63`, `:85` |
| 5 | An archived case hid its saved result | The Results tab now asks for the analyses, not the case status: `D/results/components/case-result-screen.tsx:18` |
| 6 | After a newer failed attempt, the page said there was no finished analysis | It reports the failure and links to the earlier result |
| 7 | History opened the case's latest result, not the analysis in its row | Opens the exact analysis: `D/history/components/history-table-columns.tsx` |
| 8 | The dashboard read a `confidence` value that the server does not send, and would have shown it as a percentage | Reads `predictionScore`, under "Model score" |
| 9 | The dashboard chart said "Chd" and "Non Chd" in one colour | Exact class keys, labels and colours: `D/dashboard/components/prediction-distribution-chart.tsx` |
| 10 | "View explainability" was the main button, and the case had an Explainability tab | Both hidden. Old case links open the result |
| 11 | The data used for the result was not shown | `D/results/components/result-inputs.tsx:19` |
| 12 | The result disappeared and reloaded whenever the window regained focus | It stays visible while it is checked again. A failed check replaces it |
| 13 | The report page had a "Confidence" percentage | Removed. The rest of reports belongs to F9 |
| 14 | The requesting user's internal ID was shown | Removed |

## 3. Files

**Created**

- `D/results/components/`: `result-message.tsx`, `result-inputs.tsx`, `result-disclosure.tsx`
- `D/results/results.test.tsx`
- `be:tests/integration/test_prediction_results_api.py`
- `F8_PREDICTION_RESULTS_AUDIT.md`

**Modified**

- `D/results/`: `api/results.api.ts`, `constants/result.constants.ts`, `hooks/use-analysis-result.ts`, `types/result.types.ts`, `utils/result.utils.ts`
- `D/results/components/`: `case-result-screen.tsx`, `prediction-result-card.tsx`, `result-actions.tsx`, `result-disclaimer.tsx`, `result-screen.tsx`, `result-technical-details.tsx`
- `D/dashboard/`: `api/dashboard.api.ts`, `components/prediction-distribution-chart.tsx`, `components/recent-cases-table.tsx`, `constants/dashboard.constants.ts`, `types/dashboard.types.ts`, `utils/dashboard.utils.ts`
- `D/history/`: `api/history.api.ts`, `components/history-table-columns.tsx`
- `D/reports/`: `components/report-prediction-summary.tsx`, `types/report.types.ts`
- `D/analyses/hooks/use-latest-completed-analysis.ts`, `D/cases/components/case-record-navigation.tsx`, `D/server-answers.test.ts`
- `src/components/routing/doctor-screen-adapters.tsx`
- `app/(doctor)/doctor/cases/[caseId]/result/page.tsx` and `explainability/page.tsx`
- `INTEGRATION_PROGRESS.md`

**Removed:** no files. Unused code for the old case lookup and labels was removed inside the files above.

The four backend files that Git shows as modified are F7's changes.

## 4. API contracts

| Request | Use | Notes |
|---|---|---|
| `GET /analyses/{id}` | First check | Must be `COMPLETED` and match the case |
| `GET /analyses/{id}/result` | The prediction | 200; 409 if not completed; 404 for another doctor; 401 signed out |
| `GET /cases/{id}/analyses` | Results tab | Newest attempt first |
| `GET /doctor/cases/history` | History rows | `predictionResult` and `analysisId` come from the same attempt |
| `GET /doctor/dashboard` | Dashboard | `prediction` and `predictionScore` are both given or both absent |

Sources: `be:app/api/v1/routes/results.py`, `be:app/schemas/prediction_result.py`, `be:app/services/prediction_service.py`. The frontend schema is `D/results/api/results.api.ts:6`.

The result has no field for the number of images. The page counts the image IDs in the saved input record.

## 5. Classification mapping

| Saved in the database | Result API | History | Dashboard row | Dashboard chart | Shown |
|---|---|---|---|---|---|
| `CHD` | `CHD` | `chd` | `chd` | `CHD` | CHD |
| `Non_CHD` | `NON_CHD` | `non_chd` | `non-chd` | `Non_CHD` | Non-CHD |

Every mapping is an exact lookup. An unknown or missing class is refused. The browser never works out a class: it only refuses a reply whose class contradicts its own score and threshold, as the backend and database also do.

Backend services turn every value other than `CHD` into `NON_CHD`. This is safe today because the database accepts only the two values. It was not changed.

## 6. Score interpretation

- The class is CHD when the score is equal to or above the threshold.
- The score is the model's output from 0 to 1. The release notes say it is not calibrated clinical risk.
- The page calls it "Model output score" and says it is not a percentage chance, confidence or severity.
- Four decimals are shown. If rounding would make a score look equal to the threshold, 0 or 1, the full number is shown.
- Processing time runs from the start of processing to completion. It does not include waiting time.

## 7. Historical integrity

- The address holds the analysis ID. A newer analysis never takes its place.
- The result must match the analysis, case, case reference, input record, preparation version and both times (`D/results/hooks/use-analysis-result.ts:17`).
- Threshold, score and disclaimer come from the saved prediction. Model name and version come from the release linked to that analysis.
- Clinical values come from the saved input record, never from the current form.
- An image is shown only if its ID is the one that was used. An image that has left the case is named "No longer available to view".
- A revision is a separate case and starts without a result.

## 8. Authentication and privacy

Existing sign-in, session refresh and request client are reused. Results are not kept after the page closes and nothing is written to browser storage. Another doctor gets "Result not found", which does not reveal whether it exists. Server error text is not shown.

## 9. Explainability

Not implemented, as agreed. The backend answers `available: false`. The page at `/doctor/analyses/{id}/explainability` remains and says that nothing is available, but no result or case page links to it. Older unused explainability components remain in `D/explainability/components` and are not shown anywhere.

## 10. Tests

| Check | Result |
|---|---|
| Full frontend suite | 589 passed in 20 files (548 after F7) |
| TypeScript | 0 errors |
| ESLint | 0 errors, 5 older warnings |
| Production build | Succeeded |
| New backend result tests | 5 passed |
| Related backend tests, including those 5 | 61 passed |
| Browser checks | 29 passed |

The full backend suite was not rerun, because no backend application code changed. F7 last passed it with 308 tests.

**Browser:** real Chrome, the development frontend, the real FastAPI application and an isolated PostgreSQL database. Checks covered both classes, a zero score, a score equal to the threshold and one just below it, reload, retry attempts, failed, queued, archived, revised and unanalysed cases, history, dashboard, lost connection, a reply without a class, sign-out, another doctor and a 375 px screen.

The dashboard chart fix came after the browser run. It is covered by a frontend test and a backend test of the class names, not by the browser.

**Two events during testing**

- One modified-reply check crashed the browser page. The script had fetched that reply from the wrong port, so one read request with a test cookie reached the development backend. It changed nothing. The corrected check passed and the crash did not return, but its exact cause was not found.
- A separate check showed that repeated 401 replies do not cause a loop.

## 11. Real and simulated verification

| | Status |
|---|---|
| Real CHD inference | Verified in F7 with the authorized reference case. Not repeated |
| Real Non-CHD inference | **Not verified.** No authorized Non-CHD reference case is available |
| F8 predictions | Simulated model output, saved by the real worker into real PostgreSQL and read through the real API |
| Invalid replies | Simulated |

## 12. Remaining limitations

- There is no authorized way to view an image that was removed from a case.
- The result does not include the image preparation version. It is in the analysis record but not shown.
- Coded clinical values without a confirmed meaning are shown as "Source code N".
- The product has one light theme, so dark mode was not tested.
- Firefox, Safari, real phones and screen readers were not tested.

## 13. Questions for Hashir

1. Can you provide an authorized Non-CHD reference case with its expected score?
2. Is "Model output score" the right name for the value?
3. Is it correct that a score equal to the threshold is CHD?
4. What do the coded clinical values mean, so they can be shown in words?
5. May a doctor see the historical test metrics of the model, or only the limitations?

## 14. Manual acceptance for F13

- [ ] Run an approved case and compare the page with the saved result.
- [ ] Ask a clinician whether the Non-CHD wording could be read as "healthy".
- [ ] Open an old result from History after a retry.
- [ ] Open the result of an archived case.
- [ ] Sign in as another doctor and try the same address.
- [ ] Check the page on a phone, in Firefox and Safari, by keyboard and with a screen reader.

## 15. F9 handover: PDF reports

- Start from `D/reports/` and `be:app/api/v1/routes/reports.py:59-96`.
- `POST /reports` takes `analysisId`. It returns 201 for a new report and 200 for an existing one.
- Create a report only for the analysis on the page, and check that the reply has the same `analysisId`.
- `predictionSummary` has `predictionScore` and `selectedThreshold`. The frontend type and schema do not read them yet. Use `formatModelScore` in `D/results/utils/result.utils.ts:5`.
- Use the wording of sections 5 and 6. Do not add a confidence value.
- "View generated report" opens the report list. It should open the report of this analysis.
- The report page still has an explainability section. Hide it while `narrative` is empty.
- Download the PDF with the private download method from F6, `D/case-files/utils/download-private-file.ts`. The report size is not in the reply, so that check needs a small change.
- Reports of older analyses must keep their own values.
