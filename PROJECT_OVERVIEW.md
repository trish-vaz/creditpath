# CreditPath — Your credit, clearly.

**Product Engineer Intern assessment | Sure Financials**  
**Candidate:** Trisha Ignatius Vaz

## Problem
People may know their credit score but struggle to interpret the information in their credit report or decide what to improve first.

## Solution
CreditPath is a full-stack, beginner-friendly credit improvement companion that turns an individual's credit information into understandable insights and a prioritized, goal-based action plan. It combines deterministic credit analysis with a Gemini-powered conversational assistant.

## Working features
- **Dashboard:** view a supplied credit score, history, active borrowing and upcoming obligations.
- **Credit analysis:** distinguish credit card usage, annual loan interest rates and monthly EMIs; explain observed risk factors in simple terms.
- **Improvement plan:** choose a financial goal and receive prioritized, explainable actions.
- **What-if simulator:** explore how card repayment affects utilization and how hypothetical loan rates affect monthly and total cost.
- **Payment tracker:** track and update simulated payment status.
- **Credit assistant:** ask natural-language follow-up questions grounded in the sample credit profile, with fallback when Gemini is unavailable.

## Technology and implementation
HTML, CSS, JavaScript | Node.js REST API | SQLite | Gemini API. Credit utilization, EMI comparison and action prioritization are computed using deterministic backend logic; Gemini explains the supplied data. The API key remains on the backend, and only synthetic profile information is used. Automated tests cover calculations, profile updates, model responses and fallback behavior (21 tests passed).

## Product fit
Sure's public product focuses on helping Indian borrowers understand and reduce borrowing costs, especially home loans. CreditPath proposes a complementary workflow: help customers understand and strengthen their credit profile, stay on top of obligations, and explore borrowing scenarios before seeking better loan terms.

## Prototype scope
The application uses editable fictional data rather than a live credit bureau connection. It does not predict exact changes to a credit score, execute payments, guarantee loan eligibility or promise savings. The full-stack version supports live Gemini with a private API key; a standalone offline demo is also included.
