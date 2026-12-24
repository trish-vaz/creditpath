# CreditPath

A beginner-friendly full-stack credit improvement prototype, designed for the Sure Financials Product Engineer internship task: **Create a solution that helps users improve their credit score.**

## Project overview

[Assessment summary](PROJECT_OVERVIEW.md) · 21 automated tests passed; live Gemini response verified in the local demonstration.

## Quick demo (no server required)

Double-click **CreditPath-Demo.html** in Finder to open it in Chrome or Safari. This self-contained offline version uses the same analysis and built-in rule-based assistant as the server, with browser storage when available. No installation or internet connection is required. Use this version for a reliable interview walkthrough.

## Run the full-stack version locally

Requires Node.js 24+ (includes SQLite). No external packages required. Gemini is optional and needs an API key and internet access.

```sh
npm start
```

Open http://127.0.0.1:4173 in a browser; keep Terminal open while using the application. The server stops when its process exits. The offline demo is independent of that server. Run tests with `npm test`.

The SQLite database is automatically created. Reset demo in the sidebar restores the initial synthetic profile. Use Edit sample profile to test different credit situations.

## Enable the real Gemini AI assistant

1. Open https://aistudio.google.com/apikey and create/copy an API key.
2. In Terminal, from the project folder, run `cp .env.example .env`.
3. Open the file with `nano .env` and paste the key after `GEMINI_API_KEY=`. Save with Control+O, Enter, Control+X.
4. Start or restart with `npm start`, and open http://127.0.0.1:4173.
5. Open Credit Assistant. Ask a question and then a follow-up. Successful AI answers have the label **Gemini AI response**. Temporary service failures (including HTTP 503) trigger bounded retries with an alternate Gemini model. If the key is missing, invalid, the model is unavailable or requests fail, answers are explicitly labeled **Built-in assistant** with a reason.

The API key is only read by the backend. Never commit .env, paste it into chat, or include it in your submission ZIP. The default model is gemini-3.5-flash-lite; change GEMINI_MODEL in .env to a text model available to your Google AI Studio project if needed. Access and quotas depend on your account. The assistant sends the synthetic profile summary and recent chat to Google when enabled; do not enter real financial or personal data.

The offline HTML version deliberately remains rule-based because secure live AI requires a server and private API key.

## Demo flow

1. Open Overview and explain the fictional user's score and card usage.
2. Choose a goal such as preparing for a home loan or improving existing loan terms.
3. Explore Credit analysis and its plain-language explanations.
4. Open Improvement plan: review overdue payment, utilization and enquiry findings.
5. Use What-if simulator: vary card repayment and compare two hypothetical loan rates.
6. Mark an obligation paid in Payments; revisit the overview and plan to see the tracker update.
7. Ask the profile-aware assistant about score, credit usage, payments or loan interest.
8. Edit the demo profile to demonstrate dynamic analysis.

## Architecture

- UI: dependency-free HTML, CSS, JavaScript; responsive sidebar and accessible native controls.
- Server: Node.js HTTP JSON API. Business logic in server/engine.js.
- Persistence: SQLite (node:sqlite). The demo is single-user and bound to localhost.
- Rule engine: transparent heuristics interpret card utilization, past late payments, recent enquiries, credit age, tracked dues and goal.
- Assistant: Gemini REST API via the server, grounded in the calculated sample profile and recent conversation; deterministic fallback if key or network is unavailable.
- Tests: Node built-in test runner.

## API

GET /api/profile — profile, factors, action plan and goals
POST /api/edit — edit synthetic score, card limit/balance, late payments, enquiries, account age
POST /api/goal — select goal
POST /api/action — update task review status
POST /api/payment — toggle tracked payment status
POST /api/simulate — simulate a card repayment
POST /api/compare — amortized EMI comparison
POST /api/chat — profile-grounded answer
POST /api/reset — restore fictional demo

## Product fit and limitations

Sure's public product focuses on helping Indian borrowers understand and reduce loan costs, especially home loans. CreditPath proposes a structured, goal-driven improvement workflow complementing that purpose rather than recreating its app.

All figures are synthetic, with a fixed demo snapshot date. No bureau API, PAN, real payments, authentication or email reminders. The assistant uses Gemini when configured and otherwise uses clearly labeled rule-based fallback. No prediction of actual bureau score changes. The supplied score remains unchanged when marking a payment paid or simulating repayment. The synthetic utilization thresholds are illustrative product heuristics, not bureau scoring cutoffs. Loan comparisons assume fixed rates over the remaining term, excluding fees and changes in eligibility. A production deployment would require authenticated per-user accounts, authorized bureau data access, explicit consent, security review and audited recommendations.

## Research sources

- Sure careers: https://www.sure.financial/careers
- Sure credit information consent: https://www.sure.financial/consent-purpose
- CIBIL credit factors: https://www.cibil.com/faq-brochure
- Sure home loan rates: https://www.sure.financial/blog/how-banks-decide-home-loan-interest-rates

Independent assessment prototype; not affiliated with or endorsed by Sure Financials.
