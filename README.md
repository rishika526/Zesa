# Zysa

> **Proposals, milestones, and GST/UPI payouts in one calm workspace.**

[![Next.js](https://img.shields.io/badge/Next.js-16_App_Router-2E241F?style=flat-square)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-2E241F?style=flat-square)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-B8735B?style=flat-square)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-2E5A44?style=flat-square)](./LICENSE)
[![ECWoC '27](https://img.shields.io/badge/ECWoC-'27-F1DFD1?style=flat-square&labelColor=2E241F)](./CONTRIBUTING.md)

---

## What is Zysa?

**Zysa** is an open-source, India-first Business OS built for independent freelancers, product designers, and solo software studios. Instead of stitching together Google Docs for proposals, Notion for milestones, spreadsheets for GST splits, and screenshots for UPI payments, Zysa brings the entire studio-to-client loop into one calm, editorial workspace.

---

## Key Features

- **Live Freelancer ⇄ Client Role Switcher:** Toggle seamlessly between **Freelancer Studio** and **Client Portal** in the top bar. Approvals, e-signatures, revision notes, and simulated UPI payments sync in real time across both views.
- **Automatic GST Tax Engine (`src/modules/tax/gst.ts`):** Switches automatically between **CGST 9% + SGST 9%** (intra-state), **IGST 18%** (inter-state), and **0% Export under LUT**, with optional **10% TDS u/s 194J** calculation and Indian Rupee amount-in-words.
- **Dynamic UPI QR Invoicing (`src/modules/tax/upi.ts`):** Generates scannable `upi://pay?...` QR codes from the invoice net payable and studio UPI ID, plus clean A4 `@media print` PDF export.
- **Editorial Proposal Studio:** Split-screen composer with live luxury-editorial paper preview, deliverable timelines, payment schedule, and client e-signature block.
- **Command Palette (`⌘K` / `Ctrl+K`) & Toast Stack:** Keyboard-first navigation across all 6 studio tabs and portal modes.

---

## Screenshots

| Overview & Live Cashflow | GST & UPI Invoice Studio | Distraction-Free Client Portal |
| :---: | :---: | :---: |
| *Placeholder: Add `docs/screenshots/overview.png`* | *Placeholder: Add `docs/screenshots/invoice-studio.png`* | *Placeholder: Add `docs/screenshots/client-portal.png`* |

---

## Modular Architecture Map

Zysa is structured so 30+ open-source contributors can build new templates, tax rules, and integrations in parallel with minimal merge conflicts:

```text
src/
├── types/                  # Shared TypeScript interfaces (Client, Project, Milestone, Proposal, Invoice, StudioProfile)
├── data/
│   └── mockData.ts         # Realistic Indian seed data (drop-in swap for future API/Supabase layer)
├── store/
│   └── useWorkspaceStore.ts# Zustand store persisted to localStorage (dual-role reactive actions)
├── modules/
│   └── tax/                # Pure TypeScript utilities: Indian formatting, GST auto-split, UPI URI builder
├── templates/
│   ├── invoices/           # Pluggable invoice layouts (add new templates here!)
│   └── proposals/          # Pluggable proposal document themes (add new themes here!)
├── components/
│   ├── freelancer/         # Overview, Clients, Projects & Milestones, Proposals, Invoices, Settings
│   ├── client/             # Client Portal (Hero, Deliverables approval, Proposal e-sign, UPI Pay)
│   └── shared/             # RoleSwitcher, ClientPreviewBar, CommandPalette (⌘K), ToastStack, SlideOverDrawer
└── app/                    # Next.js App Router pages & globals.css design tokens
```

---

## Local Setup Guide

```bash
# 1. Clone the repository
git clone https://github.com/your-org/zysa.git
cd zysa

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Use **Studio Settings → Reset Demo Data** at any time to restore the default seed workspace.

---

## Roadmap

### v1 — Interactive Frontend Prototype (Current)
- Full Freelancer Studio (6 tabs) + Client Portal (3 tabs)
- Zustand + `localStorage` persistence with live dual-role sync
- Pure TypeScript GST, INR words, and UPI QR modules
- Editorial Cream Invoice & Proposal templates

### v2 — Backend, Auth & Community Ecosystem (Planned)
- PostgreSQL / Supabase persistence layer (`.env.example` ready)
- Razorpay / Cashfree UPI payment webhooks
- Multi-currency international invoicing & automated Form 16A tracking
- Community-contributed invoice & proposal templates in `src/templates/`

---

## Contributing & License

We welcome contributions from ECWoC '27 participants and the open-source community! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening an issue or pull request.

Licensed under the [MIT License](./LICENSE).
