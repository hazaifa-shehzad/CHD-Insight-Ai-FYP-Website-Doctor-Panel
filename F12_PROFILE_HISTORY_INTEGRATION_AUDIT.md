# F12 - Profile, history and remaining Doctor Portal integration

Date: 2 January 2027. Frontend branch `frontend-redesign`. Nothing is committed.

Short names: `D/` is `src/features/doctor/`. `be:` is the backend repository.

## 1. Executive summary

Profile, password, sessions and history now work from the page to PostgreSQL and back. Older attempts of a case can be opened from the portal. Every module that a Doctor can reach uses real server data.

All automated checks passed. AI predictions in these checks were simulated. No critical blocker was found in the code. One action is needed before use: **restart the backend on port 8000**.

## 2. Confirmed defects and corrections

| Defect | Correction |
|---|---|
| The profile form required title, specialization, licence, institution and phone, and used shorter limits than the server. A Doctor with an empty or long stored value could not save anything. | The form uses the server's limits. Only the name is required. Optional fields can be cleared. |
| Saving sent all seven fields, so an old page could undo a change made in another tab. | The page sends only edited fields, and the server changes only those. |
| A background refresh deleted unsaved profile text. A failed refresh replaced the whole page. | Unsaved text stays in both cases. |
| A failed save showed one general message, and a lost reply was treated as a failure. | The page reads the stored profile and says whether the save arrived. |
| A Doctor with a single name could not save the name fields. | A single name is accepted. The last name is not invented. |
| After a lost reply to a password change, the Doctor did not know which password was valid. | The page checks the session and explains which password to try. |
| Ending a session that had already ended failed, with an error the page did not handle. | It is removed from the list. Other errors appear in the dialog. |
| History said "Search case reference or result", but the server searches reference and facility. | The text is correct. |
| The history dates looked like record dates. They are study dates. | They are labelled "Study date from" and "Study date to". |
| History sent a request for every key and did not cancel old ones. | One request after a short pause. Old requests are cancelled. |
| Filters and page were lost after refresh and Back. | They are in the page address. |
| Failed and running rows opened the case, not their analysis. | They open exactly that analysis. |
| Earlier attempts of a case had no link anywhere. | The Analyses page of a case lists every attempt. |
| Older analysis notifications opened the newest result. | They open the list of attempts, and the Doctor chooses. |
| Completion was shown as 3.846153846153846%. | It is rounded to a whole number. |
| The empty history always said "adjust filters". | No cases and no matches have different messages. |
| An old report page shows the Doctor's current name, while its PDF keeps the old one. | The page now says so. See section 21. |

## 3. Files

**Created**
- `D/analyses/components/analysis-attempts.tsx`
- Tests: `D/profile/profile.test.tsx`, `D/history/history.test.tsx`, `D/analyses/analysis-attempts.test.tsx`, `be:tests/integration/test_profile_history_api.py`
- This document

**Modified, frontend**
- `D/profile`: API, schema, types, utilities, the four hooks and six components
- `D/history`: API, hook, utilities and the screen, search, date, filter and table components; `app/(doctor)/doctor/history/page.tsx`
- `D/cases/components/case-analysis-screen.tsx`, `D/analyses/utils/analysis-status.utils.ts`
- `D/reports/components/report-case-summary.tsx`, `src/components/navigation/doctor-top-bar.tsx`
- `src/features/notifications/utils/get-notification-route.ts`
- Three older tests, `INTEGRATION_PROGRESS.md` and one line of the F11 audit

**Modified, backend**
- `be:app/schemas/profile.py`, `be:app/services/profile_service.py`, `be:app/services/user_service.py`, `be:docs/frontend_integration.md`

**Removed:** none. No migration and no new dependency.

## 4. Profile API

| Request | Purpose |
|---|---|
| `GET /doctor/profile` | Profile and active sessions |
| `PATCH /doctor/profile` | Changes only the fields that are sent. Changed in F12. |
| `POST /doctor/profile/change-password` | `currentPassword`, `newPassword` |
| `DELETE /doctor/profile/sessions/{id}` | Ends one of the Doctor's own sessions |

Older clients that send all fields still work. An empty body, `null` and unknown fields give 422.

## 5. Profile validation

| Field | Required | Most characters |
|---|---|---|
| First name, last name | Yes | 100 each, 200 together |
| Professional title | No | 100 |
| Specialization | No | 150 |
| Medical license number | No | 100 |
| Institution | No | 250 |
| Phone number | No | 40, no fixed format |

- Spaces at the ends are removed. Extra spaces inside names become one.
- Control characters are refused. Urdu, Arabic and other scripts are accepted.
- Email, role, status, password hash and dates cannot be changed here. The server refuses them.
- The new name appears at once on the profile and in the top bar, and then on the dashboard. New PDFs use it. Stored PDFs do not change.

## 6. Password and sessions

- The current password is checked. The new one needs 12 to 128 characters and a matching confirmation. No other rule exists, and none was added.
- A wrong current password does not end the session. Repeated attempts are limited.
- A successful change ends every session on every device, and the Doctor signs in again.
- All three fields are cleared after an attempt is sent. Passwords are not stored in the browser, the query cache or the address.
- The current session cannot be ended from the list. Signing out does that.

