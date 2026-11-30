# Definition of Ready

A story may be pulled into a sprint only when the team answers **yes** to all of these
during refinement. The Scrum Master checks the list at the start of sprint planning.

- [ ] Written as *As a … I want … so that …* (in `backlog.json`).
- [ ] **INVEST**: Independent, Negotiable, Valuable, Estimable, Small (≤ 5 points, otherwise split), Testable.
- [ ] Has acceptance criteria in *Given / When / Then* form that the PO agreed to.
- [ ] QA has written the test cases for it in [`docs/qa/test-cases.md`](../qa/test-cases.md).
- [ ] Estimated by the whole team with planning poker.
- [ ] Dependencies known (e.g. US-14 needs US-13's list; US-16 needs US-14's approve action).
- [ ] Any database change is identified (needs a migration under `supabase/migrations/`).

The **Definition of Done** is in [CONTRIBUTING.md](../../CONTRIBUTING.md#6-definition-of-done).
