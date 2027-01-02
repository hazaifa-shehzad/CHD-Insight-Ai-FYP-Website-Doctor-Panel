# F10: Doctor feedback audit

2 January 2027. For the project team and for the developer who starts F11.

Paths: `D` is `src/features/doctor`, `be:` is the backend repository.

## 1. Summary

F10 is complete. A Doctor can open a completed result, record an assessment of it, save it, see it again after a refresh or a new sign-in, and update it. Feedback is tied to one exact analysis, and the server refuses a save that was written for another one.

All tests used synthetic Doctors, synthetic cases and simulated model output. The running backend must be restarted before feedback can be saved (section 17).

## 2. Confirmed defects and corrections

| Defect | Correction |
|---|---|
| The form sent only the case. If a newer analysis finished while the form was open, the feedback was saved for that newer analysis. | The request names the analysis. The server checks it inside the saving transaction and refuses with 409 if it is not the newest completed one. |
| "Submit feedback" on an older result opened the form of the newest analysis. | The link carries the analysis. The page explains that feedback is closed for an older one. |
| Two tabs could overwrite each other without a warning. | The request names the saved version that was on screen. The server refuses a stale one, and the Doctor chooses which version to continue with. |
| A background refresh replaced text that was not saved yet. | Typed text stays until the Doctor saves, resets or chooses another version. |
| A lost reply was shown as a failure, although the feedback could be saved. | The saved feedback is read and compared. Success is shown only when analysis and values match. |
| Two fast clicks could send two requests. | One request is sent. |
| The form allowed 1,200 characters, the server 5,000. | Both allow 5,000. Too long text is kept and explained, not cut off. |
| Characters that the server refuses were found only after sending. | They are checked in the form too. |
| Feedback of archived cases was hidden, but the server still accepted changes. | Saved feedback is shown as read-only, and the server refuses changes until the case is restored. |
| Replies were not fully checked. | Case, analysis, prediction, status, label, dates and saved values are checked. |
| After saving, the label and comment were not shown. | Both are shown. |
| The label was called "Final clinical label", which reads like a diagnosis. | It is called "Your clinical label", with a note that it is not a confirmed diagnosis. |

## 3. Files

**Frontend, changed:** all files in `D/feedback` except `components/feedback-form-skeleton.tsx` and `components/feedback-status-options.tsx`; `D/results/components/result-actions.tsx`; `D/server-answers.test.ts`; `app/(doctor)/doctor/cases/[caseId]/feedback/page.tsx`; `INTEGRATION_PROGRESS.md`.

**Frontend, created:** `D/feedback/feedback.test.tsx` and this file.

**Frontend, removed:** `D/cases/components/case-completed-tab.tsx`. Only the feedback page used it, and it hid archived feedback. The page now relies on the server's answer.

**Backend, changed:** `be:app/schemas/feedback.py`, `be:app/services/feedback_service.py`, `be:app/api/v1/routes/feedback.py`, `be:docs/frontend_integration.md`.

**Backend, created:** `be:tests/integration/test_feedback_integrity_api.py`.

No migration, dependency, model, threshold or environment file was changed.

## 4. API contract

`GET /api/v1/doctor/cases/{caseId}/feedback` returns the newest completed analysis and this Doctor's feedback on it:
`caseId`, `analysisId` (new), `caseReference`, `predictionLabel`, `analysisCompletedAt`, `modelVersion`, `existingFeedback` (or null).

`PUT` on the same address creates or updates, and returns the saved record with `analysisId`.

| Field | Meaning |
|---|---|
| `caseId` | Must equal the case in the address. |
| `status` | Required. |
| `clinicalLabel`, `comments` | Optional. Null clears the value. Comments are trimmed, and a blank comment becomes null. |
| `analysisId` (new) | Optional. 409 if it is not the newest completed analysis. |
| `expectedUpdatedAt` (new) | Optional. The `updatedAt` that was on screen, or null if there was none. 409 if the saved version is different. |

The new fields are optional, so older clients keep working, but without this protection. The website always sends both.

Answers: 401 not signed in, 403 not a Doctor or a failed request check, 404 not the Doctor's case or no completed analysis, 409 archived, other analysis or other version, 422 invalid values.

## 5. Status and label mapping

| On screen | Sent |
|---|---|
| Consistent with clinical review | `consistent` |
| Inconsistent with clinical review | `inconsistent` |
| Requires further review | `needs_review` |
| Non-CHD / CHD / Uncertain | `non_chd` / `chd` / `uncertain` |
| Not specified | null |

Nothing is selected in advance. A missing answer is never stored as a negative one. Combinations such as "Consistent" with a label that differs from the AI result are accepted, because no documented rule forbids them (section 16).

## 6. Analysis association

- The existing documented policy is kept: feedback is for the newest completed analysis of a case (`be:docs/frontend_integration.md`).
- The server locks the case, finds that analysis and compares it with the one in the request, in the same transaction.
- If a newer analysis finishes while a Doctor is writing, the text stays on screen and cannot be sent to the newer one.
- After a failed attempt and a retry, feedback belongs to the completed attempt.
- A completed case is locked, so the API does not create a second completed analysis on it. Older data can hold several. This was tested with synthetic rows.
- A revision is a separate case. It has no feedback until its own analysis is complete.

