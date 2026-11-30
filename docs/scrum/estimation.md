# Estimation guide (planning poker)

We estimate **stories only** (not tasks) in **story points** using the modified Fibonacci
scale `1, 2, 3, 5, 8, 13`. Points describe size/complexity/uncertainty relative to a
reference story, not hours.

## Reference stories
| Points | Reference | Why |
|---|---|---|
| 1 | US-04 Log out | One action, one button, no new data. |
| 3 | US-12 Request to borrow | New form, server action, validation and DB constraint. |
| 5 | US-05 List an item | Form + file upload + storage rules + validation. |

Anything above 5 must be split before it is Ready (e.g. "manage requests" was split into
US-13 see, US-14 approve/reject, US-15 cancel, US-17 return).

## How a round works
1. PO reads the story and the acceptance criteria; team asks questions (max 5 min).
2. Everyone picks a card privately and reveals at the same time.
3. Highest and lowest explain their reasoning.
4. Re-vote once. If still split, take the higher number (or split the story).
5. Write the number into `backlog.json` and re-generate the backlog.

## Capacity and velocity
- Capacity for a sprint = sum of the hours each person can really give in the 3 days.
- For Sprint 1 (no history) we commit to roughly 15-16 points.
- From Sprint 2 on, use **yesterday's weather**: plan about the average points actually
  *accepted* in the last sprints (see [release plan](release-plan.md)).
