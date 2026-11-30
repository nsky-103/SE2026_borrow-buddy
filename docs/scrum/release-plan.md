# Release plan, velocity and burndown

| Sprint | Goal | Planned stories | Planned pts | Accepted pts | Tag |
|---|---|---|---|---|---|
| 0 | Setup: repo, Supabase schema, Vercel, rules | – | – | – | – |
| 1 | Neighbour can register, list an item, others can find it | US-01, 02, 04, 05, 08, 11 | 16 | [fill at review] | `sprint-1` |
| 2 | Request dates, lender approves/rejects, no double booking (**MVP**) | US-12, 13, 14, 16, 15 | 15 | [fill at review] | `sprint-2` |
| 3 | Returns + manage/find listings comfortably | US-17, 03, 06, 07, 09, 10 | 13 | [fill at review] | `sprint-3` |
| | | **17 stories** | **44** | | |

**Velocity** = accepted points per sprint (only stories the PO accepted at the review count).
Average velocity after each sprint: `[fill]`.

## Sprint burndown
The Scrum Master records the **remaining story points of not-yet-Done stories** at the
end of each day (a story counts as burned only when it meets the Definition of Done).
Copy this block into each sprint file:

| Day | Ideal remaining | Actual remaining | Notes |
|---|---|---|---|
| 0 (planning) | P | P | |
| 1 | 2P/3 | | |
| 2 | P/3 | | |
| 3 (review) | 0 | | |

## Release burnup
Total scope 44 pts. Plot accepted points cumulatively per sprint against the scope line;
if scope changes (new stories added by the PO), draw the new scope line, do not hide it.

## Scope changes
| When | Change | Effect |
|---|---|---|
| Sprint 2 refinement | DB rule tasks added to US-12 and US-14 (security gap found) | No new points (inside existing acceptance criteria) |
| After Sprint 3 | Stakeholders showed a reference build; PO added **US-18 – US-25** as *Could/Should* candidates | Scope line rises once they are estimated; refine before Sprint 4 planning |