## 7. Update behaviour

- There is one record per analysis and Doctor. An update changes that record. Earlier text is not kept.
- Two first saves at the same moment give one record and one 409.
- After a network failure, a timeout, 500 or 503 the website reads the saved feedback:
  - same values for the same analysis: shown as saved;
  - nothing changed: "not saved", and the Doctor may try again;
  - the read fails too: the outcome is unknown, and the only action is to check again.
- Nothing is sent again automatically. If access is renewed during a save, the page says so and keeps the text.

| State of the case | Feedback page |
|---|---|
| Draft, waiting, queued, processing, failed, new revision | "Not available yet", if there is no completed analysis |
| Completed | Form, or saved feedback with "Edit" |
| Archived | Read-only |
| Restored | Editable again |
| Older analysis | Closed, with links to the newest one and back to the result |

## 8. Administrative review

- The database has a review status for internal use. Every Doctor save sets it back to `new` and clears the review dates. This existed before F10 and is now tested.
- A Doctor cannot send or see that status.
- Admin endpoints can list and read feedback. They are unchanged, and their tests pass.
- No endpoint changes the review status. The separate Admin Panel was not modified.

## 9. Separation from diagnosis, consent and training

Saving feedback does not create or change a diagnosis, research consent, source approval, clinical data, snapshot, prediction or report. A backend test compares all of these tables before and after saving. Nothing in the project uses feedback for training, and F10 did not add any.

## 10. Historical preservation

Prediction, score, threshold and saved inputs stay the same after saving and updating. A PDF that was made before the feedback is byte for byte the same afterwards. PDFs do not contain feedback (decided in F9).

## 11. Authentication and privacy

- The shared API client, sign-in and request protection are used. There is no second client.
- Another Doctor gets 404, and a signed-out user gets 401.
- A reply that arrives after the account changed is ignored. Feedback data is removed on sign-out.
- When the session has ended, the page is replaced by the sign-in message. The unsaved text is lost in that case, because it is never stored in the browser.
- Comments are not logged and not kept in localStorage or sessionStorage.
- The comment field asks Doctors to leave out identifying details. The server does not detect names.

## 12. Test results

| Check | Result |
|---|---|
| Frontend tests | 677 passed in 22 files, 38 of them new |
| TypeScript | 0 errors |
| ESLint | 0 errors, 5 older warnings |
| Production build | Succeeded |
| Related backend tests | 77 passed, 6 of them new |

The backend tests used a separate PostgreSQL database with the name `chd_insight_ai_test`. The full backend suite belongs to F13 and was not run.

## 13. Browser and database verification

34 checks passed in Chrome with the real website and a real FastAPI backend on isolated storage. They covered opening from a result, a double click, save, refresh, update, clearing, switching cases, new sign-in, lost replies, an unknown outcome, expired and ended sessions, two tabs, a newer analysis, older results, retry, draft, failed, revised and archived cases, another Doctor, 375 px width and browser storage.

The saved rows were read from PostgreSQL separately from the page. They held one record, the correct analysis, the sent values and the review status `new`.

## 14. Coverage of the required tests

| Evidence | Required tests |
|---|---|
| Frontend tests | 1–16, 18, 20, 21 |
| Backend tests | 1–10, 13–19, 22–25 |
| Browser | 1–4, 6, 7, 10–21, 23–25 |

Numbers follow section 15 of the task. Account switching was tested with a replaced account signal and with a second Doctor in a separate browser session.

## 15. Remaining limitations

- Earlier versions of a feedback record are not kept.
- Feedback on an older completed analysis can no longer be opened or changed by the Doctor. The record stays in the database.
- Clients that leave out the two new fields can still overwrite a newer version.
- Feedback produces no notification and no dashboard number.
- Real model output was not used in F10.

## 16. Owner decisions

1. Should a contradiction be refused or need a comment, for example "Consistent" with a label that differs from the AI result? Now it is accepted.
2. Is a history of feedback changes needed? Now an update replaces the earlier text.
3. Is read-only feedback on archived cases correct? It follows the existing rule that archived cases are read-only.
4. Who may change the internal review status, and where? There is no endpoint for it.
5. How long must feedback be kept? No rule was found, and none was added.

## 17. Owner actions and F13 acceptance

Before use, restart the backend on port 8000. The old process refuses the two new fields with 422.

For F13, with approved test accounts:

1. Save feedback from a result, refresh, sign in again and compare the values.
2. Update it, clear the comment and check the Admin list.
3. Open the same case in two tabs and save in both.
4. Archive and restore a case with feedback.
5. Check that the result and an older PDF are unchanged.
6. Run the full frontend and backend suites.

## 18. F11 handover: dashboard and notifications

- Start with `D/dashboard`, `src/features/notifications` and their backend services.
- The notification type for a feedback request exists in the website and leads to the feedback page of the case. The backend does not create such notifications. The same is true for the "new Doctor feedback" type.
- The dashboard has no feedback number. Do not show one without a value from the server.
- Link to feedback with `/doctor/cases/{caseId}/feedback?analysis={analysisId}` if the analysis is known.
- The feedback query key is `["doctor", "feedback", caseId]`. Saving feedback refreshes only this query.
