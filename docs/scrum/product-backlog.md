# Product Backlog

<!-- Generated from docs/scrum/backlog.json by `node scripts/backlog.mjs md`. Edit the JSON, not this file. -->

Owned by the Product Owner. Ordered by sprint, then by priority (MoSCoW).
Total: **25 stories, 44 story points** (8 not estimated yet - refine before planning).

| ID | Story | Points | Priority | Sprint |
|---|---|---|---|---|
| [US-01](#us-01) | Register an account | 3 | Must | 1 |
| [US-02](#us-02) | Log in | 2 | Must | 1 |
| [US-04](#us-04) | Log out | 1 | Must | 1 |
| [US-05](#us-05) | List an item | 5 | Must | 1 |
| [US-08](#us-08) | Browse items | 3 | Must | 1 |
| [US-11](#us-11) | View item details | 2 | Must | 1 |
| [US-12](#us-12) | Request to borrow an item | 3 | Must | 2 |
| [US-13](#us-13) | See incoming requests | 3 | Must | 2 |
| [US-14](#us-14) | Approve or reject a request | 3 | Must | 2 |
| [US-16](#us-16) | Prevent double booking | 3 | Must | 2 |
| [US-15](#us-15) | Track and cancel my requests | 3 | Should | 2 |
| [US-17](#us-17) | Mark an item as returned | 2 | Must | 3 |
| [US-03](#us-03) | Edit my profile | 2 | Should | 3 |
| [US-06](#us-06) | Edit or delete my item | 3 | Should | 3 |
| [US-07](#us-07) | Mark an item as unavailable | 2 | Should | 3 |
| [US-09](#us-09) | Search items by keyword | 2 | Should | 3 |
| [US-10](#us-10) | Filter items by category | 2 | Should | 3 |
| [US-18](#us-18) | Reset a forgotten password | ? | Should | - |
| [US-19](#us-19) | Public member profile | ? | Could | - |
| [US-20](#us-20) | Pickup details on approval | ? | Could | - |
| [US-21](#us-21) | Both sides confirm the return | ? | Could | - |
| [US-22](#us-22) | Rate and review after a loan | ? | Could | - |
| [US-23](#us-23) | In-app notifications | ? | Could | - |
| [US-24](#us-24) | Several photos per item | ? | Could | - |
| [US-25](#us-25) | Dashboard overview | ? | Could | - |

**Sprint 1** (16 pts) goal: A neighbour can create an account, list an item, and other people can find it.

**Sprint 2** (15 pts) goal: A borrower can ask for an item for specific dates and the lender can say yes or no, without double bookings.

**Sprint 3** (13 pts) goal: Close the lending loop (returns) and make listings easy to manage and find.

## US-01

### Register an account

**As a** neighbour, **I want** to create an account with my email, a password and a display name, **so that** I can lend and borrow items.

Story points: **3** · Priority: **Must** · Planned sprint: **1**

### Acceptance criteria
- [ ] AC1: Given I am signed out, when I submit a valid email, a password of at least 8 characters and a display name, then my account is created and I am signed in (or asked to confirm my email).
- [ ] AC2: Given I submit an email that is already registered, then I see an error and no second account is created.
- [ ] AC3: Given I leave the display name empty or the password is shorter than 8 characters, then I see a validation message and no account is created.
- [ ] AC4: Given my account is created, then a profile with my display name exists.

### Tasks
- US-01: DB - profile created by trigger on sign-up (migration)
- US-01: API - sign-up server action with validation
- US-01: UI - sign-up page and form errors
- US-01: Test - unit tests for sign-up validation

## US-02

### Log in

**As a** registered user, **I want** to log in with my email and password, **so that** I can reach my items and requests.

Story points: **2** · Priority: **Must** · Planned sprint: **1**

### Acceptance criteria
- [ ] AC1: Given I have an account, when I enter the correct email and password, then I am signed in and see my name in the header.
- [ ] AC2: Given I enter a wrong password, then I see "Invalid email or password" and stay on the login page.
- [ ] AC3: Given I open a page that needs an account while signed out, then I am sent to the login page and returned to that page after logging in.

### Tasks
- US-02: API - login server action
- US-02: UI - login page and header user menu
- US-02: API - requireUser() helper with redirect back
- US-02: Test - unit tests for redirect target sanitising

## US-03

### Edit my profile

**As a** registered user, **I want** to change my display name and neighbourhood area, **so that** borrowers know who and roughly where I am.

Story points: **2** · Priority: **Should** · Planned sprint: **3**

### Acceptance criteria
- [ ] AC1: Given I am logged in, when I save a new display name and area, then the new values are shown on my profile and on my item pages.
- [ ] AC2: Given I clear the display name, then I see a validation error and the old name is kept.
- [ ] AC3: Given I am another user, then I cannot change someone else's profile (enforced by Row Level Security).

### Tasks
- US-03: API - update profile server action
- US-03: UI - profile page with form
- US-03: Test - unit tests for profile validation

## US-04

### Log out

**As a** registered user, **I want** to log out, **so that** nobody else can use my account on a shared device.

Story points: **1** · Priority: **Must** · Planned sprint: **1**

### Acceptance criteria
- [ ] AC1: Given I am logged in, when I press "Log out", then my session ends and I am sent to the home page.
- [ ] AC2: Given I have logged out, when I open "My items", then I am sent to the login page.

### Tasks
- US-04: API - logout server action
- US-04: UI - log out button in header

## US-05

### List an item

**As a** lender, **I want** to list an item with a title, description, category, area and an optional photo, **so that** neighbours can see what they can borrow from me.

Story points: **5** · Priority: **Must** · Planned sprint: **1**

### Acceptance criteria
- [ ] AC1: Given I am logged in, when I submit a title (1-100 characters), a description and a category, then the item is saved with me as the owner and I see its page.
- [ ] AC2: Given I attach a JPEG, PNG or WebP image up to 5 MB, then it is uploaded to item-photos/<my user id>/ and shown on the item page.
- [ ] AC3: Given I attach a file that is not an image or is larger than 5 MB, then I see an error and the item is not saved.
- [ ] AC4: Given I am signed out, when I open "List an item", then I am sent to the login page.

### Tasks
- US-05: DB - items table, categories seed and item-photos bucket (migrations)
- US-05: API - create item server action with photo upload
- US-05: UI - new item form
- US-05: Test - unit tests for item and photo validation

## US-06

### Edit or delete my item

**As a** lender, **I want** to edit or delete items I listed, **so that** my listings stay correct.

Story points: **3** · Priority: **Should** · Planned sprint: **3**

### Acceptance criteria
- [ ] AC1: Given I own an item, when I change its details and save, then the item page shows the new details.
- [ ] AC2: Given I own an item, when I delete it and confirm, then it disappears from browsing and from "My items".
- [ ] AC3: Given I do not own an item, then I see no edit or delete controls and the database refuses the change.

### Tasks
- US-06: API - update and delete item server actions
- US-06: UI - edit item page and delete confirmation
- US-06: Test - manual RLS check with a second account

## US-07

### Mark an item as unavailable

**As a** lender, **I want** to switch an item between available and unavailable, **so that** I do not get requests while I need it myself.

Story points: **2** · Priority: **Should** · Planned sprint: **3**

### Acceptance criteria
- [ ] AC1: Given I own an item, when I mark it unavailable, then it shows an "Unavailable" badge and the request form is hidden.
- [ ] AC2: Given an item is unavailable, when I mark it available again, then borrowers can request it again.

### Tasks
- US-07: API - toggle availability server action
- US-07: UI - availability toggle on My items and item page

## US-08

### Browse items

**As a** neighbour, **I want** to see all listed items, newest first, **so that** I can discover what I could borrow.

Story points: **3** · Priority: **Must** · Planned sprint: **1**

### Acceptance criteria
- [ ] AC1: Given items exist, when I open the home page (signed in or not), then I see cards with photo, title, category, area and availability, newest first.
- [ ] AC2: Given no items exist, then I see a friendly empty state with a link to list an item.

### Tasks
- US-08: API - items query with category and owner name
- US-08: UI - home page item grid and empty state

## US-09

### Search items by keyword

**As a** borrower, **I want** to search items by a word in the title or description, **so that** I quickly find what I need.

Story points: **2** · Priority: **Should** · Planned sprint: **3**

### Acceptance criteria
- [ ] AC1: Given I type "drill" and search, then only items whose title or description contains "drill" (any letter case) are shown.
- [ ] AC2: Given nothing matches, then I see "No items match your search" and a way to clear it.
- [ ] AC3: Given I search, then the search term is kept in the URL so I can share the result.

### Tasks
- US-09: API - keyword filter with escaped ILIKE pattern
- US-09: UI - search box in the browse page
- US-09: Test - unit tests for search term sanitising

## US-10

### Filter items by category

**As a** borrower, **I want** to filter items by category, **so that** I only see the kind of thing I am looking for.

Story points: **2** · Priority: **Should** · Planned sprint: **3**

### Acceptance criteria
- [ ] AC1: Given I pick the category "Tools", then only Tools items are shown.
- [ ] AC2: Given I combine a category with a keyword, then both filters apply.
- [ ] AC3: Given I pick "All categories", then the filter is removed.

### Tasks
- US-10: API - category filter
- US-10: UI - category select next to search

## US-11

### View item details

**As a** borrower, **I want** to open an item and see its full description, photo, category, area and lender name, **so that** I can decide whether to ask for it.

Story points: **2** · Priority: **Must** · Planned sprint: **1**

### Acceptance criteria
- [ ] AC1: Given an item exists, when I open it, then I see title, photo, description, category, area, lender display name and availability.
- [ ] AC2: Given the item id does not exist, then I see a "not found" page.

### Tasks
- US-11: API - item detail query
- US-11: UI - item detail page and not-found page

## US-12

### Request to borrow an item

**As a** borrower, **I want** to request an item for a start and end date, **so that** the lender knows when I need it.

Story points: **3** · Priority: **Must** · Planned sprint: **2**

### Acceptance criteria
- [ ] AC1: Given I am logged in and the item is available and not mine, when I choose a start date (today or later) and an end date after it, then a pending request is created.
- [ ] AC2: Given the end date is not after the start date, then I see an error (the database also rejects it).
- [ ] AC3: Given the item is my own or unavailable, then the request form is not shown and the server refuses the request.
- [ ] AC4: Given I am signed out, then I see "Log in to request this item".

### Tasks
- US-12: DB - borrow_requests table with end_after_start check (migration)
- US-12: DB - trigger refusing requests for own or unavailable items (migration)
- US-12: API - create request server action
- US-12: UI - date range form on item page
- US-12: Test - unit tests for date range validation

## US-13

### See incoming requests

**As a** lender, **I want** to see the requests for my items with borrower name, dates and status, **so that** I can decide who gets my item.

Story points: **3** · Priority: **Must** · Planned sprint: **2**

### Acceptance criteria
- [ ] AC1: Given others requested my items, when I open "Requests", then I see an "Incoming" list with item, borrower, dates and status, pending ones first.
- [ ] AC2: Given I have no incoming requests, then I see an empty state.
- [ ] AC3: Given I am not the lender, then I cannot see those requests (Row Level Security).

### Tasks
- US-13: API - incoming requests query
- US-13: UI - requests page - incoming tab

## US-14

### Approve or reject a request

**As a** lender, **I want** to approve or reject a pending request, **so that** the borrower knows whether they get the item.

Story points: **3** · Priority: **Must** · Planned sprint: **2**

### Acceptance criteria
- [ ] AC1: Given a pending request for my item, when I approve it, then its status becomes "approved".
- [ ] AC2: Given a pending request for my item, when I reject it, then its status becomes "rejected".
- [ ] AC3: Given a request that is not pending, then approve and reject are not offered and the server refuses them.
- [ ] AC4: Given I am the borrower, then I cannot approve my own request.

### Tasks
- US-14: DB - trigger enforcing who may change a request's status (migration)
- US-14: API - status transition rules (domain module)
- US-14: API - approve / reject server action
- US-14: UI - approve and reject buttons
- US-14: Test - unit tests for every status transition

## US-15

### Track and cancel my requests

**As a** borrower, **I want** to see the status of my requests and cancel a pending one, **so that** I know where I stand and can change my mind.

Story points: **3** · Priority: **Should** · Planned sprint: **2**

### Acceptance criteria
- [ ] AC1: Given I made requests, when I open "Requests", then I see an "Outgoing" list with item, lender, dates and status.
- [ ] AC2: Given one of my requests is pending, when I cancel it, then its status becomes "cancelled".
- [ ] AC3: Given a request is approved, rejected or returned, then I cannot cancel it.

### Tasks
- US-15: API - outgoing requests query and cancel action
- US-15: UI - requests page - outgoing tab
- US-15: Test - unit tests for borrower transitions

## US-16

### Prevent double booking

**As a** lender, **I want** the system to stop me approving two loans of the same item with overlapping dates, **so that** I never promise one item to two people.

Story points: **3** · Priority: **Must** · Planned sprint: **2**

### Acceptance criteria
- [ ] AC1: Given an approved loan for 10-12 May, when I try to approve another request for 11-14 May, then I see "These dates overlap an approved loan" and the request stays pending.
- [ ] AC2: Given an approved loan for 10-12 May, when I approve a request for 13-15 May, then it is approved.
- [ ] AC3: Given a request overlaps an approved loan, then the incoming list warns me before I press approve.

### Tasks
- US-16: DB - exclusion constraint no_overlapping_approved_loans (migration)
- US-16: API - map constraint error 23P01 to a friendly message
- US-16: UI - overlap warning in incoming list
- US-16: Test - unit tests for date overlap

## US-17

### Mark an item as returned

**As a** lender, **I want** to mark an approved loan as returned, **so that** the item can be lent again and the history is correct.

Story points: **2** · Priority: **Must** · Planned sprint: **3**

### Acceptance criteria
- [ ] AC1: Given an approved loan of my item, when I press "Mark as returned", then its status becomes "returned".
- [ ] AC2: Given a request that is not approved, then "Mark as returned" is not offered and the server refuses it.
- [ ] AC3: Given I am the borrower, then I cannot mark the item as returned.

### Tasks
- US-17: API - returned transition
- US-17: UI - mark as returned button
- US-17: Test - unit tests for returned transition

## US-18

### Reset a forgotten password

**As a** registered user, **I want** to reset my password by email, **so that** I can get back into my account.

Story points: **not estimated** · Priority: **Should** · Planned sprint: **backlog**

_Source: Stakeholder input: reference build shown to the team._

### Acceptance criteria
- [ ] AC1: Given I request a reset for my email, then I receive a link (the page never says whether the email exists).
- [ ] AC2: Given I open the link and set a new password of at least 8 characters, then I can log in with it.

### Tasks
- (split into tasks at sprint planning)

## US-19

### Public member profile

**As a** neighbour, **I want** to see a lender's public profile with name, area and their listings, **so that** I know who I am borrowing from.

Story points: **not estimated** · Priority: **Could** · Planned sprint: **backlog**

_Source: Stakeholder input: reference build shown to the team._

### Acceptance criteria
- [ ] AC1: Given I click a lender's name, then I see their display name, area and listings, never their email.

### Tasks
- (split into tasks at sprint planning)

## US-20

### Pickup details on approval

**As a** lender, **I want** to add pickup details (time, place) when I approve, **so that** the borrower knows how to collect the item.

Story points: **not estimated** · Priority: **Could** · Planned sprint: **backlog**

_Source: Stakeholder input: reference build shown to the team._

### Acceptance criteria
- [ ] AC1: Given I approve a request with pickup details, then the borrower sees them on their outgoing request.

### Tasks
- (split into tasks at sprint planning)

## US-21

### Both sides confirm the return

**As a** borrower, **I want** to mark that I returned the item, and the lender confirms, **so that** the loan is only completed when both agree.

Story points: **not estimated** · Priority: **Could** · Planned sprint: **backlog**

_Source: Stakeholder input: reference build shown to the team._

### Acceptance criteria
- [ ] AC1: Given an approved loan, when the borrower marks it returned, then it waits for the lender.
- [ ] AC2: Given both have confirmed, then the status is returned.
- [ ] AC3: Note: changes the behaviour accepted in US-17 - PO decides.

### Tasks
- (split into tasks at sprint planning)

## US-22

### Rate and review after a loan

**As a** borrower or lender, **I want** to give the other person 1-5 stars and a short review after a finished loan, **so that** trust grows in the neighbourhood.

Story points: **not estimated** · Priority: **Could** · Planned sprint: **backlog**

_Source: Stakeholder input: reference build shown to the team._

### Acceptance criteria
- [ ] AC1: Given a returned loan I took part in, then I can review the other person once.
- [ ] AC2: Given a review exists, then it shows on that person's public profile (US-19).

### Tasks
- (split into tasks at sprint planning)

## US-23

### In-app notifications

**As a** registered user, **I want** to see a notification when a request about me changes, **so that** I do not have to keep checking the Requests page.

Story points: **not estimated** · Priority: **Could** · Planned sprint: **backlog**

_Source: Stakeholder input: reference build shown to the team._

### Acceptance criteria
- [ ] AC1: Given someone requests my item or my request is approved/rejected, then I get a notification and the header shows the unread count.

### Tasks
- (split into tasks at sprint planning)

## US-24

### Several photos per item

**As a** lender, **I want** to add up to 6 photos to an item, **so that** borrowers can see its condition.

Story points: **not estimated** · Priority: **Could** · Planned sprint: **backlog**

_Source: Stakeholder input: reference build shown to the team._

### Acceptance criteria
- [ ] AC1: Given I attach up to 6 images (each JPEG/PNG/WebP, max 5 MB), then they are shown as a gallery on the item page.

### Tasks
- (split into tasks at sprint planning)

## US-25

### Dashboard overview

**As a** registered user, **I want** one page that shows what needs my attention (pending requests, active loans), **so that** I can act quickly.

Story points: **not estimated** · Priority: **Could** · Planned sprint: **backlog**

_Source: Stakeholder input: reference build shown to the team._

### Acceptance criteria
- [ ] AC1: Given I have pending incoming requests or active loans, then the dashboard lists them with links.

### Tasks
- (split into tasks at sprint planning)

