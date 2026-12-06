# Development journey: Scholar-Run API
Student: Kier Espela Garra Section: 3-1

## M1 Accounts, passwords and tokens
Dates worked: Dec 6, 2026
Goal: Install the Weeks 12-18 kit, configure environment variables and Git ignores, and prepare the repository for JWT authentication and RBAC.
What I built: Installed Weeks 12-18 kit files, added JWT_SECRET, JWT_EXPIRES_IN, and CORS_ORIGINS to env configuration, and updated .gitignore.
Group: BSCS 3-1
Time spent: 1
Evidence: [pending PR] [pending commit]
Problem I hit: Missing route and error modules blocked initial server startup until the required files and kit were put in place.
How I solved it: Added missing route/error files, extracted the Weeks 12-18 kit contents into the repository root, and installed required npm packages.
Decision I made and why: Kept secrets in .env with placeholders in .env.example and ignored coverage/ and uploaded files via .gitignore; cost is manual env setup per environment.
Changes to my design set: none
What I would explain to a classmate: Authentication verifies who a user is and issues a signed JWT, while authorization (RBAC) checks whether that user's role is allowed to access a route.
AI tools: Used Gemini to step through setup commands, verify file paths, and structure the setup workflow.