## 7. History API

`GET /doctor/cases/history` returns one row per case with its latest analysis: reference, study date, clinician, facility, priority, completion, status, class, model version, analysis ID and dates.

It does not return a score, earlier attempts, a link to an original case, or report information. The page links to the result, the attempts and the reports instead of guessing.

## 8. Integrity of old analyses

- A row opens the analysis ID that the server sent with it. It is never replaced by a newer one.
- CHD and Non-CHD are compared as exact values. A missing result shows its real state and never a class.
- A class without an analysis, or an unknown class, is refused as an invalid reply.
- A failed first attempt stays failed after a successful retry and can still be opened.
- A revision starts without an analysis. An archived case keeps its own result.

## 9. Search, filters and pages

- All filtering, sorting and paging happens on the server, over all cases of the Doctor.
- Search: case reference or facility, up to 200 characters. Status: the six case states.
- Sorting: reference, status, last update. The server also supports creation date, which has no button.
- Pages of 10, 25 or 50. A new filter returns to page 1. A page past the end goes to the last page.
- Unknown values in the address use the default. Dates in the wrong order are explained and not sent.

## 10. Dates and time zones

- Study dates are calendar days without a time zone. Both limits are included.
- Exact times come from the server with their offset and are shown in the browser's time zone.
- Dashboard periods stay in UTC, as decided in F11.
- The organization time zone is an Admin setting. Doctors do not receive it, and no time zone was hard-coded.

## 11. Older notifications

Old analysis notifications do not name their analysis. They now open `/doctor/cases/{id}/analysis`. If the case has more than one attempt, the page lists all of them. Report, feedback, failure and profile links are unchanged. No new notification types were added.

## 12. Search for mock data

No mock records, invented values, false success messages, empty click handlers or test messages were found in the running portal. The one-second waits after uploads check a real upload again after a lost reply. One API client serves the portal. The public contact form has its own small request.

Six unused explainability components and one unused hook remain. No page uses them. They were kept because explainability is postponed, not cancelled.

## 13. Navigation and unsupported controls

Every menu link, the active state, refresh, Back, direct addresses, invalid addresses and a 375 px screen were checked in Chrome. Keyboard use was checked in code and component tests only.

| Feature | State |
|---|---|
| Profile picture, email change, two-factor sign-in, notification settings, account deletion, preferences | Not supported by the backend for Doctors. No control is shown. |
| List and end sessions | Supported and working |
| Location, device and IP of a session | Shown only if recorded, otherwise "Not recorded" |

## 14. Integration matrix

Access is for Doctors only in every row, and records are limited to their owner. Owner acceptance is **open for every row** and belongs to F13.

| Module and page | Main endpoints | Operations | Status | Evidence | Limitation |
|---|---|---|---|---|---|
| Sign-in, session, recovery: `/login`, `/forgot-password` | `/auth/*` | Sign in, renew, sign out, reset | Implemented but partially verified | F2, F3, F12 browser | Email delivery needs a configured provider |
| Dashboard: `/doctor/dashboard` | `GET /doctor/dashboard` | Read by period | Implemented and verified | F11, F12 browser | Days are UTC |
| Cases: `/doctor/cases`, `/new`, `/{id}`, `/edit` | `/cases`, `/cases/{id}` | Create, edit, archive, restore, revise | Implemented and verified | F4, F12 backend | None known |
| Clinical data: `/cases/{id}/clinical-data` | `/cases/{id}/clinical-data` | Save draft, complete | Implemented and verified | F5 | Some codes have no agreed wording |
| Images and documents: `/cases/{id}/uploads`, `/images` | `/cases/{id}/images`, documents | Upload, confirm, replace, remove | Implemented and verified | F6 | Real files open for F13 |
| Review and analysis: `/cases/{id}/review`, `/analysis`, `/analyses/{id}/processing` | `/analyses`, `/cases/{id}/analyses` | Start, follow, retry, list attempts | Implemented but partially verified | F7, F12 browser | Real model run through the portal is open |
| Results: `/analyses/{id}/results`, `/cases/{id}/result` | `GET /analyses/{id}/result` | Read | Implemented but partially verified | F8, F12 browser | No authorized Non-CHD reference case |
| Explainability: `/analyses/{id}/explainability`, no menu link | `GET /explainability/{id}` | None | Deferred by project decision | F8 | The analysis page says it is not available. The case link opens the result |
| Reports: `/doctor/reports`, `/{id}`, `/cases/{id}/reports` | `/reports` | Create, read, download, regenerate | Implemented and verified | F9, F12 backend | No Urdu in PDFs |
| Feedback: `/cases/{id}/feedback` | `/doctor/cases/{id}/feedback` | Read, save | Implemented and verified | F10 | Newest completed analysis only |
| Notifications: `/doctor/notifications` | `/notifications` | Read, mark as read | Implemented and verified | F11, F12 browser | Three event types |
| History: `/doctor/history` | `GET /doctor/cases/history` | Search, filter, sort, page | Implemented and verified | F12 | No score or report column |
| Profile, password, sessions: `/doctor/profile` | `/doctor/profile/*` | Read, edit, change password, end session | Implemented and verified | F12 | Backend restart needed |
| Picture, email change, two-factor, preferences | None | None | Unsupported by current backend | Section 13 | Not shown |
| 3D Heart: `/doctor/heart-atlas` | None, teaching page | View | Implemented and verified | F12 menu check | For learning only, not patient data |

