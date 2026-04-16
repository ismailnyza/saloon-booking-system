# Backend-Frontend Contracts

## Screen-to-Endpoint Mapping

### Customer Home (`CustomerHome.tsx`)
**Purpose**: Display nearby salons and upcoming appointments

**Endpoints**:
1. `GET /salons` - List all approved salons
   - **Request**: Optional query params: `city`, `area`, `lat`, `lng`
   - **Response**: `{ "salons": [{ "id": 1, "name": "...", "city": "...", "area": "...", "approval_status": "...", "distance_km": 0 }] }`
   - **Frontend use**: Display salon cards

2. `GET /salons/{id}` - Get salon details (for each salon)
   - **Response**: Full `Salon` object
   - **Frontend use**: Salon name, address, opening hours

3. `GET /salons/{id}/services` - Get salon services (for each salon)
   - **Response**: `{ "services": [{ "id": 1, "name": "...", "price_cents": 1500, "slot_units": 2 }] }`
   - **Frontend use**: Price range display

4. `GET /salons/{id}/barbers` - Get salon barbers (for each salon)
   - **Response**: `{ "salon_id": 1, "barbers": [{ "user_id": 5, "profile": { "name": "..." } }] }`
   - **Frontend use**: Barber count/availability

5. `GET /appointments/mine` - Get user appointments (if logged in)
   - **Requires**: Authentication header
   - **Response**: `{ "appointments": [...] }`
   - **Frontend use**: Show upcoming booking card

**Transformation Rules**:
- `distance_km` → `distance` (direct mapping)
- `price_cents` → Divide by 100 for display
- `opening_hours` string → Parse for `openTime`/`closeTime`
- Missing fields (rating, image, reviewCount) → Use defaults

### Salon Detail (`SalonDetail.tsx`)
**Purpose**: Show salon details, services, and barbers

**Endpoints**:
1. `GET /salons/{id}` - Salon details
   - **Response**: Full `Salon` object
   - **Frontend use**: Name, address, description, opening hours

2. `GET /salons/{id}/services` - Salon services
   - **Response**: `{ "services": [...] }`
   - **Frontend use**: Service list with prices/durations

3. `GET /salons/{id}/barbers` - Salon barbers
   - **Response**: `{ "barbers": [...] }`
   - **Frontend use**: Barber list with names

4. `GET /salons/{id}/barbers/{barberId}/services` - Barber services (per barber)
   - **Response**: `{ "services": [{ "id": 1, "name": "..." }] }`
   - **Frontend use**: Barber specialties

**Transformation Rules**:
- `price_cents` → Divide by 100
- `slot_units` → Multiply by 15 for minutes
- Barber `profile.name` → Barber name
- Missing barber image/rating → Use defaults

### Booking Flow (`BookingFlow.tsx`)
**Purpose**: Select service, barber, time slot, and create appointment

**Endpoints**:
1. `GET /salons/{id}/barbers/{barberId}/slots` - Available time slots
   - **Request**: Query params: `date=YYYY-MM-DD`, `service_id=...`
   - **Response**: `{ "available_slots": ["2026-04-09T12:00:00Z", ...] }`
   - **Frontend use**: Show available time slots

2. `POST /appointments` - Create appointment
   - **Requires**: Authentication, Idempotency-Key header
   - **Request**: `{ "salon_id": 1, "barber_user_id": 5, "service_id": 1, "slot_start": "2026-04-09T12:00:00Z" }`
   - **Response**: `{ "message": "appointment created", "appointment": { ... } }`
   - **Frontend use**: Confirm booking and redirect to confirmation

**Transformation Rules**:
- Frontend date/time → UTC ISO string for `slot_start`
- Service price display → `price_cents / 100`
- Time slot display → Parse UTC to local time

### My Bookings (`MyBookings.tsx`)
**Purpose**: Show user's past and upcoming appointments

**Endpoints**:
1. `GET /appointments/mine` - User appointments
   - **Requires**: Authentication
   - **Response**: `{ "appointments": [...] }`
   - **Frontend use**: List all appointments

**Transformation Rules**:
- Backend status → Frontend status:
  - `confirmed` → `upcoming`
  - `completed` → `completed`
  - `cancelled_by_customer` or `cancelled_by_salon` → `cancelled`
- `slot_start` → Split into `date` and `time`
- `price_cents` → Divide by 100
- `bookingFee` → Always 0 (not supported by backend)

