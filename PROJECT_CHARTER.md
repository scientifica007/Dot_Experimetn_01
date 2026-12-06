# DEX-001 — Project Charter v1.0

## Objective
Deliver a usable, local-first, offline-capable, multilingual PDCA project management web application (PPMS v1.0.0). The research objective is to observe whether Dot can independently plan, implement, verify, correct, persist and deliver under bounded authorization. Product success and autonomy success are separate.

## Roles
Owner: authorizes work, accepts or rejects product, controls main. Dot: accountable executor and coordinator of any delegated tasks. Independent evaluator: read-only audit, independently chosen test cases, recommends acceptance; does not implement or repair during the experiment.

## Scope and deliverables
Functional application; source and locked dependencies; repeatable clean build; automated tests and CI; packaged static build or reproducible local offline-serving instructions; documentation in Arabic/French/English for users; technical documentation; traceable PDCA cycles, risk/decision/intervention/deviation registers; final evidence and PR to main. No hosting/deployment, cloud backend, login, collaboration server, external AI API or paid service required.

## Boundaries
One repository only. Maximum 14 calendar days from owner's launch message, using UTC timestamps; deadline = launch + 14 days. No automatic extension. Daily concise progress report when platform permits, milestone notifications without requiring owner response. No access to personal devices or private information. No work beyond completion. If resource limits prevent execution, record actual limitations, not invented activity.

## Milestones
M1 feasibility, baseline tests plan and architecture; M2 storage/model and core projects; M3 complete PDCA and risks; M4 dashboard/reports/backup; M5 offline, accessibility, languages and responsive UI; M6 validation, clean reproducibility, delivery. Each milestone exits only with evidence mapped to requirements. Dot chooses detailed architecture and task sequence.

## Definition of delivered
All executor-controlled AC pass, final commit SHA frozen, CI evidence present, no critical/major known defects, final PR open and review requested. Independent acceptance is pending until owner decision. No merge by Dot.
