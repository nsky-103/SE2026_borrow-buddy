# Sprint 2

Length: 3 days · Dates: [fill] · Tag at review: `sprint-2`

## Sprint goal
> A borrower can ask for an item for specific dates and the lender can say yes or no, without double bookings.

## Capacity
| Person | Hours available this sprint |
|---|---|
| | |

Planned: **15 story points**. Retro action items carried over from the previous sprint: [fill].

## Selected stories (ordered)
| Story | Points | Priority | Test cases |
|---|---|---|---|
| US-12 Request to borrow an item | 3 | Must | [US-12](../../qa/test-cases.md#us-12) |
| US-13 See incoming requests | 3 | Must | [US-13](../../qa/test-cases.md#us-13) |
| US-14 Approve or reject a request | 3 | Must | [US-14](../../qa/test-cases.md#us-14) |
| US-16 Prevent double booking | 3 | Must | [US-16](../../qa/test-cases.md#us-16) |
| US-15 Track and cancel my requests | 3 | Should | [US-15](../../qa/test-cases.md#us-15) |

## Sprint backlog (tasks)
One task = one branch = one PR. Assign each task to exactly one person.

| Task | Owner | Branch | Status |
|---|---|---|---|
| US-12: DB - borrow_requests table with end_after_start check (migration) | | `feature/US-12-db-borrow-requests-table-with` | Todo |
| US-12: DB - trigger refusing requests for own or unavailable items (migration) | | `feature/US-12-db-trigger-refusing-requests` | Todo |
| US-12: API - create request server action | | `feature/US-12-api-create-request-server` | Todo |
| US-12: UI - date range form on item page | | `feature/US-12-ui-date-range-form` | Todo |
| US-12: Test - unit tests for date range validation | | `feature/US-12-test-unit-tests-for` | Todo |
| US-13: API - incoming requests query | | `feature/US-13-api-incoming-requests-query` | Todo |
| US-13: UI - requests page - incoming tab | | `feature/US-13-ui-requests-page` | Todo |
| US-14: DB - trigger enforcing who may change a request's status (migration) | | `feature/US-14-db-trigger-enforcing-who` | Todo |
| US-14: API - status transition rules (domain module) | | `feature/US-14-api-status-transition-rules` | Todo |
| US-14: API - approve / reject server action | | `feature/US-14-api-approve-reject` | Todo |
| US-14: UI - approve and reject buttons | | `feature/US-14-ui-approve-and-reject` | Todo |
| US-14: Test - unit tests for every status transition | | `feature/US-14-test-unit-tests-for` | Todo |
| US-16: DB - exclusion constraint no_overlapping_approved_loans (migration) | | `feature/US-16-db-exclusion-constraint-no-overlapping-approved-loans` | Todo |
| US-16: API - map constraint error 23P01 to a friendly message | | `feature/US-16-api-map-constraint-error` | Todo |
| US-16: UI - overlap warning in incoming list | | `feature/US-16-ui-overlap-warning-in` | Todo |
| US-16: Test - unit tests for date overlap | | `feature/US-16-test-unit-tests-for` | Todo |
| US-15: API - outgoing requests query and cancel action | | `feature/US-15-api-outgoing-requests-query` | Todo |
| US-15: UI - requests page - outgoing tab | | `feature/US-15-ui-requests-page` | Todo |
| US-15: Test - unit tests for borrower transitions | | `feature/US-15-test-unit-tests-for` | Todo |

## Burndown (remaining points of stories not yet Done)
| Day | Ideal | Actual |
|---|---|---|
| 0 | 15 | 15 |
| 1 | 10 | |
| 2 | 5 | |
| 3 | 0 | |

## Daily scrum log
Use [the template](../templates/daily-scrum.md); one block per day.

## Sprint review
Use [the template](../templates/sprint-review.md).

## Retrospective
Use [the template](../templates/retrospective.md).

## Refinement notes (before planning)
- The starter RLS policy *"Borrowers and lenders can update their requests"* lets either party
  write any status, so a borrower could approve their own request by calling the API directly.
  Checking it only in the app is not enough (the publishable key is public).
  **Added tasks:** `US-14: DB - trigger enforcing who may change a request's status` and
  `US-12: DB - trigger refusing requests for own or unavailable items`. Points unchanged
  (the PO and team agreed it is part of the existing acceptance criteria).
