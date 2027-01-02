# F3 authentication audit

Date: 2026-12-31. Branch: `frontend-redesign`. Nothing committed or pushed.
Frontend paths are relative to this project. Paths starting with `BE/` are relative to the backend root.

## 1. Executive summary

Real Doctor sign-in, session restoration, automatic renewal, sign-out and route protection work against the real FastAPI backend code.

- 38 of 38 checks passed in real Chrome, using the running portal and an isolated backend with made-up accounts (section 22).
- 297 frontend tests and 61 focused backend tests passed. Types, lint and the production build passed.
- No backend source changed in F3.
- Your own development accounts and database were not used. Section 25 lists the short check to do with them.

F4 can begin.

**Starting point.** The working tree already held a large, uncommitted and undocumented part of F3: `src/features/auth/doctor-session.ts`, its tests, and edits across `src/features/auth/`. It was reviewed against the backend, kept, corrected and completed. Sections 4 and 5 separate the two parts.

## 2. Original authentication issues

From the F2 handover:

1. The gate could show cached patient content after a failed recheck.
2. The account check accepted roles other than Doctor.
3. Nothing renewed an expired access session (default lifetime 15 minutes).
4. Tabs did not coordinate renewal or sign-out.
5. Password rules differed from the backend (10 characters against 12).

The existing uncommitted work had addressed these. Review and live testing found the further defects in section 3.

## 3. Confirmed defects and corrections

| # | Defect found in F3 | Correction |
| --- | --- | --- |
| 1 | The workspace was unmounted each time access expired or a recheck lost the connection. An unfinished clinical form would be lost, about every 15 minutes at default settings. | Screens are hidden, not destroyed, while the same doctor is rechecked. `doctor-session.ts:115-150`, `doctor-access-gate.tsx:34-58` |
| 2 | A write refused because access had expired reported "Please sign in", although the session had just been renewed. | It now says the session was renewed and nothing was saved. `src/lib/api-client.ts:99-103` |
| 3 | A new request made during renewal was cancelled. | An unsent request waits for the same doctor to be confirmed, then goes once. `doctor-session.ts:184-190` |
| 4 | If the tab that was signing out closed midway, other tabs stayed on "Signing out" permanently. | They wait for the shared lock, then offer a retry. `doctor-session.ts:172-179` |
| 5 | A tab received its own broadcast messages. | Messages carry a random tab marker and a tab ignores its own. |
| 6 | After HTTP 429, a check could close a tab whose access was still valid. | The current account is always checked first. Only renewal waits. Early retries do not extend the wait. |
| 7 | Next.js restored the reset credential to the address bar after the page removed it. Found only in the live browser. | Removal now runs after the router starts. `app/(auth)/reset-password/page.tsx` |
| 8 | Lint error on the same page (state set directly in an effect). | Resolved by the same change. |
| 9 | A pending or suspended doctor was told only that the password was wrong. | One generic message covers all these cases, matching the backend's single 401. |
| 10 | HTTP 403 on sign-in blamed the account. The backend returns it only for an untrusted page address. | The message now points to the address. |
| 11 | A successful password change showed only "session could not be restored". | A confirmation message was added. |

## 4. Modified files

Changed in this session:

- `src/features/auth/doctor-session.ts`, `src/features/auth/doctor-session.test.ts`
- `src/features/auth/components/doctor-access-gate.tsx` and its test
- `src/features/auth/utils/get-auth-error-message.ts`
- `src/features/doctor/profile/hooks/use-change-password.ts`
- `src/lib/api-client.ts`
- `app/(auth)/reset-password/page.tsx`

F3 work already present, reviewed and kept:

- `next.config.ts` (adds `form-action 'none'`), `src/lib/api-error.ts`
- `src/components/navigation/doctor-top-bar.tsx`
- In `src/features/auth/`: `api/auth.api.ts`, `constants/auth.constants.ts`, `types/auth.types.ts`, `schemas/reset-password.schema.ts`, the login, forgot-password and reset-password forms, `forgot-password-screen.tsx`, `session-expired-dialog.tsx`, and the hooks `use-current-user`, `use-forgot-password`, `use-login`, `use-logout`, `use-reset-password`
- In `src/features/doctor/profile/`: `components/change-password-form.tsx`, `schemas/change-password.schema.ts`

## 5. Created and removed files

- Created in this session: `F3_AUTHENTICATION_AUDIT.md`.
- Already created: `src/features/auth/doctor-session.ts`, `src/features/auth/doctor-session.test.ts`, `src/features/auth/hooks/use-auth-action.ts`.
- Already removed: `src/features/auth/hooks/use-refresh-session.ts` (unused, replaced by the session controller).

`package.json` and `package-lock.json` are unchanged.

## 6. Authentication architecture

- `src/lib/api-client.ts` is the only Axios client. It adds cookies and the Doctor CSRF header.
- `src/features/auth/api/auth.api.ts` holds the auth calls and response checks.
- `doctor-session.ts` coordinates renewal, sign-out, tabs and cancellation.
- The React Query entry `["auth","current-user"]` is the single source for access decisions.
- `DoctorAccessGate` wraps every `/doctor` route in the doctor layout.
- The backend still authorizes every request. The gate only protects the screens.

