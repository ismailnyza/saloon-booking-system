# Telemetry + Observability Plan

## Goal

Set up telemetry and observability across the salon booking system so that, once the product is used from mobile clients, we can:

- monitor backend health and latency
- trace user flows across app and API
- detect failures quickly
- measure product usage and funnel drop-off
- build dashboards for operations and product decisions
- alert on real user-impacting issues

This is a planning document only.

## Scope

Observability needs to cover three layers:

1. Mobile client telemetry
2. Backend API telemetry
3. Data and business-event telemetry

The current codebase has:

- a Go backend in `../backend`
- a React/Vite frontend in `frontend`
- no visible structured observability stack yet

## Current Backend Logging Assessment

Structured backend logging is not implemented yet.

What is currently present in `../backend/main.go`:

- a startup log for SQL persistence failure
- a startup log for store load failure
- a startup log for server start
- a fatal log for server shutdown failure

What is currently missing:

- request logs
- JSON log format
- stable event names
- request IDs
- trace IDs in logs
- user/context fields
- structured error codes
- business event logs
- log levels beyond basic standard-library logging

Conclusion:

- backend logging needs a dedicated implementation plan and should be treated as part of the observability foundation, not as a later cleanup

## Principles

- Separate product analytics from technical observability
- Use structured events everywhere
- Correlate logs, metrics, and traces with shared IDs
- Avoid collecting sensitive personal data unless strictly needed
- Keep the first version simple enough to operate
- Design for future mobile apps, not just the current web frontend

## What We Need To Observe

### Technical health

- request rate
- error rate
- latency percentiles
- process health
- DB health
- auth failures
- availability of critical endpoints

### Product behavior

- app opens
- onboarding completion
- phone registration/login attempts
- salon discovery usage
- salon detail views
- slot search usage
- booking started
- booking completed
- booking cancelled
- owner onboarding completion
- owner actions on services/barbers/availability

### Business outcomes

- bookings per day
- bookings by salon
- bookings by city/area
- cancellation rate
- reschedule rate
- slot utilization
- repeat customer rate
- owner activation rate

## Recommended Architecture

## Layer 1: Client Analytics

Use a product analytics SDK in the mobile app and optionally in the web frontend.

Recommended event categories:

- `app_opened`
- `screen_viewed`
- `register_phone_submitted`
- `login_phone_submitted`
- `profile_created`
- `salons_list_viewed`
- `salon_viewed`
- `service_selected`
- `barber_selected`
- `slots_requested`
- `booking_started`
- `booking_submitted`
- `booking_succeeded`
- `booking_failed`
- `my_bookings_viewed`
- `owner_salon_created`
- `owner_service_created`
- `owner_barber_assigned`

Each event should include safe context fields such as:

- `platform`
- `app_version`
- `environment`
- `screen_name`
- `session_id`
- `user_id` if authenticated
- `salon_id` when relevant
- `service_id` when relevant
- `barber_user_id` when relevant

Do not include raw phone numbers in analytics events.

## Layer 2: Backend Observability

Instrument the Go backend with:

- structured logs
- metrics
- distributed tracing

Recommended baseline stack:

- OpenTelemetry for instrumentation
- Prometheus for metrics scraping
- Grafana for dashboards
- Loki for logs
- Tempo for traces

This stack is pragmatic because:

- it is standard
- it works well with Go
- Grafana unifies dashboards, logs, metrics, and traces
- it scales from local dev to hosted infrastructure

## Layer 3: Business Event Pipeline

Keep a separate stream for business analytics events.

Two acceptable first-pass options:

1. Emit business events from backend logs in structured JSON and derive dashboards from them
2. Persist explicit analytics events into a dedicated table or queue

Recommended first pass:

- emit structured business events from the backend
- keep them distinct from debug logs with an `event_type` field

Later, if needed:

- ship events to ClickHouse, BigQuery, PostHog, or another analytics warehouse

## Data Model For Observability

### Shared correlation fields

Every backend request and meaningful client event should be connected through:

- `trace_id`
- `span_id`
- `request_id`
- `session_id`
- `user_id` where available
- `environment`
- `service_name`
- `service_version`

### Backend request log schema

Each API request log should include:

