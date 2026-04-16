# Backend + DB + Frontend Integration Plan

## Goal

Wire the existing Go backend in `../backend` to a real database, then replace the frontend mock-data flow in `frontend` with live API calls against that backend. Do this in a repeatable way and leave markdown memory files behind so the setup can be repeated without rediscovering the system.

This document is a plan only. No implementation is included here.

## Current State

### Backend

- Entrypoint: `../backend/main.go`
- Stack: Go standard library HTTP server
- Persistence model today:
  - File snapshot fallback via `STORE_FILE`
  - SQL snapshot persistence via `DB_DRIVER` and `DB_DSN`
  - Supported imported drivers already present:
    - `modernc.org/sqlite`
    - `github.com/lib/pq`
    - `github.com/go-sql-driver/mysql`
- Important behavior already present:
  - Phone registration and login
  - JWT auth
  - Customer booking endpoints
  - Owner salon/barber/service endpoints
  - Public salon discovery endpoints
- Known browser integration gap to address during implementation:
  - `main.go` currently serves routes directly through `http.ListenAndServe(addr, mux)`
  - No obvious CORS middleware is present

### Frontend

- Stack: React + Vite
- Scripts:
  - `pnpm dev`
  - `pnpm build`
- Current behavior:
  - UI is driven by `src/app/data/mockData.ts`
  - No real API client is wired yet
  - Customer screens and owner screens assume fake local data

## Constraints

- The backend is one directory above the frontend: `../backend`
- The frontend and backend need a consistent local-dev base URL
- The frontend must tolerate empty DB state
- The first integration pass should prefer the backend's existing endpoints instead of redesigning contracts
- The backend today persists one serialized application snapshot into SQL rather than normalized relational tables

## Recommended First DB Choice

Use SQLite first.

Reason:

- The backend already imports the SQLite driver
- It avoids external service setup
- It is enough to validate end-to-end wiring quickly
- The backend already uses a generic `DB_DRIVER` + `DB_DSN` startup path

Recommended local values:

- `DB_DRIVER=sqlite`
- `DB_DSN=data/saloon-booker.db`

Keep `STORE_FILE` disabled or ignored when SQL mode is active.

## Implementation Order

### Phase 1: Stabilize backend startup and DB bootstrap

1. Confirm the backend can run in SQL mode using SQLite.
2. Add explicit startup documentation for:
   - `JWT_SECRET`
   - `DB_DRIVER`
   - `DB_DSN`
   - optional `STORE_FILE`
3. Decide and document the default local DB file location inside `../backend/data/`.
4. Verify `Store.LoadFromDisk()` correctly initializes the `app_state` table in SQLite.
5. Add a simple startup log line that makes the active persistence mode obvious:
   - file snapshot
   - sqlite snapshot
   - postgres snapshot
   - mysql snapshot
6. Add backend CORS handling for local frontend origins.
7. Add support for `OPTIONS` preflight if needed for authenticated browser requests.
8. Validate that browser requests can reach:
   - `GET /public`
   - `GET /salons`
   - `POST /auth/register-phone`
   - `POST /auth/login-phone`

### Phase 2: Seed a usable local dataset

1. Define the minimum usable local dataset:
   - one owner user
   - one approved salon
   - one or more barbers
   - one or more services
   - weekly availability rules or explicit availability windows
2. Choose one of these approaches:
   - API-driven seed script
   - Go bootstrap seed on empty DB
3. Prefer an API-driven seed flow so the same contracts are exercised that the frontend will use.
4. Make sure the seeded salon is approved, otherwise it will not show up in public salon discovery.
5. Verify public discovery returns at least one salon with:
   - salon details
   - services
   - barbers
   - available slots for a test date

### Phase 3: Define the frontend integration surface

Replace mock-data usage gradually rather than all at once.

Priority order:

1. Customer home
2. Salon detail
3. Booking flow
4. My bookings
5. Authentication and profile bootstrap
6. Owner onboarding
7. Owner dashboard/calendar/barbers

### Phase 4: Build a frontend API layer

1. Add a single API base URL config using a Vite env var:
   - `VITE_API_BASE_URL`
