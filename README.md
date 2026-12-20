# Residence Crystal

**Residence Crystal** is a furnished-accommodation and property-management platform for owners and operators who rent rooms, apartments, and houses by the night.

Its central objective is to provide a reliable, auditable view of each property's financial performance: **what was earned, what money was actually received, what was spent, what remains unpaid, and how those figures change across days, weeks, months, and years.**

The system is designed for owners who may manage several properties, with each property containing multiple independently rentable accommodations.

---

## Table of contents

- [Product objectives](#product-objectives)
- [Core concepts](#core-concepts)
- [The most important accounting rule](#the-most-important-accounting-rule)
- [Nightly revenue allocation](#nightly-revenue-allocation)
- [Worked example: Saturday to Tuesday](#worked-example-saturday-to-tuesday)
- [Monthly and yearly reporting](#monthly-and-yearly-reporting)
- [Payments and cash inflows](#payments-and-cash-inflows)
- [Expenses and cash outflows](#expenses-and-cash-outflows)
- [Financial reports and indicators](#financial-reports-and-indicators)
- [Booking and payment lifecycle](#booking-and-payment-lifecycle)
- [Properties, accommodations, and access control](#properties-accommodations-and-access-control)
- [Functional requirements](#functional-requirements)
- [Suggested data model](#suggested-data-model)
- [Accounting and data-integrity rules](#accounting-and-data-integrity-rules)
- [Technology and architecture](#technology-and-architecture)
- [Security and auditability](#security-and-auditability)
- [Testing priorities](#testing-priorities)
- [Development roadmap](#development-roadmap)
- [Project status](#project-status)

---

## Product objectives

Residence Crystal should make it possible to answer the following questions without manually combining spreadsheets, receipts, and bank statements:

1. How much revenue did a property earn during a selected period?
2. How much money was collected during that period, regardless of when the related stays took place?
3. How much did the property spend, and how much of that spending was actually paid?
4. What is the net cash flow and operating result for a property or for all properties managed by an owner?
5. Which bookings are unpaid or partially paid?
6. How much money received in advance relates to accommodation that has not yet been provided?
7. Which accommodations generate the most revenue, have the highest occupancy, or incur the highest operating costs?
8. Can a user move from a summary figure to the underlying bookings, payments, receipts, expenses, and corrections?

### Product principles

- **Night-based rental:** rooms, apartments, and houses are rented by the night.
- **Period-accurate revenue:** each night's accommodation revenue belongs to the calendar period containing that night.
- **Separate revenue and cash flow:** a payment date must never be used as a substitute for the date revenue is earned.
- **Property-level visibility:** an owner can view one property or consolidate properties they are authorised to manage.
- **Traceability:** financial records must be linked to source bookings, payments, expenses, refunds, and adjustments.
- **No silent changes:** posted financial transactions are corrected through traceable reversals or adjustments, not by silently deleting history.

## Core concepts

### Property

A property is a residence or location managed through the platform. An owner may manage more than one property. Financial reports can be filtered by property or consolidated across the owner's authorised properties.

### Accommodation

An accommodation is an independently rentable unit within a property. Supported types are:

- **Room** — a furnished room rented as a unit.
- **Apartment** — a furnished apartment rented as a unit.
- **House** — a furnished house rented as a unit.

Each accommodation has its own availability, nightly pricing, status, and booking history. The first version treats each accommodation as the unit being booked; it does not assume bed-by-bed or shared-room inventory.

### Booking / stay

A booking records the guest, accommodation, check-in date, checkout date, agreed price, discounts or additional charges, booking status, and payment status.

A stay is represented by a date interval:

`[check_in_date, checkout_date)`

The check-in date is included. The checkout date is excluded. Therefore, a guest checking in on Saturday and checking out on Tuesday occupies **three nights**: Saturday, Sunday, and Monday. Tuesday is the departure date, not an additional night.

### Booking night

A booking night is the financial and operational record for one occupied night. It stores the date and the final amount attributable to that night. The system should preserve the agreed nightly amount even if the accommodation's standard price changes later.

### Payment

A payment is money actually received. It has its own transaction date, amount, currency, payment method, receiving account, reference, and allocation to one or more bookings or invoices.

### Expense

An expense records a cost incurred by a property or business. It includes the category, supplier or payee, amount, date incurred, due date if applicable, payment status, and supporting documents.

---

## The most important accounting rule

Residence Crystal must maintain two distinct timelines:

| View | What determines the period? | What does it answer? |
|---|---|---|
| **Earned revenue** | The date of each accommodation night | How much accommodation revenue belongs to this week, month, or year? |
| **Cash inflow** | The date money was actually received | How much money entered the cash, mobile-money, or bank accounts during this period? |

The same separation applies to expenses:

| View | What determines the period? | What does it answer? |
|---|---|---|
| **Expense incurred** | The date the cost relates to or was incurred | What operating costs belong to this period? |
| **Cash outflow** | The date the expense was actually paid | How much money left the accounts during this period? |

These figures are related, but they are not interchangeable. A guest may pay for a three-night stay before arriving. The payment is a cash inflow on the day it is received; the accommodation revenue is earned across the three occupied nights.

This distinction is essential for accurate weekly, monthly, and annual reporting.

## Nightly revenue allocation

### Period convention

The default reporting calendar uses:

- **Week:** Monday 00:00 through Sunday 23:59:59 (ISO-style week).
- **Month:** the first through the last calendar day of the month.
- **Year:** 1 January through 31 December.
- **Time zone:** the property's configured time zone. For a Cameroon property, the default is `Africa/Douala`.

The reporting calendar should be configurable, but every report must use one clearly identified convention. The examples in this README use Monday-to-Sunday weeks.

### Allocation rule

For every booking, generate one booking-night record for each date beginning on check-in and ending immediately before checkout.

For a reporting period `P`:

```text
Earned accommodation revenue(P)
  = SUM(final_net_amount for booking nights whose stay_date is inside P
        and whose revenue has been earned and not reversed)
```

In practical terms:

1. Create one night for each occupied date in the stay interval.
2. Store the final amount for that night, including the applicable discount and any night-specific price adjustment.
3. Assign the night's revenue to the calendar date on which that night begins.
4. Aggregate nights by the selected day, week, month, or year.
5. Do not assign the whole booking total to check-in, checkout, or payment date.

If nightly rates vary, allocate each night's actual agreed price. If a booking-level discount applies, distribute it across the relevant nights using a documented and consistent rule, or store the already-discounted amount on each booking night. Rounding differences must be resolved deterministically so that the sum of booking nights equals the booking's accommodation total.

### Worked example: Saturday to Tuesday

Assume a guest checks in on **Saturday 11 July 2026** and checks out on **Tuesday 14 July 2026**. The nightly price is **30,000 XAF**.

The guest stays for three nights:

| Night | Date | Reporting week | Revenue earned |
|---|---|---|---:|
| Night 1 | Saturday 11 July | 6–12 July | 30,000 XAF |
| Night 2 | Sunday 12 July | 6–12 July | 30,000 XAF |
| Night 3 | Monday 13 July | 13–19 July | 30,000 XAF |
| Checkout | Tuesday 14 July | Not a billed night | 0 XAF |
| **Total** | **3 nights** | | **90,000 XAF** |

The weekly revenue reports must therefore show:

- **Week of 6–12 July:** 60,000 XAF.
- **Week of 13–19 July:** 30,000 XAF.

The system must not put all 90,000 XAF in the week of check-in. It must also not create a fourth night for Tuesday.

### What happens if the guest pays in advance?

Suppose the guest pays the full 90,000 XAF on **Friday 10 July 2026**.

| Report | Week of 6–12 July | Week of 13–19 July |
|---|---:|---:|
| Cash received | 90,000 XAF | 0 XAF |
| Accommodation revenue earned | 60,000 XAF | 30,000 XAF |

The cash report records the full payment in the week it was received. The revenue report distributes the amount across the nights in which the accommodation was provided. Both reports are correct because they answer different questions.

If the guest instead pays 30,000 XAF on 10 July and the remaining 60,000 XAF on 14 July, cash inflows are 30,000 XAF in the first week and 60,000 XAF in the second week. Earned revenue remains 60,000 XAF and 30,000 XAF respectively.

## Monthly and yearly reporting

The exact same nightly allocation rule applies to month and year boundaries. The application must not use a separate month-end or year-end calculation.

### Month boundary example

A guest checks in on **30 January** and checks out on **2 February**. The stay consists of three nights:

| Night | Revenue period |
|---|---|
| 30 January | January |
| 31 January | January |
| 1 February | February |

Two nights belong to January and one belongs to February.

### Year boundary example

A guest checks in on **31 December** and checks out on **2 January**. The stay consists of two nights:

| Night | Revenue period |
|---|---|
| 31 December | Previous calendar year |
| 1 January | New calendar year |

One night's revenue belongs to each year.

The implementation must use calendar-aware date operations, including leap years and month lengths. Do not calculate nights by assuming every month has 30 days or every year has 365 days.

## Payments and cash inflows

### Supported payment methods

The payment method must be recorded explicitly. Initial supported methods are:

- Cash.
- MTN Mobile Money.
- Orange Money.
- Bank transfer.

The design should allow additional methods to be added without changing the booking or revenue-allocation logic.

### Payment requirements

A payment record should contain at least:

- Unique payment identifier.
- Property and receiving cash/bank account.
- Payer or guest.
- Amount and currency.
- Payment method.
- Date and time received.
- External transaction reference, where available.
- Related booking, invoice, or customer advance.
- Allocation amount and allocation status.
- Recorded-by user and audit timestamps.
- Receipt or proof-of-payment attachment, where available.

Support full payments, partial payments, advance payments, and payments made after checkout. A payment may be allocated across multiple booking charges only when the allocation is explicit and auditable.

### Payment status

Payment status should be derived from the outstanding amount rather than manually maintained as an unrelated value:

- **Unpaid:** no amount has been allocated or received against the amount due.
- **Partially paid:** some amount has been paid, but a balance remains.
- **Paid:** the amount due has been fully settled.
- **Overpaid / credit:** received funds exceed the amount currently due and must remain visible as a customer credit or unallocated advance until resolved.
- **Refunded / partially refunded:** all or part of a previously received payment has been returned.

### Advance payments and customer deposits

Money received before a stay is provided is a cash inflow, but it is not automatically earned accommodation revenue. It should be tracked as a customer advance or unearned revenue until the relevant night is earned.

A refundable security deposit must be kept separate from accommodation revenue. It remains a liability while it is refundable. A retained amount for damage or another valid charge must be recorded as an explicitly approved charge or recovery, not silently converted into room revenue.

### Refunds and corrections

A refund is a cash outflow on the date the money is returned. It must reference the original payment and, where relevant, the booking or customer deposit.

Do not delete the original payment to represent a refund. Keep the original transaction and record a linked refund or reversal so the history remains auditable. The effect on earned revenue depends on the reason: for example, an unearned advance refund reduces the customer advance, while a refund for a previously earned night requires a documented revenue adjustment.

## Expenses and cash outflows

Expenses must be recorded independently from payments so that an expense can be incurred on one date and paid on another.

### Suggested expense categories

Categories should be configurable. Examples include:

- Cleaning and housekeeping.
- Laundry and linen.
- Repairs and maintenance.
- Furniture, appliances, and equipment.
- Electricity, water, internet, and other utilities.
- Property rent or lease costs, where applicable.
- Staff salaries, wages, and service providers.
- Security.
- Supplies and consumables.
- Insurance, licences, and administrative costs.
- Marketing and booking commissions.
- Taxes and statutory charges, as configured for the business.
- Other approved operating expenses.

### Expense record

An expense should contain:

- Property and, optionally, the accommodation it relates to.
- Category and description.
- Supplier or payee.
- Amount and currency.
- Date incurred and due date, if applicable.
- Payment status.
- One or more payment records with their actual payment dates.
- Payment method and source account.
- Invoice, receipt, or supporting attachment.
- User who created and approved the expense.

An unpaid expense appears in expenses incurred and accounts payable, but it does not appear as a cash outflow until it is paid. A payment made for an expense appears as a cash outflow on the actual payment date.

### Transfers between accounts

Moving money from cash to a bank account, or from one business account to another, is an internal transfer. It must not be counted as business income or business expense. Record the transfer against both accounts so that account balances reconcile without inflating total inflows or outflows.

## Financial reports and indicators

The accounting dashboard should provide a consistent date-range selector and filters for owner, property, accommodation, accommodation type, and transaction category, subject to the user's permissions.

### Essential reports

| Report | Calculation / purpose |
|---|---|
| Revenue by stay date | Sum of earned booking-night amounts in the selected period. |
| Cash inflows | Sum of payments actually received in the selected period, less separately presented refunds if showing net receipts. |
| Expenses incurred | Sum of expenses assigned to the selected expense-recognition date. |
| Cash outflows | Sum of expense payments, refunds, and other external payments actually made in the selected period. |
| Net cash flow | Cash inflows minus cash outflows, excluding internal account transfers. |
| Operating result | Earned revenue plus other recognised income, less recognised expenses for the selected period. |
| Accounts receivable | Earned amounts that have not yet been collected. |
| Customer advances | Amount received for services or nights not yet provided, excluding separately tracked security deposits. |
| Accounts payable | Expenses incurred but not yet paid. |
| Account balances | Opening balance plus receipts, less payments and refunds, adjusted for transfers. |
| Booking revenue breakdown | Revenue by booking, accommodation, accommodation type, and night. |
| Expense breakdown | Expenses by category, property, supplier, and date. |

### Dashboard summary

At minimum, the main financial dashboard should display:

- Earned revenue for the selected period.
- Cash received for the selected period.
- Expenses incurred for the selected period.
- Cash paid for the selected period.
- Net cash flow.
- Operating result.
- Outstanding customer balances.
- Customer advances and refundable deposits.
- Outstanding supplier expenses.

Each total must be clickable or otherwise drillable to the transactions that make it up. A user must be able to identify why a figure changed and trace it back to its source records.

### Occupancy and operational indicators

Financial reporting should be complemented by:

- Available, occupied, and blocked nights.
- Occupancy rate per accommodation and property.
- Average nightly rate.
- Revenue per available accommodation night, where the required availability data exists.
- Revenue by accommodation type: room, apartment, and house.
- Maintenance and operating costs by property or accommodation.

The denominator used for occupancy must be explicit. For example, blocked maintenance nights should not be treated as available nights if the business chooses to exclude them from sellable capacity.

## Booking and payment lifecycle

Booking status and payment status are separate concepts. A booking can be confirmed but unpaid, or completed but partially paid.

A typical booking lifecycle is:

1. **Draft / quotation:** dates, accommodation, guest, price, and terms are being prepared. No earned revenue exists.
2. **Pending:** awaiting confirmation or a required deposit.
3. **Confirmed:** accommodation and dates are reserved. Advance payments may be received, but future nights are not yet earned.
4. **Checked in / in progress:** the guest has arrived. Nightly earning follows the configured stay policy and actual stay records.
5. **Completed / checked out:** the stay has ended. All applicable booking nights and charges should be finalised.
6. **Cancelled:** the stay will not take place or will take place only in part. Any cancellation fee, retained advance, or refund must be recorded as a distinct, reason-coded financial item.

The system should also handle date changes, early departures, extensions, no-shows, partial refunds, discounts, and additional charges. Each change must preserve the original booking and financial history.

For cancelled stays, no accommodation-night revenue should be created for nights that were not provided merely because a booking existed. Any cancellation or no-show amount should be represented by its own charge and recognition rule, configurable to the business's policy.

## Properties, accommodations, and access control

### Ownership model

- A platform-level administrator is distinct from a property owner.
- A platform administrator can create properties and owner accounts and can block properties or users according to platform permissions.
- An owner may manage multiple properties.
- An owner can manage users and assign their access within the properties they control.
- Property-level users must only see data for properties to which they have been granted access.

### Localised views

Operational screens should be scoped to a selected property by default. A user with access to multiple properties can switch the active property or use an explicitly labelled consolidated view. A consolidated report must never silently mix properties when the user believes they are viewing only one.

When creating accommodations or importing them in bulk, the user must select the target property. The backend must verify that the user has permission to create records in that property; hiding a property in the frontend is not sufficient security.

## Functional requirements

### Property and accommodation management

- Create, view, update, activate, and deactivate properties.
- Create and manage rooms, apartments, and houses as rentable accommodations.
- Store accommodation descriptions, facilities, photos, capacity, nightly prices, and operational status.
- Manage availability and prevent overlapping confirmed bookings for the same accommodation.
- Record blocked periods for maintenance or owner use.

### Guest and booking management

- Maintain guest profiles and booking history.
- Create quotations and bookings with check-in and checkout dates.
- Calculate the number of nights using the inclusive-check-in / exclusive-checkout rule.
- Support nightly rate variations, discounts, additional charges, and documented price adjustments.
- Track booking status separately from payment status.
- Record check-in, checkout, early departure, extension, cancellation, and no-show events.
- Generate booking summaries, invoices, and receipts as applicable.

### Financial management

- Record and allocate cash, MTN Mobile Money, Orange Money, and bank-transfer payments.
- Support partial, advance, late, and overpayments.
- Record customer advances and refundable security deposits separately.
- Record expenses, suppliers, categories, supporting documents, and split payments.
- Record refunds, reversals, adjustments, and internal transfers.
- Provide daily, weekly, monthly, and yearly reports using the rules in this README.
- Reconcile recorded cash and mobile-money/bank account activity against statements.
- Export filtered reports for review and accounting.

### User and administration management

- Authenticate users and manage sessions securely.
- Enforce role-based access control and property-level data isolation.
- Allow owners to manage users within their authorised properties.
- Keep platform administration separate from property operations.
- Log important user and financial actions.

## Suggested data model

The following is a conceptual starting point. Exact table names and normalisation may evolve during implementation.

| Entity | Purpose |
|---|---|
| `users` | User identity and authentication data. |
| `owners` | Owner/business profile, if separated from user identity. |
| `properties` | Properties managed on the platform, including base currency and time zone. |
| `property_memberships` | User-to-property access and property-level role. |
| `accommodations` | Rentable rooms, apartments, and houses. |
| `guests` | Guest/customer records. |
| `bookings` | Reservation, stay dates, status, guest, and agreed terms. |
| `booking_nights` | One row per stay date, with the final nightly amount and revenue status. |
| `booking_charges` | Additional fees, discounts, cancellation charges, and other non-nightly items. |
| `invoices` / `invoice_lines` | Documents and amounts due to the guest, if invoicing is enabled. |
| `payments` | Actual money received and its receiving account. |
| `payment_allocations` | Links payment amounts to bookings, charges, invoices, advances, or deposits. |
| `refunds` | Money returned, linked to the original payment and reason. |
| `expenses` | Costs incurred by a property or the business. |
| `expense_payments` | Actual payments made against expenses. |
| `expense_categories` | Configurable expense classification. |
| `financial_accounts` | Cash drawers, MTN MoMo, Orange Money, and bank accounts. |
| `account_transfers` | Internal movements between financial accounts. |
| `journal_entries` / `journal_lines` | Optional double-entry accounting ledger for auditable financial postings. |
| `attachments` | Receipts, invoices, proofs of payment, and other files. |
| `audit_logs` | Important changes, approvals, reversals, and administrative actions. |

### Important booking-night fields

A `booking_nights` record should include, at minimum:

- `booking_id` and `accommodation_id`.
- `stay_date` (the local calendar date on which the night begins).
- `currency`.
- `gross_amount`, `discount_amount`, and `net_amount`, or an equivalent transparent breakdown.
- `revenue_status` (for example, pending, earned, reversed).
- `earned_at` or another auditable recognition timestamp.
- Creation and update metadata.

A unique constraint should prevent duplicate night rows for the same booking and stay date. The nightly amounts should be stored as a booking-time snapshot; they must not be recalculated from today's accommodation price when an old report is opened.

## Accounting and data-integrity rules

These rules are critical to the reliability of financial reports:

1. **Use date intervals consistently.** A stay includes check-in and excludes checkout: `[check_in_date, checkout_date)`. The number of nights is the date difference, not an inclusive count of both dates.
2. **Allocate revenue per night.** Never place the complete booking value in the check-in week, month, or year by default.
3. **Use property-local dates.** Convert timestamps using the property's time zone before assigning calendar periods. Store timestamps in UTC and store business dates explicitly where appropriate.
4. **Use exact monetary arithmetic.** Do not use binary floating-point values for money. Use a database decimal type or integer minor units, with an explicit currency on financial records.
5. **Preserve rate history.** A change to the current accommodation price must not alter the amount of an existing booking night.
6. **Separate transaction date from earning date.** A payment date controls cash-inflow reporting; a stay date controls nightly revenue reporting.
7. **Separate expense date from payment date.** The incurred date controls expense reporting; the actual payment date controls cash-outflow reporting.
8. **Avoid double counting.** Payment allocations, account transfers, refunds, advances, and deposits must not be counted as new accommodation revenue.
9. **Keep a full audit trail.** Do not hard-delete posted payments, refunds, expenses, or accounting entries. Use reversals and adjustment entries with a reason and responsible user.
10. **Reconcile totals.** The sum of a booking's nightly amounts and applicable charges must reconcile to the booking total. Payment allocations must not exceed the amount available unless an explicit customer credit is recorded.
11. **Protect period integrity.** Reports for a closed or previously reviewed period should not silently change. Corrections to prior periods must be visible and traceable.
12. **Scope every query.** Every property-owned record must be accessed through a permission-checked property scope on the backend.

### Recommended accounting treatment

The application should preserve enough information to support an auditable ledger. A simplified accrual-oriented treatment is:

| Event | Debit | Credit |
|---|---|---|
| Advance payment received | Cash / bank / mobile-money account | Customer advances / unearned revenue |
| Night's accommodation provided | Customer advances, or accounts receivable if unpaid | Accommodation revenue |
| Expense incurred but not yet paid | Relevant expense account | Accounts payable |
| Expense paid | Accounts payable, or relevant expense account if recorded at payment | Cash / bank / mobile-money account |
| Refund of an unearned advance | Customer advances | Cash / bank / mobile-money account |
| Internal account transfer | Destination cash/bank account | Source cash/bank account |

This is a conceptual accounting model, not a substitute for configuring the final chart of accounts, tax treatment, and statutory reports with a qualified accountant. Tax and invoicing rules should be configurable for the jurisdictions in which the platform is used. Where a tax is collected on behalf of a government authority, track it separately as a tax liability rather than silently treating it as accommodation revenue.

## Technology and architecture

The intended application stack is:

| Layer | Technology |
|---|---|
| Frontend | Angular and TypeScript |
| Backend | Node.js, Express.js, and TypeScript |
| Database | PostgreSQL |
| ORM and migrations | Prisma ORM and Prisma Migrate |
| API | REST API, versioned under `/api/v1`, with OpenAPI documentation |
| Validation | Zod at backend request boundaries |
| Authentication | Secure server-managed sessions using HTTP-only cookies |
| Testing | Angular testing tools, Vitest or Jest, Supertest, and Playwright |
| Quality and security | ESLint, Prettier, dependency checks, and security scanning |
| CI/CD | GitHub Actions |
| Hosting direction | Cloud deployment using Vercel services; no self-managed VPS is assumed by this project direction. |

### Architecture principles

- Use a **modular monolith** for the initial product rather than introducing microservices before there is a demonstrated need.
- Organise backend and frontend features by business module.
- Apply a simple hexagonal architecture within modules: domain logic should not depend directly on HTTP, database, or framework details.
- Keep accounting calculations in tested domain/application services, not in UI components or report-specific ad hoc queries.
- Centralise date-period and money-handling utilities so every report uses identical rules.
- Keep API contracts documented and validate incoming data at system boundaries.
- Use database migrations for every schema change; do not rely on manual production database edits.

### Suggested modules

- Identity and access management.
- Owners and property management.
- Accommodation and availability management.
- Guests and bookings.
- Payments and customer balances.
- Expenses and suppliers.
- Accounting, reports, and reconciliation.
- Documents and attachments.
- Notifications and audit logs.

## Security and auditability

- Enforce authentication and authorisation on the backend for every protected operation.
- Apply property-level access checks to reads, writes, exports, and background processing.
- Use HTTP-only, secure cookies in production and appropriate CSRF protections for cookie-based authentication.
- Hash passwords with a suitable password-hashing algorithm; never store plaintext passwords.
- Validate and constrain uploaded files and protect private documents from public access.
- Keep secrets in deployment environment variables, never in source control.
- Record who created, updated, approved, refunded, reversed, or exported important financial records.
- Restrict sensitive actions such as refunds, financial corrections, and account management by permission.
- Back up the database and test restoration procedures.
- Do not store bank-card details; use the relevant payment provider's secure flow if card payments are introduced later.

## Testing priorities

Financial correctness is a release requirement, not merely a reporting feature. Automated tests should cover at least the following cases:

| Scenario | Expected result |
|---|---|
| Saturday check-in, Tuesday checkout | Three booking nights: Saturday, Sunday, Monday. |
| Saturday-to-Tuesday stay across a Monday week boundary | Two nights in the first Monday-to-Sunday week and one in the next. |
| Stay crosses a month boundary | Each night is assigned to its own calendar month. |
| Stay crosses 31 December / 1 January | Each night is assigned to its own calendar year. |
| Leap-year February | Correct number of nights and correct month allocation. |
| Full advance payment | Cash inflow appears on receipt date; revenue is allocated to stay nights. |
| Split payment | Cash inflows follow their individual receipt dates; earned revenue does not move. |
| Payment after checkout | Cash inflow appears on the later receipt date; earned revenue remains in the stay periods. |
| Partial refund | Original payment remains visible; refund is a separate linked outflow. |
| Refund of an advance for a cancelled stay | Advance liability and cash balance are reduced; no unprovided accommodation revenue is created. |
| Expense incurred now and paid later | Expense and cash outflow appear in their respective periods. |
| Internal transfer between accounts | Account balances change, but total business income and expenses do not. |
| Accommodation price changes | Existing booking-night amounts remain unchanged. |
| User accesses another owner's property | Backend rejects the request. |
| Duplicate booking-night generation | Unique constraints and application logic prevent duplicate revenue. |

The Saturday-to-Tuesday, month-boundary, year-boundary, advance-payment, and expense-date tests should be included in the first accounting test suite before building advanced dashboards.

## Development roadmap

A practical implementation order is:

1. **Foundation:** repository setup, environments, authentication, users, owners, properties, property memberships, and access-control tests.
2. **Inventory:** accommodations, accommodation types, pricing, availability, and blocked dates.
3. **Bookings:** guest records, booking lifecycle, date calculations, nightly snapshots, and overlap prevention.
4. **Payments:** financial accounts, payment methods, receipts, allocations, advances, deposits, and refunds.
5. **Expenses:** expense categories, expense records, suppliers, split payments, and supporting documents.
6. **Accounting engine:** booking-night recognition, receivables, advances, payables, transfers, reversals, and reconciliation.
7. **Core reports:** daily, weekly, monthly, and yearly revenue, cash-flow, expense, and balance reports with drill-down.
8. **Operational dashboard:** occupancy, accommodation performance, and property comparisons.
9. **Hardening:** audit review, permission tests, backups, security scanning, performance checks, and deployment automation.

The accounting engine and its tests should be completed before relying on dashboard totals. A polished dashboard built on incorrect date allocation will produce misleading business decisions.

## Project status

Residence Crystal is being designed as a cloud-based property-management application. The intended first release focuses on property and accommodation management, nightly bookings, payment and expense tracking, and dependable financial reporting. The architecture should leave room for additional properties, users, payment methods, and reporting requirements without weakening the accounting rules above.

---

## License

Add the project's chosen licence here before public distribution. Until a licence is added, the repository's usage and redistribution permissions should be treated as unspecified.