- timestamp
- level
- route
- method
- status_code
- duration_ms
- request_id
- trace_id
- user_id if authenticated
- remote_ip if allowed by policy
- user_agent
- error_code if applicable

### Business event schema

Each business event should include:

- event_name
- occurred_at
- actor_type
- actor_id
- salon_id if relevant
- appointment_id if relevant
- service_id if relevant
- barber_user_id if relevant
- result
- metadata map

## Metrics Plan

### Core backend metrics

- requests total by route and method
- requests failed total by route and status family
- request latency histogram by route
- active requests
- DB query duration
- DB connection count if applicable
- JWT auth failures
- booking attempts
- booking conflicts
- booking success count
- cancellation count
- reschedule count

### Infra/process metrics

- CPU
- memory
- goroutines
- restart count
- disk usage
- SQLite file size if SQLite remains in use

### Mobile/client metrics

- app launch time
- screen render time
- API request duration
- network failure rate
- app crash count
- app version adoption

## Tracing Plan

Instrument the following backend flows first:

1. auth register/login
2. `/me`
3. salon discovery
4. salon detail reads
5. slot lookup
6. appointment creation
7. cancellation and reschedule
8. owner salon/service/barber mutations

Each trace should show:

- request received
- auth check
- store operation
- DB persistence
- response returned

If the mobile app is instrumented too, carry a trace context header so client actions can be linked to backend traces.

## Logging Plan

### Move from plain logs to structured logs

Current backend logging appears minimal and unstructured.

Plan:

1. Standardize on JSON logs
2. Add middleware for request logging
3. Log startup configuration safely
4. Log persistence mode
5. Log errors with stable error codes
6. Log business events separately from operational logs

## Backend Logging Structure Plan

### Goal

Make every backend log line machine-parseable, filterable, and correlatable across requests, traces, and dashboards.

### Recommended logging approach

Use structured JSON logging in the backend.

Recommended path:

- use Go `log/slog` if the codebase should stay lightweight and standard-library-first

Alternative:

- use `zerolog` if very high throughput and compact JSON output become priorities

For this backend, `log/slog` is the cleaner first choice because:

- it is built into modern Go
- it reduces dependency overhead
- it is good enough for API services of this size
- it integrates well with future middleware-based logging

### Required log categories

Backend logs should be split conceptually into:

1. lifecycle logs
2. request logs
3. domain/business event logs
4. dependency and persistence logs
5. error logs

### 1. Lifecycle logs

Emit on:

- service start
- config loaded
- persistence mode selected
- server listening
- graceful shutdown start
- graceful shutdown complete

Fields:

- `event`
- `service`
- `environment`
- `version`
- `port`
- `db_driver`
- `persistence_mode`

### 2. Request logs

Emit one log at request start only if needed, and one at request completion always.

The completion log is the important one.

Fields:

- `event=request_completed`
- `request_id`
- `trace_id`
- `method`
- `route`
- `path`
- `status_code`
- `duration_ms`
- `client_ip` if policy allows
- `user_agent`
- `user_id` if authenticated
- `role` if authenticated
- `error_code` if request failed

### 3. Domain/business event logs

Emit explicit structured events for important actions.

Examples:

- `user_registered`
- `user_logged_in`
- `profile_created`
- `salon_created`
- `salon_approved`
- `barber_assigned`
- `service_created`
- `availability_updated`
- `appointment_created`
- `appointment_cancelled_by_customer`
- `appointment_cancelled_by_salon`
- `appointment_rescheduled`
- `appointment_completed`

Fields:

- `event`
- `request_id`
- `trace_id`
- `actor_user_id`
- `actor_role`
- `target_user_id` if relevant
- `salon_id`
- `appointment_id`
- `service_id`
- `barber_user_id`
- `result`
- `reason` when applicable

### 4. Dependency and persistence logs

Emit structured logs for:

- DB connection success/failure
- persistence fallback activation
- store load success/failure
- persistence write failure
- migration or schema initialization events

Fields:

- `event`
- `db_driver`
- `dsn_redacted`
- `mode`
- `error`
- `error_code`

Never log raw credentials from DSNs.

### 5. Error logs

Every backend error returned to a client should map to a structured error log when it matters operationally.

Fields:

- `event=error`
- `request_id`
- `trace_id`
- `route`
- `status_code`
- `error_code`
- `error_message`
- `kind`

Recommended `kind` values:

- `validation_error`
- `auth_error`
- `permission_error`
- `not_found`
- `conflict`
- `persistence_error`
- `internal_error`

### Logging middleware to add

The backend should get a middleware stack for:

1. request ID generation
2. trace context extraction
3. request logging
4. panic recovery
5. auth context enrichment

This is separate from business handler logic.

### Request ID plan

Every request should receive a generated `request_id` if the caller does not supply one.

Behavior:

- accept `X-Request-Id` if present
- otherwise generate one
- attach it to request context
- include it in response headers
- include it in every related log line

### Trace correlation plan

When OpenTelemetry is added:

- read active trace/span IDs from request context
- include `trace_id` and `span_id` in request and error logs

This lets Grafana link logs to traces later.

### Log schema conventions

Use consistent field names across all events.

Recommended top-level fields:

- `time`
- `level`
- `event`
- `service`
- `environment`
- `version`
- `request_id`
- `trace_id`
- `user_id`
- `route`
- `status_code`
- `duration_ms`
- `message`

Avoid changing field names casually after dashboards are built.

### Sensitive data rules for backend logs

Never log:

- raw JWTs
- JWT secret
- raw phone numbers by default
- full auth headers
- full request bodies for auth/profile/booking mutations
- raw DSNs with credentials

If a phone reference is needed:

- prefer redaction or hashing

### Retention and routing

Suggested routing:

- structured JSON logs -> Loki
- metrics -> Prometheus
- traces -> Tempo

Retention approach:

- short retention for debug/info logs
- longer retention for error logs and key business events

### Implementation phases for backend logging

#### Phase A: Foundation

1. replace direct `log.Printf` usage with a structured logger
2. create shared logger initialization during app startup
3. add service metadata fields
4. add persistence-mode startup logs

#### Phase B: Request middleware

1. add request ID middleware
2. add panic recovery middleware
3. add request completion log middleware
4. standardize route labeling

#### Phase C: Error normalization

1. define stable backend error codes
2. make handlers emit consistent structured error responses
3. log operational errors with matching `error_code`

#### Phase D: Business event logging

1. emit structured business logs for auth flows
2. emit structured business logs for salon setup
3. emit structured business logs for booking lifecycle

#### Phase E: Trace/log correlation

1. add OpenTelemetry middleware
2. attach trace IDs to logs
3. confirm dashboards can pivot from logs to traces

### Dashboards specifically for backend logs

Build at least these log-based views:

1. request errors by route
2. auth failures over time
3. booking failures over time
4. persistence errors
5. top warning/error events

### Success criteria for backend logging

- every request has a request completion log
- logs are JSON and parse cleanly
- logs include `request_id`
- logs can be filtered by route, status, and user context
- key business events are visible without reading raw handler code
- logs can be correlated with traces and metrics

### Log levels

- `DEBUG` for local development only
- `INFO` for normal lifecycle and business milestones
- `WARN` for degraded but recoverable behavior
- `ERROR` for failed requests and broken dependencies

Never log:

- JWT secrets
- raw auth tokens
- raw phone numbers unless strictly required and policy-approved
- full request bodies containing PII

## Dashboards To Build

## Dashboard 1: API Health

Audience:

- engineering
- operations

Panels:

- requests per minute
- p50/p95/p99 latency
- 4xx rate
- 5xx rate
- top failing endpoints
- auth failure count
- instance uptime
- process memory

## Dashboard 2: Booking Funnel

Audience:

- product
- operations

Panels:

- salon list views
- salon detail views
- slot searches
- booking starts
- booking successes
- booking failures
- conversion rate by step

## Dashboard 3: Business Ops

Audience:

- business
- salon operations

Panels:

- daily bookings
- bookings by salon
- cancellations by salon
- completed appointments
- owner-created salons
- active owners
- active customers

## Dashboard 4: Mobile Client Quality

Audience:

- mobile engineers
- product

Panels:

- crashes by app version
- slow screens
- failed API calls by endpoint
- network error rate
- session count by platform

## Alerts To Configure

Start with actionable alerts only.

