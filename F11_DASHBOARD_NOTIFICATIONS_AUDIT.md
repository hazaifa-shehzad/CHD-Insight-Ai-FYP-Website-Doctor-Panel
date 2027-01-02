# F11: Dashboard and notifications audit

2 January 2027. For the project team and for the developer who starts F12.

Paths: `D` is `src/features/doctor/dashboard`, `N` is `src/features/notifications`, `be:` is the backend repository.

## 1. Summary

F11 is complete. The Doctor dashboard and the notifications show only data from the server, limited to the signed-in Doctor. No sample numbers, charts or notifications were found in the running code. The defects were in how real data was counted, shown and linked.

All tests used synthetic Doctors, synthetic cases and simulated model output. The backend must be restarted before exact notification links work (section 17).

## 2. Confirmed defects and corrections

**Dashboard**

| Defect | Correction |
|---|---|
| Large totals were rounded, for example 1,234 as "1.2K". | The exact number is shown. |
| The trend left out days without new cases and joined distant days with a line. | The server returns every UTC day of the period. |
| A failed refresh replaced the whole dashboard with an error page. | The last numbers stay, with their time and a message. |
| After a failed refresh the AI service still looked operational. | The status becomes "Unknown". "Offline" is used only when the server says so. |
| A missing latency was called "Unavailable", which reads like a fault. | "Not measured". |
| Weeks of pregnancy below 16 or above 40 were drawn at 16 or 40. | The scale covers 10 to 42, the limits of the clinical form. Cases without one usable week are counted in a note. |
| If only one class existed, the other class was missing from the chart. | Both are shown, with a real zero. |
| The period filter was locked while loading. | It can be changed at once. Old requests are cancelled, and earlier numbers are dimmed until the new ones arrive. |
| "CHD cases" could be read as confirmed diagnoses. | "CHD predictions" and "Non-CHD predictions". |
| A recent prediction could not be opened directly. | It opens the analysis that it belongs to. |
| An empty period asked the Doctor to try another search. | It says that no cases were created. |
| On phones a long case reference pushed the open button off the card. | The reference wraps. |
| Most fields of the reply were not checked. | Counts, dates, statuses, classes, scores and identifiers are checked. |

**Notifications**

| Defect | Correction |
|---|---|
| An analysis notification named only the case, so an older one opened the newest result. | New notifications name the analysis and open exactly that one. |
| If the count could not be read, the menu said "0 unread". | It says that the count is unavailable. |
| Marking one as read lowered the number by calculation, even if it was already read elsewhere. | The count is read from the server again. |
| "Mark all read" showed zero even if a new notification had just arrived. | The same. |
| A reply after an account change could write a count for the next account. | It is ignored. |
| Notifications did not say which case they belong to. | The case reference is shown. |
| The screen was prepared to show a case status that was guessed from the notification type. | Removed. |
| The closed menu read its list every minute. | The list is read only while it is open. |
| Filters offered types that the server never creates. | Removed from the filter. Stored records of these types still appear under "All". |
| The last page of a filtered list could become empty and stay open. | The page returns to the last existing one. |
| Types and identifiers were not checked before links were built. | They are checked. Text from a notification is never used as an address. |

## 3. Files

**Frontend, changed:** `D` (api, hook, types, utils and all components except the skeleton and quick actions), `N` (api, hooks, types, utils, constants and nine components), `INTEGRATION_PROGRESS.md`.

**Frontend, created:** `D/dashboard.test.tsx`, `N/notifications.test.tsx`, `N/hooks/use-read-mutation.ts`, this file.

**Backend, changed:** `be:app/schemas/dashboard.py`, `be:app/schemas/notification.py`, `be:app/services/dashboard_service.py`, `be:app/services/notification_service.py`, `be:app/services/analysis_jobs.py`, `be:app/repositories/notification_repository.py`, `be:docs/frontend_integration.md`.

**Backend, created:** `be:tests/integration/test_dashboard_notifications_api.py`.

**Removed:** none. No migration, dependency, model, threshold or environment file was changed.

## 4. Dashboard API

`GET /api/v1/doctor/dashboard?range=7d|30d|90d|1y`. The default is `30d`, and another value gives 422. Only for Doctors.

Changes in the reply, both additive:

- `caseTrend` holds every UTC day of the period, or is empty if there are no cases.
- `recentCases[].analysisId` is the analysis of the returned prediction, otherwise null.

`changePercentage` and `latencyMs` are always null, because the server does not calculate or measure them. They are not replaced by zero.

## 5. Metric definitions

All counts cover the Doctor's own cases that were created in the period.

| Metric | Meaning |
|---|---|
| Total cases | All cases, including archived cases and revisions. A revision is its own case. |
| CHD predictions, Non-CHD predictions | Cases by the class of their newest completed analysis. Several attempts of a case count once. |
| Pending cases | Draft, ready for analysis or processing. |
| Case workflow status | All cases by status. The bars add up to the total. |

- Failed analyses are never counted as completed, and a case without a result is in neither class.
- An archived case with a result still counts in its class.
- The server has no metrics for reports, failed analyses or feedback on this dashboard, so none are shown. Failed cases are visible in the workflow chart.

## 6. Charts

| Chart | Source and rule |
|---|---|
| Case trend | `caseTrend`, by creation day in UTC |
| Prediction distribution | `predictionDistribution`. `CHD` is CHD and `Non_CHD` is Non-CHD, by exact match. The percentage is the share of cases that have a result. |
| Case workflow status | `caseStatus`, in workflow order |
| Recent cases by week of pregnancy | The recorded week of up to five recent cases. Missing or repeated measurements are not placed. |