2. Add a small API client layer in the frontend for:
   - JSON requests
   - auth token attachment
   - error normalization
3. Add request helpers for:
   - public endpoints
   - authenticated endpoints
4. Store JWT token in a single place first:
   - likely `localStorage` for the first pass
5. Add a minimal auth/session utility:
   - save token
   - load token
   - clear token
   - decode or fetch current user via `/me`

### Phase 5: Replace frontend mock data for customer flows

#### Customer home

Map `CustomerHome` from `mockSalons` to:

- `GET /salons`

Frontend transformation needed because backend and frontend models differ:

- backend salon data has no ratings/review images
- frontend currently expects:
  - `rating`
  - `reviewCount`
  - `image`
  - `distance`
  - `openTime`
  - `closeTime`

Plan:

1. Introduce API view-model mappers.
2. Use safe placeholders for fields the backend does not provide yet.
3. Derive `distance` only when query params `lat` and `lng` are provided.
4. Parse display hours from `opening_hours` where possible; otherwise display raw text.

#### Salon detail

Map `SalonDetail` to:

- `GET /salons/{salonID}`
- `GET /salons/{salonID}/services`
- `GET /salons/{salonID}/barbers`

For each barber, fetch services if needed via:

- `GET /salons/{salonID}/barbers/{barberUserID}/services`

#### Booking flow

Map booking creation to:

- `POST /appointments`

Use slot discovery via:

- `GET /salons/{salonID}/barbers/{barberUserID}/slots?date=YYYY-MM-DD&service_id=...`

Data contract alignment required:

- backend uses cents for price
- frontend uses whole currency numbers
- backend uses UTC timestamps for slots
- frontend currently assumes local date/time strings

Implementation subtasks:

1. Add date/time formatting helpers.
2. Convert `price_cents` to display currency.
3. Convert selected slot into the backend request shape.
4. Save the resulting appointment response for the confirmation page.

#### My bookings

Map `MyBookings` to:

- `GET /appointments/mine`

Transform backend statuses:

- `confirmed` -> `upcoming`
- `completed` -> `completed`
- `cancelled_by_customer` and `cancelled_by_salon` -> `cancelled`

### Phase 6: Wire auth and onboarding

#### Customer auth

The backend has:

- `POST /auth/register-phone`
- `POST /auth/login-phone`
- `POST /account/create-profile`
- `GET /me`

First-pass frontend auth flow:

1. Phone input submits to `register-phone` or `login-phone`
2. OTP screen is currently UI-only
3. Since the backend appears phone-based without actual OTP transport, use the OTP screen as a UX step only unless backend OTP support is later added
4. After login, store the JWT
5. If profile is incomplete, submit name/email/city through `create-profile`
6. Load `/me` on app bootstrap

#### Owner onboarding

Map owner setup to existing endpoints:

- `POST /owner/salons`
- `POST /owner/salons/{salonID}/barbers`
- `POST /owner/salons/{salonID}/services`
- availability endpoints

Important caveat:

- Newly created salons default to `pending`
- Public discovery only shows `approved`

Plan options:

1. Use an admin approval step during local testing
2. Auto-approve in local seed data
3. Add a documented local-dev shortcut only if needed

### Phase 7: Owner screens

#### Owner dashboard

Map to:

- `GET /owner/salons`
- `GET /owner/appointments`

Aggregate on the client for first pass:

- total bookings
- today bookings
- active barbers count

#### Owner calendar

Use:

- `GET /owner/appointments`

Filter/group by selected date in the frontend until dedicated calendar endpoints exist.

#### Owner barbers

Use:

- `GET /owner/salons`
- `GET /salons/{salonID}/barbers`
- availability endpoints per barber

This screen may need a temporary reduced scope if the current UI expects fields not present in backend responses.

## Data Mapping Gaps To Solve

These are the main mismatches between the current frontend view models and backend payloads.

### Salon model gaps

Frontend expects:

- rating
- reviewCount
- image
- services inline
- barbers inline
- openTime
- closeTime

Backend provides:

