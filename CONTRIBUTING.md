# Contributing to Zysa

Welcome! Thank you for helping build **Zysa** — an open-source, India-first Business OS for freelancers and solo studios (proudly participating in **ECWoC '27**).

---

## 1. Issue-First Workflow

To avoid duplicate effort across 30+ contributors:

1. **Find or open an issue first.** Browse existing issues or create one using our [Bug Report](./.github/ISSUE_TEMPLATE/bug_report.md) or [Feature Request](./.github/ISSUE_TEMPLATE/feature_request.md) template.
2. **Comment to claim.** Leave a comment on the issue explaining your approach and **wait to be assigned** by a maintainer before starting work.
3. **One issue per PR.** Keep pull requests focused and scoped to the assigned issue.

---

## 2. Branch & Commit Conventions

Create a branch from `main` using a clear prefix:

- `feat/<short-topic>` — e.g. `feat/invoice-minimal-template`
- `fix/<short-topic>` — e.g. `fix/gst-rounding`
- `ui/<short-topic>` — e.g. `ui/mobile-drawer`
- `docs/<short-topic>` — e.g. `docs/tax-module-readme`

Write concise, imperative commit messages (e.g. `feat: add minimal monochrome invoice template`).

---

## 3. Design System Guardrails (Strict)

Zysa uses a calm, luxury-editorial **Porcelain Cream & Warm Ivory** light theme defined as CSS variables in `src/app/globals.css`:

- **Always use the existing CSS variables** (`var(--bg-canvas)`, `var(--bg-surface)`, `var(--bg-sidebar)`, `var(--border-stone)`, `var(--ink-primary)`, `var(--accent-cocoa)`, `var(--accent-terracotta)`).
- **Do NOT** introduce generic Tailwind blues (`bg-blue-500`), neon colours, heavy black drop shadows, or dark-mode overrides unless explicitly scoped to an approved issue.
- Keep `1px` warm stone borders (`#E5D8CB`), `14px–20px` rounded corners, and `JetBrains Mono` (`font-mono-tabular`) for currency (`₹`), GSTINs, SAC codes, and dates.

---

## 4. Mandatory Pull Request Requirements

Every Pull Request **must** include:

1. **Linked issue number:** `Closes #<issue-number>` in the PR description.
2. **Clear summary:** What was added or fixed and why.
3. **Exact list of files modified or added.**
4. **Screenshots or a short screen recording (Before & After)** for **every UI/UX change**, covering both **desktop** and **mobile** viewports.
   > **Note:** PRs touching UI without screenshots will be labeled `needs-screenshots` before review.
5. **Clean build verification:** Confirm that `npm run build` and TypeScript checks pass with zero errors before requesting review.
