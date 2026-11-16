# Delivery preferences

The user has authorized committing completed work and pushing it directly to this repository's `main` branch. After making and validating changes, commit and push to `origin main` without asking again. Inspect remote changes first, preserve others' work, and never force-push or discard local edits. Report any push failure precisely.

Keep the local launchers and README current. `npm run open` is the user's workflow to pull the latest main branch, install dependencies, start the app, and open the browser. The macOS `.command` and Windows `.cmd` files invoke that launcher. Never claim that pushing to GitHub has updated the user's physical computer: that computer must run the launcher or pull changes itself.

Use local mock data for this frontend prototype. Validate relevant changes with lint, type checking, and a production build; use the existing browser suite when UI behavior changes. Do not publish cloud environment configuration as part of repository delivery unless requested.
