# Connected staging update — 24 December 2026

The public Apps Script staging endpoint is preconfigured in config.ts, with environment overrides in .env.example. The Google Sheet and Apps Script remain controlled by the lecturer. No credentials are included. Set GEMINI_API_KEY privately at the Node host. If you use a different deployment, set BOTH environment URL values to that same /exec URL.

Staging spreadsheet: https://docs.google.com/spreadsheets/d/19swFmxbuupzU7lSNx0cZ4nKkXQqPjbPIBrPBrc0Z7DI/edit
Apps Script: https://script.google.com/macros/s/AKfycbw0S4Sc0sRvYOM94M_wA0Nm8sxPvJOqNcKYxZNKwP9wIK-hwNRNnnPh6KltG5oGOrSK/exec

The supplied Code.gs contains the matching staging initializer and preflight function. Since the spreadsheet and web app already exist, DO NOT run initializePhase1Staging again. Retain the script properties. Use the new frontend source with a Node.js server, not GitHub Pages alone. Keep the staging project private from students until OTP, AI, and end-to-end submission tests pass.

# Resume2Hire V2.0 — Phase 1 (Security & stability)
Implementation package for a STAGING environment. No live deployment or student data changes were performed. Keep the original archive and make a backup of the existing spreadsheet before replacing anything.

## What changed
- Student sign-in uses an eight-character email verification code, valid for 10 minutes. Students must be pre-authorized in the Students sheet (registration number AND email). No open self-registration.
- Lecturer password stored in Apps Script Script Properties; both student and lecturer receive short-lived, role-scoped six-hour session tokens. Tokens stay in browser memory and reload requires a fresh login. Explicit sign-out revokes a token; cache eviction can also end sessions.
- All sensitive backend requests use POST with session tokens in the body. Old login, register, GET and legacy student/lecturer keys no longer grant access.
- AI server validates student session with the Apps Script backend before processing uploads. Includes basic per-process throttling and cache-backed shared quotas (30 AI requests/hour/student, 300/hour global; 10 files, 5 MB each, 10 MB total). These are best-effort controls, not hard billing limits. Set provider/project quotas and monitoring before public release.
- Draft saves preserve lecturer feedback, job ad and other server-controlled fields; approved and pending drafts cannot be changed by students. Submissions carry immutable snapshots, server-computed score, and current-status checks. Only latest pending submission may be reviewed; rejected work can be revised.
- Student and lecturer mission schemas aligned; older profile/experience/awards fields mapped to objective/work/activities when canonical fields are empty. Review legacy records manually where both versions exist. Original database is not migrated automatically.
- Anonymous leaderboard (best approved score per student) no longer exposes lecturer credentials or registration numbers.
- Portraits compressed for the existing Google Sheets cell storage; old external photo URLs may need replacing on editable drafts. Existing approved snapshots stay read-only.
- Lecturer dashboard navigation, name/score display, status filter, feedback input, mission-specific feedback and role guard corrected.
- Existing 8 missions, comic theme and templates retained. Full auto-save, rubric redesign and print-specific layout remain later phases.

## Before deployment
1. Back up the live Sheet; create a staging copy. Do not share the sheet publicly. Review existing students and verify registration/email pairs; anyone who controls the listed mailbox can authenticate. Add new authorized students directly as rows in Students, not through open registration. Existing legacy student keys are ignored. Keep all the original data and column positions.
2. Use your Google Apps Script editor. Replace the script with Code.gs in this archive. Set Script Properties (Project Settings):
   - SPREADSHEET_ID: ID of the staging spreadsheet.
   - LECTURER_PASSWORD: a NEW unique random password of at least 16 characters. Never reuse the exposed old credential, publish this property or put it in frontend config.
3. Deploy a new version as a Web App with the script owner executing; choose the access scope needed for the browser to reach the custom authentication flow, if institution policy allows. Authorize SpreadsheetApp and MailApp when prompted. Record the new /exec URL. No student credentials should be shared in URLs. Test access and institutional email delivery in staging.
4. **Retire or disable every old insecure deployment** after backup and confirmed staging success, especially the old public /exec URL. Rotating the new property does not secure an older deployed script version. Do not leave the old backend accessible. Restrict Sheet sharing to authorized staff. Do not paste password or API key in GitHub.
5. Copy .env.example to .env in your private server workspace; set GEMINI_API_KEY, R2H_GAS_URL and VITE_R2H_GAS_URL. The latter two must be the same new HTTPS script.google.com/macros/s/.../exec URL. Only the public backend URL is included in the client build. Do not commit .env.
6. On a machine with Node 22+ and registry access: npm install, npm run lint, npm run build, npm run dev. For production host the Express server on a supported Node platform with NODE_ENV=production and run npm start after building. GitHub Pages alone cannot serve the Gemini API endpoints. If you keep a separate frontend, configure a secure backend reverse proxy for /api/gemini; no API key in Vite.

## Existing Sheet column order (preserve exactly; header row required, no extra rows above header)
Students (minimum 6 columns, retain existing 9): regNo | fullName | email | program | heroName | studentKey (legacy ignored) | createdAt | lastLogin | updatedAt
Drafts (12): regNo | templateId | photoUrl | jobAdText | keywordsJson | missionsJson | referencesJson | usedKeywordsJson | atsLiveJson | status | lecturerFeedbackJson | updatedAt
Submissions (14): submissionId | regNo | attemptNo | timestamp | templateId | photoUrl | keywordsJson | missionsJson | referencesJson | atsLiveJson | status | reviewedAt | reviewer | lecturerFeedbackJson
Check existing rows and statuses before switching. If a pending/approved draft has no matching latest snapshot or statuses disagree, the application fails closed; reconcile using the original review history rather than changing grades blindly. Sheet writes are serialized with ScriptLock, but Google Sheets does not provide database transactions. Reconcile rare partial failures using a backup; avoid manually editing live status cells.

## Staging acceptance checklist
- Authorized student receives code; mismatched pair does not. Wrong or reused code fails. Sign out then try old token.
- Lecturer login succeeds with new secret; legacy credential, student token and anonymous users cannot list or review submissions.
- Draft manually saves, reload requires code; feedback survives saving. Rejected draft can revise and submit, duplicate submission rejected.
- Approved and pending versions cannot edit; direct/hash routes cannot bypass server guard. Check PDF against approved snapshot.
- Confirm exact 8 mission fields, lecturer name/score/filter/manual feedback, and anonymous leaderboard.
- Check AI extraction from harmless dummy PDF, quota exhaustion messages, lack of token, and locked student token. Check data policy and consent before uploading real resumes or certificates to Gemini, especially third-party referee information.
- Check small-screen layout and preview/print on your target browsers. Full CSS/print improvements are next phases.
- Run node --test tests/backend.test.cjs (mocked spreadsheet/auth services; no live Google or Gemini requests).

## Verification & limitations
Seven simulated backend tests passed; Code.gs and non-JSX server/API service syntax checks passed. No dependency install/build/browser or live Apps Script/Gemini test was possible in the review environment. Code and UI are staging-ready candidates, not a production security certification. Shared lecturer password is an interim single-role credential; named lecturer identities, durable audit logging, hardened quotas, and stronger transaction guarantees should follow. CacheService eviction can reset quotas/end sessions. Manual save remains; no guaranteed delivery of unsaved edits. No original ZIP or live spreadsheet was modified.