## 7. Login contract

`POST /api/v1/auth/login` (`BE/app/api/v1/routes/auth.py:24`, `BE/app/schemas/auth.py:20-46`).

- Request: `email`, `password` (1 to 128 characters), `rememberMe`. No CSRF header. A trusted Origin is required.
- Response: `user` (`id`, `email`, `firstName`, `lastName`, `role: "doctor"`, `permissions`, optional `avatarUrl`, `institutionName`) and optional `expiresAt`. Tokens travel only in cookies.
- A wrong password and an unknown, pending, suspended or non-Doctor account all return the same 401.
- 429 carries `Retry-After`. The form shows the wait and blocks another attempt until it ends.

The form uses `method="post"` and the page policy blocks native form submission, so a password cannot reach a URL or a Next.js route. Passwords are not kept in the React Query mutation cache. After sign-in the page fully reloads, and `/auth/me` must confirm the session before any clinical screen opens.

## 8. Current-user validation

`GET /auth/me` is checked in `auth.api.ts`. Only `role: "doctor"` with the required fields is accepted. A malformed reply closes the workspace.

The check runs when the workspace opens, on route change, on window focus and every 60 seconds while verified. Parallel checks share one request. The interval lets a session revoked elsewhere close the screen.

## 9. Protected routes

| State | Screen |
| --- | --- |
| Verified | Workspace |
| No session | Sign-in link that remembers the page path |
| Session was open and is now invalid | Session-expired dialog |
| 403 | "This account cannot open the doctor workspace" |
| Network failure, timeout, 429 or 5xx | "Service not available" with a retry |
| Renewal in progress | "Checking your access" |

## 10. Cached patient content protection

- **Confirmed failure** (401, 403, invalid reply, sign-out, different account): screens are unmounted, all non-auth queries and mutations are cleared, and pending requests are aborted.
- **Temporary failure or renewal**: screens are hidden with `display: none` behind an opaque cover. The same doctor's cache stays in memory so work is not lost. If the renewal is then refused, everything is cleared.
- The workspace is keyed by account ID, so another doctor always gets new screens.
- Requests from a previous session are bound to an abort signal and cannot refill the cache.
- When a page is left, content is hidden and private queries are cleared. A page restored from browser history reloads and is checked again.

## 11. Automatic refresh

`POST /auth/refresh` (`BE/app/services/session_service.py:62-91`). The backend rotates the refresh credential on every use, and reuse of an old one revokes the session.

1. A 401 on a protected request triggers one shared account check.
2. If that also returns 401 and the Doctor CSRF cookie exists, the tab takes a Web Lock.
3. Inside the lock it checks `/auth/me` again, in case another tab already renewed.
4. Only then does it renew once and confirm the same account.

- Failed reads are repeated once. **Writes are never repeated automatically.**
- 409: wait briefly, recheck the account, never renew again. 429: respect the wait. 403: treated as a permission problem.
- Auth calls and a wrong current password never trigger renewal.
- Without Web Locks the portal does not renew. It asks for sign-in instead of risking the backend's replay protection.

## 12. Multi-tab behavior

`BroadcastChannel` carries only an event name, an optional wait time and a random tab marker. Two tabs with expired access make one renewal. Sign-out and password change close every tab. A different sign-in makes other tabs clear their data and recheck. Listeners are removed on unmount.

## 13. Logout

`POST /auth/logout` must return 204. Content closes immediately, and the request waits for any renewal in progress. Duplicate clicks share one request. On failure the page says sign-out was not confirmed, stays closed and offers a retry. On success caches are cleared and the page goes to `/login`.

## 14. Remember me

The server decides cookie lifetime (`BE/app/core/security.py:113-128`). Without it, all three cookies end with the browser session. With it, the refresh cookie lasts for the configured period (7 days by default, confirmed live). The frontend stores no duration.

## 15. Password recovery availability

**Email recovery is not available.** The backend has no delivery adapter and returns 503 (`BE/app/services/password_reset_service.py:45-47`). The page says so and does not claim an email was sent. If an adapter is added, the generic reply is shown. An approved delivery adapter remains the dependency.

The reset form follows the backend rule of 12 to 128 characters. The credential is removed from the address bar. An adapter should put it in the URL fragment (`#token=`), which is never sent to the server.

## 16. Doctor activation

An administrator creates the Doctor as pending, verifies them in person and runs `scripts/setup_doctor_password.py` on the backend computer. The Doctor types their own password there. The portal refuses these `setup.` credentials and never activates accounts. See `BE/docs/security.md:16-43`.

## 17. Role separation

The portal reads only `chd_doctor_*` state. A real Admin session did not open the Doctor workspace and did not trigger a renewal. Redirects after sign-in accept only `/doctor` paths. External, protocol-relative, encoded and traversal forms fall back to the dashboard.

## 18. CSRF and cookies

Confirmed live: three Doctor cookies, with access and refresh HttpOnly and the CSRF cookie readable. The CSRF value is read immediately before each protected write. Neither the password nor an HttpOnly token appeared in local storage, session storage, the URL or readable cookies.