An unknown class or status makes the reply invalid. It is never put into a class. The model score keeps the format of F8 and is not called confidence.

## 7. Dates and time zones

- Periods are rolling windows of 7, 30, 90 and 365 times 24 hours, counted by the server.
- Day labels are UTC days and are shown as such, without conversion.
- Exact times, such as "Created" or "Last updated", are shown in the time zone of the browser.
- The organization time zone is an Admin setting. The Doctor API does not provide it, so it is not used (section 16).

## 8. AI service status

- "Operational" means that the verified model is loaded and its registration is active. The check runs no inference.
- "Offline" means that the server answered and this is not the case.
- "Unknown" means that the server did not answer.
- The model version comes from the active registration. The time is the time of the check.

## 9. Notification API

| Request | Use |
|---|---|
| `GET /notifications?filter=&page=&pageSize=` | List, newest first |
| `GET /notifications/unread-count` | The only source of the badge and all unread numbers |
| `PATCH /notifications/{id}/read` | One as read. Repeating it changes nothing. |
| `PATCH /notifications/read-all` | All of the signed-in Doctor as read |

New in the reply: `analysisId` (null for older records and other types) and `metadata.caseReference` (only for the Doctor's own cases).

## 10. Producers and unsupported events

| Event | Created | Opens |
|---|---|---|
| `analysis_completed` | In the same transaction as the saved result | That result |
| `analysis_failed` | In the same transaction as the failure, also after a restart | That failed attempt |
| `report_ready` | With a new report version. A reused report creates none. | That report |
| `feedback_requested`, `security_alert`, `system` | Never. Old records stay readable. | Feedback page, profile, notifications |

Worker recovery does not create a second notification. Feedback creates none, for Doctors or Admins. There is no email, SMS, push or live channel. No documented rule requires these, so none were added.

## 11. Navigation

- Older analysis notifications have no analysis. Since F12 they open the analyses of the case, and the Doctor chooses.
- A target that is missing or belongs to another Doctor shows the existing "not found" message, without data.
- Archived cases, results and reports open as read-only, as decided in F8 to F10.

## 12. Authorization and privacy

- Every query is limited to the signed-in Doctor. A notification of another Doctor gives 404.
- Changing the read state needs the CSRF token.
- Notifications hold the case reference and no clinical values.
- Dashboard and notification data is kept in memory only and is removed at sign-out.

## 13. Synchronization

- The dashboard is read on every visit, when the tab gets focus, and when the unread count rises, which means that an analysis ended or a report is ready.
- Creating, editing, archiving, restoring or revising a case, clinical saves, file changes, and starting or finishing an analysis already refreshed it. These rules were checked and kept.
- The unread count is read once a minute and when the tab gets focus. Bell, menu and page share it.

## 14. Test results

| Check | Result |
|---|---|
| Frontend tests | 725 passed in 24 files, 48 of them new |
| TypeScript | 0 errors |
| ESLint | 0 errors, 5 warnings about third-party table and form libraries |
| Production build | Succeeded |
| Related backend tests | 81 passed, 5 of them new |

The full backend suite belongs to F13 and was not run.

## 15. Browser and PostgreSQL comparison

34 checks passed in Chrome with the real website, a real FastAPI backend and a separate PostgreSQL database named `chd_insight_ai_test`.

- Total, CHD, Non-CHD and pending numbers were compared with separate hand-written SQL for all four periods. All were equal.
- The badge, one read notification and "all read" were compared with the stored rows.
- A finished analysis reached the bell and the dashboard without a page reload.
- Also covered: exact links, a failed attempt and its retry, fast period changes, an unregistered model, an unreachable server, expired and ended sessions, a second Doctor and 375 px width.

## 16. Remaining limitations and owner decisions

Limitations:

- Notifications from before this change cannot open an exact older analysis.
- News arrives within about a minute, not instantly.
- There is no comparison with the previous period and no latency measurement.
- Real model output was not used in F11.

Decisions:

1. Should archived cases count in the totals? Now they do.
2. Should days follow the organization time zone instead of UTC? This needs a backend change.
3. Should Doctors or Admins be notified about feedback? Now nobody is.
4. Should old notifications be deleted after some time? No rule was found.

## 17. Owner actions and F13 acceptance

Restart the backend on port 8000. Until then the pages work, but new notifications do not name their analysis and the trend leaves out empty days.

For F13, with approved test accounts:

1. Compare the dashboard with the case list for each period.
2. Run one analysis and check the bell, the link and the dashboard.
3. Retry a failed analysis and open both notifications.
4. Mark one and then all as read, refresh, and sign in again.
5. Stop the model or the backend and check the AI service status.
6. Sign in as a second Doctor and check that nothing of the first is visible.
7. Run the full frontend and backend suites.

## 18. F12 handover: profile and history

- Start with `src/features/doctor/profile` and `src/features/doctor/history`, and with `be:app/services/profile_service.py` and `be:app/services/history_service.py`.
- Link a history row to its exact analysis with `getAnalysisResultHref(analysisId)`.
- The history query key is `historyQueryKeys.all`. Case and analysis changes already refresh it.
- Notifications without a usable target open `/doctor/history`, and `security_alert` opens `/doctor/profile`. Keep both addresses.
- Check how history dates treat UTC days, and use the same rule as in section 7.
