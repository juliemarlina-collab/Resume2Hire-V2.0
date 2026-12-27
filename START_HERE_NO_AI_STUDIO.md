# Resume2Hire V2.0 — Phase 1.2 BYOAI & evidence

Upgrade the existing staging project. This is a source backup, not the GitHub Pages upload. Use the separate **GITHUB_UPDATE_ONLY** ZIP for GitHub Pages. Do not overwrite the compiled root index.html with this raw Vite index.html.

## Update Apps Script first (existing deployment)
1. Back up your existing Google Sheet and Apps Script code. Do not create a new sheet or run initializePhase1Staging.
2. In the existing Apps Script project, replace Code.gs with the supplied complete Code.gs. Save. Retain existing Script Properties, including SPREADSHEET_ID and LECTURER_PASSWORD. Do not put secrets in GitHub.
3. From the function selector, run migratePhase12Evidence once. Review the execution log: the result must say ok:true. It adds only the evidenceJson header at Drafts M1 and Submissions O1, and checks both tabs before writing. Running it again safely reports no new columns. If a mismatch occurs, stop; do not clear columns.
4. Run phase1Preflight; check the result. Deploy > Manage deployments > Edit the existing web-app deployment > New version > Deploy. Retain the existing access/execution configuration and /exec URL. If a different URL is issued, reconfigure and rebuild the frontend before uploading.
5. Upload the separate precompiled GitHub Pages update ZIP contents to the main branch root. Upload the assets folder and .nojekyll as well as index.html; retain other files. GitHub Pages should remain main / root. Avoid uploading student records, private links, passwords or other secrets. The public frontend only contains the existing public /exec endpoint, not private student data.
6. Open https://juliemarlina-collab.github.io/Resume2Hire-V2.0/ after GitHub finishes the deployment. Sign in with the existing test account.

## Student flow
- Add job-ad HTTPS URL or requirements text (at least 20 characters); job title and employer are recommended. Existing resume Google Drive/Docs link and certificates folder link are optional. Share restricted links with the lecturer only.
- Copy Smart Prompt, open an approved AI assistant, supply redacted extracts or documents. Paste the JSON response; Validate & Preview. Existing filled missions are NOT selected by default. Confirm only checked, verified sections; contact/referee information is preferably completed manually. Import saves over selected sections only, preserves photo/template, fills empty job details and merges keywords. Manual entry remains available.
- Save Vault or Open Workshop. Complete eight missions, manually save, and preview. Existing photo, two-reference, score gates remain; job-ad evidence is now required on submit.
- Lecturer reviews the evidence snapshot in the submission. Links can point at changeable external files, so snapshotting the link does NOT freeze the external file's contents. Verify access and authenticity independently. No file fetching or AI requests are made by the static application; no API key needed.

## Test and rollback
- Existing OTP, auth, draft and submission functions retained, and old clients omitting evidenceJson preserve it after upgrade.
- npm ci; npm run lint; node --test tests/backend.test.cjs; node --import tsx --test tests/smartImport.test.ts tests/resourceVaultRender.test.tsx; npm run build -- --base=/Resume2Hire-V2.0/
- 15 simulated backend tests, 5 Smart Import tests and 2 server-render smoke tests passed. Vite production build and bundle syntax passed.
- Full device/browser workflow and live Apps Script upgrade have not been tested. Local Chromium executable was unavailable. Upgrade the staging deployment and test evidence save/import, fresh login reload, submit and lecturer evidence links before a class.
- To roll back, keep the current Phase 1 ZIP and Apps Script version. Revert the GitHub index/assets and redeploy prior Apps Script version if needed. Leave evidence columns in place; do not delete saved evidence data. Do not continue using the old backend to submit new evidence-bearing drafts (old submission snapshots do not include those links).