### Technical alerts

- backend unavailable
- p95 latency above threshold
- 5xx error rate above threshold
- booking creation failures above threshold
- DB unavailable
- trace/log ingestion pipeline broken

### Product alerts

- booking success rate drops sharply
- no salon discovery traffic during expected active periods
- spike in auth failures

Each alert should route to:

- Slack or equivalent team channel
- on-call path for severe incidents

## Environment Strategy

Use at least three environments:

- local
- staging
- production

Observability behavior by environment:

### Local

- full debug logging allowed
- low retention
- dashboards optional
- easiest place to validate instrumentation

### Staging

- production-like dashboards
- realistic traces and metrics
- alert dry-run or reduced severity

### Production

- full metrics/traces/log shipping
- controlled sampling
- PII-safe policies enforced
- real alerts enabled

## Sampling Strategy

Do not keep 100% of everything forever.

Recommended starting point:

- metrics: collect all
- errors: keep all
- successful traces: sample
- failed traces: keep all
- business events: keep all important funnel events

Refine sampling once traffic volume becomes real.

## Privacy And Compliance Plan

Because the app handles bookings and phone-based identity, telemetry needs guardrails.

Rules:

- do not send raw phone numbers to analytics dashboards
- hash or redact identifiers when full values are not needed
- keep PII out of logs by default
- document which fields are sensitive
- define retention limits
- define who can access business dashboards vs raw logs

## Rollout Plan

### Phase 1: Instrument the backend foundation

1. Add request ID middleware
2. Add structured request logging
3. Add Prometheus metrics endpoint
4. Add OpenTelemetry tracing hooks
5. Add health/readiness metrics
6. Add business event logging for bookings and auth

### Phase 2: Stand up the observability stack

1. Deploy Prometheus
2. Deploy Grafana
3. Deploy Loki
4. Deploy Tempo
5. Wire backend exporters
6. Build the first API health dashboard

### Phase 3: Instrument the mobile/web clients

1. Define event taxonomy
2. Add screen and funnel events
3. Add client-side API timing
4. Add crash/error tracking
5. Add app version and platform dimensions

### Phase 4: Build product dashboards

1. Booking funnel dashboard
2. Salon operations dashboard
3. Mobile quality dashboard
4. Owner activation dashboard

### Phase 5: Alerts and runbooks

1. Configure API health alerts
2. Configure booking failure alerts
3. Create incident response runbook
4. Create dashboard ownership list

## Suggested Tools

### Backend observability

- OpenTelemetry SDK for Go
- Prometheus
- Grafana
- Loki
- Tempo

### Client/mobile observability

Choose one path and standardize it.

Option A:

- Firebase Crashlytics
- Firebase Analytics

Option B:

- Sentry for crash/error/performance
- PostHog for product analytics

Pragmatic recommendation:

- Sentry for client crash and performance monitoring
- PostHog for product analytics
- Grafana stack for backend operational observability

This split keeps responsibilities clear:

- Grafana stack for engineers and infra
- PostHog for product funnel analysis
- Sentry for app quality and crash debugging

## What To Instrument First

If time is limited, do these first:

1. backend request logging
2. backend latency/error metrics
3. booking success/failure business events
4. mobile crash tracking
5. client booking funnel events
6. API health dashboard

## Risks

- mixing product analytics and operational logs into one noisy system
- logging sensitive data accidentally
- high-cardinality labels in Prometheus metrics
- trace volume becoming too expensive
- dashboards with no ownership
- alerts that are too noisy to trust

## Decisions To Lock Before Implementation

1. Which mobile analytics vendor will be used
2. Which crash reporting vendor will be used
3. Whether business analytics lives in PostHog or in the Grafana stack initially
4. Which fields count as sensitive
5. What the first SLOs are for:
   - availability
   - booking latency
   - booking success rate

## Success Criteria

- Every backend request has structured logs, metrics, and a request ID
- Critical backend flows are traceable end to end
- Mobile clients emit funnel and quality telemetry
- We can answer:
  - is the API healthy
  - are bookings failing
  - where users drop out
  - which app version is broken
  - which salons are active
- There are dashboards for engineering, product, and operations
- Alerts trigger on real incidents rather than noise
