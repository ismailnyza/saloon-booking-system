# Project Map: Salon Booking System

## Backend
- **Entrypoint**: `../backend/main.go`
- **Port**: `:8080`
- **Stack**: Go standard library HTTP server

### Environment Variables
- `JWT_SECRET`: Secret for JWT token signing (default: "dev-secret-change-me")
- `DB_DRIVER`: Database driver ("sqlite", "postgres", "mysql")
- `DB_DSN`: Database connection string
- `STORE_FILE`: File path for JSON persistence (fallback)

### Route Groups
1. **Public Routes** (no auth required):
   - `GET /public` - Health check
   - `GET /salons` - List salons with filters
   - `GET /salons/{id}` - Get salon details
   - `GET /salons/{id}/services` - Get salon services
   - `GET /salons/{id}/barbers` - Get salon barbers
   - `GET /salons/{id}/barbers/{barberId}/services` - Get barber services
   - `GET /salons/{id}/barbers/{barberId}/slots` - Get available slots

2. **Auth Routes**:
   - `POST /auth/register-phone` - Register with phone
   - `POST /auth/login-phone` - Login with phone

3. **Customer Routes** (requires auth):
   - `GET /me` - Get current user
   - `POST /account/create-profile` - Create user profile
   - `POST /appointments` - Create appointment
   - `GET /appointments/mine` - Get user appointments
   - `POST /appointments/{id}/cancel` - Cancel appointment
   - `POST /appointments/{id}/reschedule` - Reschedule appointment

4. **Owner Routes** (requires owner role):
   - `POST /owner/salons` - Create salon
   - `GET /owner/salons` - List owner's salons
   - `POST /owner/salons/{id}/barbers` - Assign barber to salon
   - `POST /owner/salons/{id}/services` - Create service
   - Various availability/rule management endpoints

### Persistence
- **SQL Mode**: When `DB_DRIVER` and `DB_DSN` are set, uses SQL database
- **File Mode**: Fallback to JSON file when no DB configured
- **SQLite Default**: `DB_DRIVER=sqlite`, `DB_DSN=data/saloon-booker.db`

### CORS
- Enabled for all origins (`*`)
- Supports `GET, POST, PUT, DELETE, OPTIONS` methods
- Allows `Content-Type, Authorization, Idempotency-Key` headers

## Frontend
- **Entrypoint**: `src/main.tsx`
- **Dev Server**: `pnpm dev` (port 5173)
- **Stack**: React + Vite + TypeScript

### Environment Variables
- `VITE_API_BASE_URL`: Backend API URL (default: `http://localhost:8080`)

### Data Layer
- **API Client**: `src/app/api/client.ts`
  - Base URL configuration
  - Token management (localStorage)
  - Error handling
  - All API endpoint wrappers

- **Mappers**: `src/app/api/mappers.ts`
  - Transform backend models to frontend models
  - Handle field mismatches (ratings, images, etc.)
  - Parse opening hours, format dates/times

- **Auth Context**: `src/app/api/context.tsx`
  - React context for authentication state
  - Token persistence
  - User state management

### Key Components
1. **CustomerHome** (`src/app/components/customer/CustomerHome.tsx`)
   - Fetches salons from `/salons`
   - Fetches user appointments from `/appointments/mine`
   - Uses mappers to transform data

2. **Routes**: `src/app/routes.ts`
   - React Router configuration
   - Customer, owner, and onboarding flows

### Token Storage Strategy
- JWT tokens stored in `localStorage` as `auth_token`
- Auto-attached to authenticated requests via API client
- Cleared on logout

## Known Contract Mismatches

### Salon Model
| Frontend Expects | Backend Provides | Resolution |
|-----------------|------------------|------------|
| `rating` | Not provided | Default: 4.5 |
| `reviewCount` | Not provided | Default: 100 |
| `image` | Not provided | Default Unsplash image |
| `services` inline | Separate `/services` endpoint | Fetch separately and map |
| `barbers` inline | Separate `/barbers` endpoint | Fetch separately and map |
| `openTime`/`closeTime` | `opening_hours` string | Parse string for times |

### Barber Model
| Frontend Expects | Backend Provides | Resolution |
|-----------------|------------------|------------|
| `image` | Not provided | Default Unsplash image |
| `rating` | Not provided | Default: 4.5 |
| `specialties` | Not provided | Default: ["Haircut", "Styling"] |
| `available` boolean | Not provided | Assume `true` or check slots |

### Booking Model
| Frontend Expects | Backend Provides | Resolution |
|-----------------|------------------|------------|
| `date`/`time` strings | `slot_start`/`slot_end` timestamps | Parse timestamps |
| `price` (whole units) | `price_cents` | Divide by 100 |
| `bookingFee` | Not provided | Set to 0 |

## Development Workflow
1. Start backend: `cd ../backend && DB_DRIVER=sqlite DB_DSN=data/saloon-booker.db JWT_SECRET=test-secret go run main.go`
2. Seed data: `cd ../backend && go run seed.go`
3. Start frontend: `cd frontend && pnpm dev`
4. Access: `http://localhost:5173`

## Troubleshooting Notes
- Backend CORS: Configured to allow all origins
- SQLite file: Created in `../backend/data/saloon-booker.db`
- Empty salon list: Check salon approval status (must be "approved")
- Auth errors: Verify JWT_SECRET matches between backend runs