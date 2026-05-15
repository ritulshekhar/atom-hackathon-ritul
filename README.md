# AtomQuest Goal Portal

Vercel-ready hackathon submission for **AtomQuest Hackathon 1.0: In-House Goal Setting & Tracking Portal**.

The portal demonstrates the full employee goal lifecycle: goal sheet creation, L1 manager approval, locked goals, shared departmental KPIs, quarterly achievement capture, manager check-ins, HR governance, audit history, and exportable reporting.

## Preview

![AtomQuest Goal Portal preview](./qa-screenshot.png)

## Live Demo

Deploy this repository on Vercel and submit the generated project URL.

Suggested Vercel settings:

| Setting | Value |
| --- | --- |
| Framework Preset | Other |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

This repo includes `vercel.json`, so Vercel should pick up the build command and output directory automatically.

## Local Preview

```bash
npm install
npm start
```

Open `http://127.0.0.1:5173`.

## Demo Accounts

Use the **Demo login** selector in the left sidebar.

| Role | Demo User | Main Journey |
| --- | --- | --- |
| Employee | Aarav Mehta | Create/edit goals, validate weightage, submit to manager, enter quarterly achievement |
| Manager L1 | Priya Shah | Review team goal sheets, return or approve, lock goals, record check-in comments |
| Admin / HR | Meera Iyer | View cycle windows, unlock exceptions, push shared KPIs, inspect audit trail |

## Evaluation Checklist

| Requirement | Status | Where to Demo |
| --- | --- | --- |
| Employee goal sheet creation | Done | Goal sheet tab as Aarav Mehta |
| Thrust Area, title, description, UoM, target, weightage | Done | Editable fields on each goal card |
| Total weightage must equal 100% | Done | Validation pill above the goal list |
| Minimum 10% per goal | Done | Goal validation before submit/approve |
| Maximum 8 goals per employee | Done | Add goal guard and validation |
| L1 manager approval workflow | Done | Login as Priya Shah, approve or return |
| Manager inline target/weightage editing | Done | Priya can edit submitted, unlocked goals |
| Approved goals locked | Done | Approve sheet and fields become locked |
| Admin exception unlock | Done | Governance tab as Meera Iyer |
| Shared departmental KPI | Done | Governance tab, Push shared KPI |
| Shared KPI recipient weightage only | Done | Shared goal title/target are read-only for recipients |
| Primary owner achievement sync | Done | Primary shared goal actuals sync to linked sheets |
| Quarterly actual achievement capture | Done | Check-ins tab, Q1-Q4 selector |
| Status: Not Started / On Track / Completed | Done | Check-ins table status dropdown |
| Manager check-in comments | Done | Login as Priya Shah, Check-ins tab |
| Progress score formulas | Done | Min, Max, Timeline, and Zero UoM scoring |
| Quarterly schedule windows | Done | Governance cycle management |
| Employee, Manager, Admin roles | Done | Demo login selector |
| Achievement report export | Done | Reports tab, Export CSV |
| Completion dashboard | Done | Reports tab and top metrics |
| Audit trail | Done | Governance tab audit panel |
| Architecture diagram | Done | `architecture.svg` |
| Cost optimisation | Done | Static deployment, no backend runtime or paid APIs |

## Architecture

![Architecture](./architecture.svg)

```mermaid
flowchart LR
  Employee["Employee"] --> UI["Browser Portal UI"]
  Manager["Manager L1"] --> UI
  Admin["Admin / HR"] --> UI
  UI --> Storage["Browser Local Storage Demo Data"]
  UI --> Export["CSV Achievement Report"]
  UI --> Host["Vercel Static Hosting"]
```

## Submission Deliverables

| Deliverable | Included |
| --- | --- |
| Live hosted demo URL | Deploy on Vercel |
| Source code repository | This repository |
| Architecture diagram | `architecture.svg` |
| Login credentials / role journeys | Demo login switcher in app |

## Cost Optimisation

The demo is a static front-end application. It has:

- No server process after deployment.
- No database cost for the hackathon demo.
- No paid API calls.
- Browser-local demo data for fast judging.
- A production-ready path to add Microsoft Entra ID, serverless APIs, and a relational audit store later.

## Notes for Judges

Use **Reset demo data** at the top of the app if you want to return to the seeded state during evaluation.