- basic salon metadata
- separate services endpoint
- separate barbers endpoint
- raw `opening_hours`

Resolution:

- create dedicated frontend API models
- avoid using backend payloads directly inside UI components

### Barber model gaps

Frontend expects:

- image
- rating
- specialties
- available

Backend currently provides:

- `user_id`
- profile data when available

Resolution:

- use placeholders for image/rating/specialties in v1
- compute practical availability from slot lookup rather than assuming a boolean

### Booking model gaps

Frontend expects simplified fields:

- `date`
- `time`
- `price`
- `bookingFee`

Backend provides:

- `slot_start`
- `slot_end`
- `price_cents`
- no separate booking fee concept in the payload shown so far

Resolution:

- derive date/time from timestamps
- derive price from cents
- either remove booking fee from UI or treat it as UI-only until a real payment flow exists

## Deliverables For The Actual Implementation Pass

### Backend

- CORS middleware
- documented SQLite startup config
- optional seed flow
- local `.env` example or README update

### Frontend

- API client layer
- auth/session storage
- view-model mappers
- customer flow wired to live data
- owner flow wired where backend support is already sufficient
- graceful loading, empty, and error states

### Documentation

- setup guide
- endpoint mapping reference
- seed instructions
- troubleshooting notes
- agent memory markdown files

## Markdown Memory Files To Keep After Implementation

Create these files during the actual implementation pass.

### `docs/agent-memory/project-map.md`

Purpose:

- stable map of where backend startup, persistence, auth, routes, frontend API client, and view-model mappers live

Contents:

- backend entrypoint path
- env var list
- route groups
- frontend data layer paths
- token storage strategy
- known contract mismatches

### `docs/agent-memory/db-setup.md`

Purpose:

- exact local DB bootstrap instructions

Contents:

- chosen DB engine
- env vars
- file paths
- startup command
- seed command or seed steps
- how to inspect the DB

### `docs/agent-memory/backend-frontend-contracts.md`

Purpose:

- source of truth for screen-to-endpoint mapping

Contents:

- each frontend screen
- exact backend endpoints it consumes
- request payload shape
- response fields actually used by the UI
- transformation rules

### `docs/agent-memory/runbook.md`

Purpose:

- repeatable order of operations for future work

Contents:

1. start backend
2. verify DB mode
3. seed data
4. start frontend
5. verify auth
6. verify salon discovery
7. verify booking
8. verify owner flows

### `docs/agent-memory/troubleshooting.md`

Purpose:

- save time when the integration breaks later

Contents:

- CORS errors
- missing JWT
- empty salon list
- pending salon not visible
- no slots returned
- malformed date/time issues
- SQLite file path issues

## Step-By-Step Execution Plan For The Future Implementation Pass

1. Add backend CORS middleware and preflight handling.
2. Run backend against SQLite and verify `app_state` table creation.
3. Add or document a repeatable local seed flow.
4. Add frontend env config for backend base URL.
5. Build a minimal frontend API client and auth token utility.
6. Replace `mockSalons` usage in customer home with `GET /salons`.
7. Replace salon detail with live salon, service, and barber reads.
8. Replace booking flow with live slot lookup and appointment creation.
9. Replace my bookings with `GET /appointments/mine`.
10. Wire customer auth and profile bootstrap.
11. Wire owner onboarding to salon/barber/service endpoints.
12. Wire owner dashboard and calendar to owner appointment endpoints.
13. Add the agent-memory markdown files listed above.
14. Test the full local flow from empty DB to successful booking.

## Success Criteria

- Backend starts in SQLite mode without manual DB server setup
- Browser can call backend from the Vite dev server
- Frontend no longer depends on `src/app/data/mockData.ts` for customer flows
- A seeded approved salon is visible in customer discovery
- A customer can register, log in, create a profile, view salons, view slots, and create an appointment
- The resulting setup is documented in markdown so it can be repeated quickly

## Out Of Scope For The First Pass

- Full relational schema redesign
- Payments
- Real OTP delivery
- Production deployment
- Rich admin tooling
- Ratings/reviews/media systems
- Full owner analytics beyond what existing endpoints support
