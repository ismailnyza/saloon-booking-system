# Runbook: Salon Booking System

## Repeatable Order of Operations

### 1. Start Backend
```bash
cd ../backend

# Option A: With environment variables
DB_DRIVER=sqlite DB_DSN=data/saloon-booker.db JWT_SECRET=test-secret go run main.go

# Option B: Using .env file (copy .env.example first)
source .env && go run main.go
```

**Expected output**:
```
2026/04/13 22:00:35 server running on :8080
```

**Verification**:
```bash
curl http://localhost:8080/public
# Should return: {"message": "this route is public"}
```

### 2. Verify DB Mode
Check backend logs for persistence mode:
- **SQL mode**: `store load failed: sql: no rows in result set` (first run) or `loaded snapshot from sql store`
- **File mode**: `loaded snapshot from file store`

**If using SQLite, verify database file**:
```bash
ls -la ../backend/data/saloon-booker.db
# Should show SQLite database file
```

### 3. Seed Data
```bash
cd ../backend
go run seed.go
```

**Expected output**:
```
Seeding salon booking system...
This script will create:
  1. Owner user
  2. Approved salon
  3. Barber user
  4. Services
  5. Weekly availability rules

1. Creating owner user...
2. Creating owner profile...
3. Creating salon...
4. Creating barber user...
5. Creating barber profile...
6. Assigning barber to salon...
7. Creating services...
  Created service: Haircut (ID: 1)
  Created service: Haircut + Beard Trim (ID: 2)
  Created service: Shave (ID: 3)
  Created service: Hair Coloring (ID: 4)
8. Assigning services to barber...
9. Creating weekly availability rules...
10. Verifying salon is approved...

✅ Seed completed successfully!

Credentials:
  Owner: phone=+923001234567, token=<jwt-token>
  Barber: phone=+923002223344, token=<jwt-token>
  Salon ID: 1
```

**Verification**:
```bash
curl http://localhost:8080/salons
# Should return at least one approved salon
```

### 4. Start Frontend
```bash
cd frontend
pnpm dev
```

**Expected output**:
```
  VITE v6.3.5  ready in 1234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### 5. Verify Auth
1. Open browser to `http://localhost:5173`
2. You should see the welcome screen
3. Navigate through onboarding or use direct URLs

**Test customer registration**:
1. Go to phone input screen
2. Enter `+923003334455`
3. Complete OTP (mock)
4. Enter name/profile
5. Should be logged in and see salon list

### 6. Verify Salon Discovery
1. On customer home page, should see "Elite Cuts" salon
2. Salon should have:
   - Name: "Elite Cuts"
   - Address: "123 Main St, Downtown, Lahore"
   - Price range: "$15 - $60"
   - "Open Now" badge

**If no salons appear**:
1. Check backend logs for errors
2. Verify salon approval status:
```bash
curl http://localhost:8080/salons/1
# Look for: "approval_status": "approved"
```

### 7. Verify Booking Flow
1. Click on "Elite Cuts" salon
2. Should see salon details page
3. Click "Book Now"
4. Select service (e.g., Haircut)
5. Select barber (Mike Johnson)
6. Select date and time
7. Complete booking

**Expected flow**:
- Service selection → Barber selection → Date/time selection → Confirmation
- After booking, should see confirmation page
- Booking should appear in "My Bookings"

### 8. Verify Owner Flows
1. Log out as customer
2. Log in as owner (phone: `+923001234567`)
3. Should see owner dashboard
4. Can view salon details
5. Can view appointments

**Owner test credentials**:
- Phone: `+923001234567`
- No OTP required (mock flow)
- Name: "Salon Owner"

## Quick Start Script

Create a `start-dev.sh` script:

```bash
#!/bin/bash

# Kill existing processes
pkill -f "saloon-booker\|go run" 2>/dev/null

# Start backend
echo "Starting backend..."
cd ../backend
DB_DRIVER=sqlite DB_DSN=data/saloon-booker.db JWT_SECRET=test-secret go run main.go > backend.log 2>&1 &
BACKEND_PID=$!

# Wait for backend
echo "Waiting for backend to start..."
sleep 3

# Seed data
echo "Seeding data..."
go run seed.go 2>&1 | grep -v "Failed to register user"

# Start frontend
echo "Starting frontend..."
cd ../frontend
pnpm dev > frontend.log 2>&1 &
FRONTEND_PID=$!

echo "Backend PID: $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo "Backend log: ../backend/backend.log"
echo "Frontend log: frontend.log"
echo ""
echo "Access frontend: http://localhost:5173"
echo "Access backend API: http://localhost:8080"
echo ""
echo "To stop: kill $BACKEND_PID $FRONTEND_PID"
```

## Troubleshooting Checklist

### Backend won't start:
- [ ] Check Go dependencies: `go mod tidy`
- [ ] Check port 8080 not in use: `ss -tulpn | grep :8080`
- [ ] Check SQLite driver: `modernc.org/sqlite` in imports
- [ ] Check data directory exists: `mkdir -p ../backend/data`

### No salons appearing:
- [ ] Check seed script ran successfully
- [ ] Verify salon approval status: `curl http://localhost:8080/salons/1`
- [ ] Check backend logs for errors
- [ ] Verify CORS is enabled (check main.go for corsMiddleware)

### Frontend can't connect to backend:
- [ ] Check backend is running: `curl http://localhost:8080/public`
- [ ] Check CORS headers in response
- [ ] Verify frontend API URL: `VITE_API_BASE_URL` in .env
- [ ] Check browser console for network errors

### Authentication issues:
- [ ] Check JWT_SECRET matches between runs
- [ ] Clear localStorage: `localStorage.removeItem('auth_token')`
- [ ] Verify token in Authorization header
- [ ] Check backend logs for auth errors

### Booking fails:
- [ ] Check barber availability rules were seeded
- [ ] Verify service is assigned to barber
- [ ] Check slot is in the future
- [ ] Look for 409 conflict (duplicate booking attempt)

## Reset Everything

To start fresh:

```bash
# Kill processes
pkill -f "saloon-booker\|go run\|pnpm dev"

# Remove database
rm -f ../backend/data/saloon-booker.db

# Remove frontend build cache
rm -rf ../frontend/node_modules/.vite

# Clear browser localStorage
# (In browser dev tools: Application → Local Storage → Clear)

# Start fresh
cd ../backend
DB_DRIVER=sqlite DB_DSN=data/saloon-booker.db JWT_SECRET=test-secret go run main.go &
sleep 3
go run seed.go

cd ../frontend
pnpm dev
```

## Monitoring

### Backend health:
```bash
curl http://localhost:8080/public
```

### Database size:
```bash
ls -lh ../backend/data/saloon-booker.db
```

### Active appointments:
```bash
# As owner (need token)
curl -H "Authorization: Bearer <token>" http://localhost:8080/owner/appointments

# As customer (need token)
curl -H "Authorization: Bearer <token>" http://localhost:8080/appointments/mine
```

### Log files:
- Backend: `../backend/backend.log`
- Frontend: `../frontend/frontend.log` (if using start script)
- Browser console: F12 → Console tab