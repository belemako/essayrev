# Milestone 02

## Repository Link
---
[https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-belemako](https://github.com/nyu-csci-ua-0467-001-002-fall-2025/final-project-belemako)

---

## Special Instructions for Using Form (or Login Details if Auth Is Part of Project)
---
No special instructions required.  
The app’s homepage and authentication system are publicly accessible.

To run locally:
```bash
npm install
npm start
```

To view the deployed app:
https://final-project-belemako-h0ff.onrender.com


URL for Form

https://final-project-belemako-h0ff.onrender.com

URL for Form Result

The form (login/signup) redirects users to the Dashboard page:
https://final-project-belemako-h0ff.onrender.com/dashboard

URL to GitHub That Shows Line(s) of Code Where Research Topic(s) Are Used / Implemented
🧩 ESLint Integration

File: eslint.config.js

Configures ESLint using the new flat config format (v9).

Defines linting rules for Node + browser environments.

Uses "semi", "quotes", and "no-unused-vars" rules for consistent syntax.

Imports globals from globals and recommended settings from @eslint/js.

⚡ Vite Integration

File: vite.config.js

Configures Vite to manage frontend static assets.

Sets root directory to src/public/.

Configures dev server on port 5173.

Builds optimized static files to /dist for production.

📜 Package Scripts

File: package.json

Adds new scripts for Vite and ESLint integration:

"lint" — runs ESLint checks across .mjs files.

"lint:fix" — automatically fixes simple formatting issues.

"dev" and "build" — handle Vite development and production builds.

References

ESLint Flat Config (v9) Documentation

Vite Official Guide


### Summary

This milestone implements the ESLint + Vite Integration (2 points) research topic.

ESLint enforces consistent and error-free code style across the backend and frontend.

Vite streamlines frontend development and asset optimization.

Together, these tools improve maintainability, performance, and developer workflow in the EssayRev web app.