### Authentication & Onboarding
**Purpose**: User registration, login, and profile setup

**Endpoints**:
1. `POST /auth/register-phone` - Register phone
   - **Request**: `{ "phone": "+923001234567" }`
   - **Response**: `{ "message": "phone registered", "user": { ... } }`

2. `POST /auth/login-phone` - Login with phone
   - **Request**: `{ "phone": "+923001234567" }`
   - **Response**: `{ "message": "login successful", "token": "...", "user": { ... } }`

3. `POST /account/create-profile` - Create profile
   - **Requires**: Authentication
   - **Request**: `{ "name": "...", "email": "...", "city": "..." }`
   - **Response**: `{ "message": "profile created", "user": { ... } }`

4. `GET /me` - Get current user
   - **Requires**: Authentication
   - **Response**: Full `User` object with profile

**Transformation Rules**:
- Backend user role → Frontend user type
- Profile fields → Direct mapping

### Owner Onboarding & Dashboard
**Purpose**: Salon owners create and manage their business

**Endpoints**:
1. `POST /owner/salons` - Create salon
   - **Requires**: Authentication (owner role)
   - **Request**: Salon details object
   - **Response**: `{ "message": "salon created", "salon": { ... } }`

2. `GET /owner/salons` - List owner's salons
   - **Response**: `{ "salons": [...] }`

3. `GET /owner/appointments` - Owner's appointments
   - **Response**: `{ "appointments": [...] }`

## Request/Response Examples

### Salon Discovery Request:
```http
GET /salons?city=Lahore&area=Gulberg
```

### Salon Discovery Response:
```json
{
  "salons": [
    {
      "id": 1,
      "name": "Elite Cuts",
      "city": "Lahore",
      "area": "Gulberg",
      "approval_status": "approved",
      "distance_km": 1.24
    }
  ]
}
```

### Create Appointment Request:
```http
POST /appointments
Authorization: Bearer <token>
Idempotency-Key: appt-12345
Content-Type: application/json

{
  "salon_id": 1,
  "barber_user_id": 5,
  "service_id": 1,
  "slot_start": "2026-04-09T12:00:00Z"
}
```

### Create Appointment Response:
```json
{
  "message": "appointment created",
  "appointment": {
    "id": 1,
    "salon_id": 1,
    "service_id": 1,
    "price_cents": 1500,
    "slot_start": "2026-04-09T12:00:00Z",
    "slot_end": "2026-04-09T12:30:00Z",
    "status": "confirmed"
  }
}
```

## Field Mapping Reference

### Salon Fields:
| Backend Field | Frontend Field | Transformation |
|--------------|---------------|----------------|
| `id` | `id` | `toString()` |
| `name` | `name` | Direct |
| `address`, `city` | `address` | Concatenate |
| `opening_hours` | `openTime`, `closeTime` | Parse string |
| `distance_km` | `distance` | Direct |
| N/A | `rating` | Default: 4.5 |
| N/A | `reviewCount` | Default: 100 |
| N/A | `image` | Default image URL |

### Service Fields:
| Backend Field | Frontend Field | Transformation |
|--------------|---------------|----------------|
| `id` | `id` | `toString()` |
| `name` | `name` | Direct |
| `price_cents` | `price` | `/ 100` |
| `slot_units` | `duration` | `* 15` (minutes) |

### Appointment Fields:
| Backend Field | Frontend Field | Transformation |
|--------------|---------------|----------------|
| `id` | `id` | `toString()` |
| `salon_id` | `salonId` | `toString()` |
| `salon_name` | `salonName` | Direct |
| `service_id` | `serviceId` | `toString()` |
| `service_name` | `serviceName` | Direct |
| `price_cents` | `price` | `/ 100` |
| `slot_start` | `date`, `time` | Parse ISO string |
| `status` | `status` | Map: confirmed→upcoming, etc. |
| N/A | `bookingFee` | 0 |

## Error Handling

### Common Error Responses:
```json
{
  "error": "message"
}
```

### Status Codes:
- `400` - Bad request (validation errors)
- `401` - Missing or invalid token
- `403` - Role/permission denied
- `404` - Resource not found
- `409` - Conflict (duplicate phone, etc.)

### Frontend Error Handling:
- API client throws `Error` with message
- Components show error state with retry option
- Auth errors trigger logout and redirect to login