## 19. Security decisions and limitations

- Hidden content during a temporary failure remains in the page's memory and markup. Someone at the unlocked computer could read it with developer tools. This was accepted to avoid losing clinical entries.
- If a tab is closed while a renewal is in flight, the new cookie may not arrive. The backend may then require a new sign-in. This is safe, but the user sees it as an early sign-out.
- Renewal removes keyboard focus from the field being edited. The typed text remains.
- Sign-out cannot be confirmed if the CSRF cookie was deleted by hand. The page says so and offers sign-in.
- Notifications already on screen may stay visible above the cover for a few seconds.
- Use `127.0.0.1` for both applications. Cookies are not shared with `localhost`.
- HTTP cookies are for local use only. Deployment needs HTTPS and secure cookies.

## 20. Backend modifications

None. The backend working tree is clean.

## 21. Automated test results

| Check | Type | Result |
| --- | --- | --- |
| Baseline before edits | Frontend, mocked | 283 passed |
| Final full suite | Frontend, mocked | 297 passed in 10 files |
| TypeScript | Static | Passed |
| ESLint | Static | 0 errors, 5 existing library warnings |
| `next build` | Build | Passed |
| Security, auth, sessions, password setup, access control, portal contracts, health | Backend integration | 61 passed |

Backend tests ran on a temporary PostgreSQL server on port 55432, with a database named `chd_insight_ai_test` and isolated schemas. The server and its data were deleted afterwards.

One existing expectation changed on purpose: after a temporary failure the workspace is hidden and the same doctor's cache is kept (defect 1).

## 22. Browser verification

**Method.** Headless Chrome opened the running portal on port 3000. Chrome's connections to port 8000 were redirected at connection level to an isolated copy of the real backend on port 8100. The script stops if the real backend is reached. Responses were not intercepted or faked. Access expiry was simulated by deleting the access cookie.

| Area | Checks | Result |
| --- | --- | --- |
| Login, refused accounts, redirect, cookies, reload, storage, remember me | 11 | Passed |
| Renewal, two tabs, write during expiry, lost connection, form kept | 8 | Passed |
| Failed logout, retry, other tab, back button | 5 | Passed |
| Admin session, recovery, public site | 3 | Passed |
| Rate limit | 1 | Passed |
| Reset link | 4 | Passed |
| Account switch, remote revocation | 2 | Passed |
| Password change | 4 | Passed |

The first run had four failures. One scenario revoked every session while others ran beside it, a click was made in a background tab, and later pages timed out while earlier windows were still open. The scenarios were separated and all later runs passed.

## 23. Failed, blocked and unperformed checks

- No sign-in was made with your real accounts or your real database.
- Access expiry by waiting the full 15 minutes was not observed.
- Browser history restoration (bfcache) was tested with simulated events and with the back button on the development server, not on a production server.
- Safari, Firefox, mobile browsers and screen readers were not tested.
- The complete backend suite, ML tests and inference were not run.
- No full visual comparison was made. Layouts and styles were not redesigned.

## 24. Remaining uncertainties

- The live values of your private backend settings (lifetimes, rate limits) were not read.
- The backend limiter lives in memory and resets when the server restarts.

## 25. Manual verification

No restart is needed. Use `http://127.0.0.1:3000`, not `localhost`.

1. Open `/doctor/cases` in a private window. You should be asked to sign in.
2. Sign in with an active Doctor account. Reload. You should stay signed in.
3. Open a second tab. Sign out in one. The other should close too.
4. Press Back. No patient page should appear.
5. Sign in, open a new case and type something. Leave the page open for more than 15 minutes, then return. The text should still be there.

If a Doctor cannot sign in, check in the Admin system that the account is active. A pending account needs section 16.

## 26. Handover for F4

- Use `apiClient` and React Query only. Session handling is automatic. Do not catch 401 or call refresh in case code.
- Include Doctor data only in queries and mutations, so that sign-out clears it. Do not use browser storage.
- A write refused with 401 was not saved. Show the error message and let the user submit again. After a timeout or 5xx on a write, check the server first, because it may have been saved.
- Case deletion: the frontend offers it for drafts (`src/features/doctor/cases/api/cases.api.ts:121-127`), but the backend always refuses (`BE/app/services/case_service.py:149-153`).
- Case revision: `src/features/doctor/cases/utils/case-permissions.ts` is stricter than the backend for completed, failed and archived cases. Align the actions and wording.
- F5 to F10 items in the F2 audit remain open. Session listing and revocation on the profile page belong to F10.

## 27. Readiness checklist

- [x] Real Doctor sign-in and session restoration
- [x] Cached patient content protected
- [x] Renewal coordinated in one tab and across tabs
- [x] Writes never repeated automatically
- [x] Sign-out confirmed by the server and shared between tabs
- [x] Role separation and redirect safety
- [x] Honest recovery messages
- [x] Tests, types, lint and build
- [ ] Manual check with a real Doctor account (section 25)
- [ ] Approved email delivery for password recovery