No row requires correction.

## 15. Authentication and privacy

- Another Doctor cannot read a Doctor's profile, history or results. Admin accounts are refused on the Doctor profile and history.
- Changes without the CSRF token are refused.
- After sign-out, expiry or an account change, all Doctor data leaves the page cache. Browser Back shows nothing private.
- No clinical or personal data was found in browser storage.
- A search text is part of the page address, as in Reports since F9. Case references can therefore remain in the browser history of a shared computer.

## 16. Frontend tests

767 tests in 27 files passed. TypeScript had 0 errors. ESLint had 0 errors and 5 known library warnings. The production build succeeded. F12 added 42 tests.

## 17. Backend tests

125 tests passed on an isolated PostgreSQL 18 database. They cover profile, password, sessions, history, users, results, reports, feedback, dashboard, notifications and the worker. The complete backend suite was not run and belongs to F13.

| Required tests | Evidence |
|---|---|
| 1-8 profile | Frontend, backend, browser |
| 9-16 security | Frontend, backend, browser. Session expiry by time: earlier backend tests |
| 17-30 history | Frontend, backend, browser |
| 31-35 remaining integration | Frontend, browser, code search |
| 36 earlier phases | Complete frontend suite, related backend tests |

## 18. Browser checks

58 checks passed in Chrome with the real website and a real FastAPI server on isolated data. Accounts were synthetic and the AI output was simulated.

## 19. PostgreSQL checks

Separate SQL confirmed the saved profile values, unchanged role and status, the password change, the number of open sessions, and the order, class and exact analysis of every history row. The development database was not written to.

## 20. Remaining limitations

- If two tabs edit the same field, the last save wins.
- The profile API has a "last profile update" time that also changes at sign-in. The page does not show it.
- History rows do not show earlier attempts or reports directly. Links lead there.
- On a phone, the history table scrolls sideways.
- Firefox, Safari and screen readers were not tested.
- The limits of section 14 remain.

## 21. Owner decisions

1. Should an old report page show the name from the day of the report? That needs a new database column. Now only the PDF keeps it.
2. Should Doctors get the organization time zone, or do UTC and browser time stay?
3. Is a rule against reusing the same password needed? The server accepts it now.
4. May Doctors change their own name and licence number without Admin approval? They can now.
5. May case references stay in page addresses?
6. Still open from F9: feedback in PDFs, the Doctor's name in PDFs, Urdu text.
7. Still open from F10: contradictory feedback, feedback history, archived feedback, who changes the review status, retention.
8. Still open from F11: archived cases in totals, feedback notifications, retention of old notifications.

## 22. Questions for Hashir

1. Can you provide an authorized Non-CHD reference case with its expected score?
2. Is "Model output score" the right name for the value?
3. Is a score equal to the threshold CHD?
4. What do the coded clinical values mean in words?
5. May a Doctor see the model's historical test metrics, or only its limitations?

## 23. F13 regression handover

Before starting: restart the backend, prepare synthetic Doctor accounts, and use an approved model release.

1. Run the complete backend and frontend suites, TypeScript, ESLint and the build.
2. One full case with genuine model output: create, clinical data, images, documents, review, analysis, result, PDF, feedback, notification, dashboard, history.
3. Repeat with a Non-CHD case, a failed analysis with a retry, a revision, and an archived and restored case.
4. Compare result page, PDF, dashboard and history with PostgreSQL for the same analysis.
5. Accounts: expiry, password change, several tabs, two Doctors, Admin access refused.
6. Interrupted network during each kind of save.
7. Firefox, Safari, a real phone, keyboard only and a screen reader.
8. Password recovery with a real email provider.

Useful starting points: the tests in section 3, `D/server-answers.test.ts`, and the audits F2 to F11.

## 24. Manual acceptance

- [ ] Restart the backend, then change your title and refresh the page.
- [ ] Clear an optional field and save.
- [ ] Change your name, then check the top bar, the dashboard and a new PDF. Open an old PDF.
- [ ] With a test account, change the password while it is signed in on two devices.
- [ ] Search history by reference and by facility. Use the study dates.
- [ ] Open a result from history and press Back.
- [ ] Open "All analyses" of a case that was retried, and open both attempts.
- [ ] Open an archived case from history.
- [ ] Open an older notification.
- [ ] Check profile and history on a phone.

## 25. Final readiness

F12 is complete. No critical blocker is known in the code. F13 can begin after the backend restart. Results with genuine model output, the Non-CHD reference case and owner acceptance are part of F13 and are not claimed here.
