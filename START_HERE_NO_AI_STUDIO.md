# Resume2Hire — Phase 1 connected staging | No AI Studio required

The organization's Google Workspace account does not have AI Studio access. This source package can be developed and hosted independently of AI Studio; it does NOT attempt to bypass any organization's access restrictions or provision a Gemini key.

## Already configured
- The existing Apps Script /exec URL is preconfigured in config.ts and .env.example.
- The existing Google Sheet has the three expected tabs and matching headers.
- The staging endpoint responds to GET, accepts the public leaderboard request, and rejects anonymous draft and lecturer-list requests.
- Do NOT reinitialize or replace the existing Apps Script merely to deploy the frontend.

## Option A — Local testing on your Windows PC
1. Install an institution-approved Node.js version (22+ recommended; verified build with Node 24).
2. Extract the ZIP into its own folder, open PowerShell in that folder, run:
   npm ci
   npm run build
   $env:NODE_ENV="production"
   npm start
3. Open http://localhost:3000 on the same computer.
4. You can log in and use the manual Bootcamp Workshop, save a draft and try lecturer review without a Gemini key. AI features are not available without authorized API access. The student must already be listed in the existing Students tab.

If you have an institution-approved Gemini API credential, copy .env.example to .env and set only GEMINI_API_KEY yourself. Keep .env out of any repository. Do not put the key in frontend/VITE variables or in chat. Use only synthetic test material until data privacy and institutional policy are verified.

## Option B — Public staging deployment (for later student use)
- Push the extracted application source files to a private repository (GitHub can be used for source control).
- Choose an institution-approved Node.js-capable service. Set build command: npm ci --include=dev && npm run build
- Set start command: npm start
- Set NODE_ENV=production in the host environment.
- The Apps Script URL is already configured. Optional environment overrides R2H_GAS_URL and VITE_R2H_GAS_URL must match.
- Configure GEMINI_API_KEY only as a server-side environment secret if approved. GitHub Pages by itself cannot run the Express API.
- Do not expose real student data or distribute the public URL until OTP, review, submission, and AI tests are completed.

## Acceptance before inviting students
1. In the existing spreadsheet, add a dummy student registration number STUDENT01 and an email YOU control.
2. Request an OTP using that registration number/email, check delivery and verify.
3. Enter a sample resume manually, save, sign out, sign in and verify persistence.
4. Test submission, lecturer return for revision, revision and approval using only dummy data.
5. Test Gemini using synthetic documents only if the institution approves that API.
6. Check quotas and classroom load. The staging app is not yet production certified.
