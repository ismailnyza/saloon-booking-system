# Troubleshooting Guide

## Common Issues and Solutions

### CORS Errors
**Symptoms**:
- Browser console shows: `Access to fetch at 'http://localhost:8080/' from origin 'http://localhost:5173' has been blocked by CORS policy`
- Network tab shows preflight (OPTIONS) request failing

**Causes**:
1. Backend CORS middleware not enabled
2. Missing OPTIONS method handling
3. Wrong headers in preflight response

**Solutions**:
1. Verify CORS middleware is in `main.go`:
```go
func (a *App) corsMiddleware(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        w.Header().Set("Access-Control-Allow-Origin", "*")
        w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization, Idempotency-Key")
        
        if r.Method == "OPTIONS" {
            w.WriteHeader(http.StatusOK)
            return
        }
        next.ServeHTTP(w, r)
    })
}
```

2. Check middleware is applied:
```go
handler := app.corsMiddleware(mux)
http.ListenAndServe(addr, handler)
```

3. Test CORS headers:
```bash
curl -v -X OPTIONS http://localhost:8080/salons
# Should include:
# Access-Control-Allow-Origin: *
# Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
```

### Missing JWT Token
**Symptoms**:
- `401 Unauthorized` responses
- User appears logged out randomly
- `GET /me` returns 401

**Causes**:
1. Token not saved to localStorage
2. Token expired (24h default)
3. Different JWT_SECRET between backend restarts

**Solutions**:
1. Check token storage:
```javascript
// In browser console
localStorage.getItem('auth_token')
// Should return a JWT token
```

2. Clear and re-login:
```javascript
localStorage.removeItem('auth_token')
// Refresh page and login again
```

3. Verify JWT_SECRET consistency:
```bash
# Backend must use same JWT_SECRET every time
# Check startup command or .env file
echo $JWT_SECRET
```

4. Check API client attaches token:
```javascript
// In api/client.ts
if (this.token) {
    headers['Authorization'] = `Bearer ${this.token}`;
}
```

### Empty Salon List
**Symptoms**:
- Customer home shows "No Salons Available"
- `GET /salons` returns empty array
- Salon detail page shows 404

**Causes**:
1. No salons seeded
2. Salons not approved
3. Wrong city/area filters
4. Backend persistence issue

**Solutions**:
1. Check seed data:
```bash
curl http://localhost:8080/salons
# Should return at least one salon
```

2. Check salon approval status:
```bash
curl http://localhost:8080/salons/1
# Look for: "approval_status": "approved"
```

3. Seed or approve salon:
```bash
# Run seed script
cd ../backend && go run seed.go

# Or manually approve (if admin endpoints exist)
```

4. Check backend persistence:
```bash
# Check backend logs for:
# "loaded snapshot from sql store" or "loaded snapshot from file store"
# If "store load failed", check database file
```

### Pending Salon Not Visible
**Symptoms**:
- Owner created salon but customers can't see it
- Salon exists in owner view but not public view

**Cause**: Salons default to `pending` status, public only shows `approved`

**Solutions**:
1. Check if auto-approval is enabled in development
2. Use admin endpoint to approve (if available)
3. Modify seed to create approved salon:
```go
// In seed.go, ensure salon has:
"approval_status": "approved"
```

4. For testing, modify backend to auto-approve:
```go
// In handleOwnerCreateSalon or similar
salon.ApprovalStatus = salonApprovalApproved
```

### No Slots Returned
**Symptoms**:
- Booking flow shows no available times
- `GET /slots` returns empty array
- "No available slots" message

**Causes**:
1. No availability rules set for barber
2. Date is in past or too far in future
3. Service not assigned to barber
4. All slots already booked

**Solutions**:
1. Check barber availability:
```bash
# Need owner token
curl -H "Authorization: Bearer <owner-token>" \
  http://localhost:8080/owner/salons/1/barbers/5/weekly-rules
# Should return weekly rules
```

2. Check service assignment:
```bash
curl http://localhost:8080/salons/1/barbers/5/services
# Should include the service ID
```

3. Test slots endpoint directly:
```bash
# Use a future date
curl "http://localhost:8080/salons/1/barbers/5/slots?date=2026-04-15&service_id=1"
```

4. Verify seed created rules:
- Monday-Saturday: 9AM-9PM
- Sunday: 10AM-6PM

### Malformed Date/Time Issues
**Symptoms**:
- Booking creation fails with 400 error
- Slots not displaying correctly
- Timezone confusion

**Causes**:
1. Wrong date format (not ISO 8601)
2. Timezone not UTC
3. Frontend/backend timezone mismatch

**Solutions**:
1. Use UTC ISO strings for backend:
```javascript
// Correct
slot_start: "2026-04-09T12:00:00Z"

// Incorrect
slot_start: "2026-04-09 12:00:00"
slot_start: "2026-04-09T12:00:00+05:00"
```

2. Parse dates consistently:
```javascript
// In mappers.ts
const slotStart = new Date(backendAppointment.slot_start);
const date = slotStart.toISOString().split('T')[0];
const time = slotStart.toLocaleTimeString('en-US', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false
}).replace(':', '');
```

3. Test date formatting:
```bash
# Backend expects UTC
curl -X POST ... \
  -d '{"slot_start": "2026-04-09T12:00:00Z"}'
```

### SQLite File Path Issues
**Symptoms**:
- `no such table: app_state`
- Database file not found
- Permission denied errors

**Causes**:
1. Wrong path in DB_DSN
2. Data directory doesn't exist
3. File permission issues
4. Concurrent access problems

**Solutions**:
1. Check DB_DSN path:
```bash
# Should be relative to backend directory
DB_DSN=data/saloon-booker.db
# Not
DB_DSN=../data/saloon-booker.db
```

2. Create data directory:
```bash
mkdir -p ../backend/data
chmod 755 ../backend/data
```

3. Check file permissions:
```bash
ls -la ../backend/data/saloon-booker.db
# Should be readable/writable
```

4. Handle concurrent access:
- SQLite supports multiple readers, single writer
- If locked, restart backend
- Consider file mode for development: remove DB_DRIVER/DB_DSN env vars

### Frontend Build Issues
**Symptoms**:
- `pnpm dev` fails
- TypeScript errors
- Missing dependencies

**Solutions**:
1. Install dependencies:
```bash
cd frontend
pnpm install
```

2. Fix TypeScript errors:
```bash
pnpm run type-check  # if available
# Or check editor for red squiggles
```

3. Clear cache:
```bash
rm -rf node_modules/.vite
pnpm install
```

4. Check Node.js version:
```bash
node --version
# Should be compatible with package.json
```

### Network Connectivity
**Symptoms**:
- Frontend can't reach backend
- Timeout errors
- "Connection refused"

**Solutions**:
1. Verify backend is running:
```bash
curl http://localhost:8080/public
```

2. Check port conflict:
```bash
# Linux/Mac
lsof -i :8080
# or
ss -tulpn | grep :8080

# Windows
netstat -ano | findstr :8080
```

3. Try different port:
```bash
# Change backend port in main.go
addr := ":8081"
# Update frontend .env
VITE_API_BASE_URL=http://localhost:8081
```

4. Check firewall:
```bash
# Linux
sudo ufw status
# Temporarily disable for testing
sudo ufw disable
```

## Debugging Steps

### 1. Check Backend Logs
```bash
tail -f ../backend/backend.log
# Look for:
# - Startup messages
# - Request logs
# - Error messages
```

### 2. Check Browser Console
- Open DevTools (F12)
- Check Console tab for errors
- Check Network tab for failed requests

### 3. Test API Endpoints Directly
```bash
# Public endpoint
curl http://localhost:8080/public

# Salon list
curl http://localhost:8080/salons

# With auth (get token from localStorage)
curl -H "Authorization: Bearer <token>" http://localhost:8080/me
```

### 4. Verify Environment Variables
```bash
# Backend
echo $DB_DRIVER
echo $DB_DSN
echo $JWT_SECRET

# Frontend (in browser console)
console.log(import.meta.env.VITE_API_BASE_URL)
```

### 5. Check Database
```bash
cd ../backend
sqlite3 data/saloon-booker.db ".tables"
sqlite3 data/saloon-booker.db "SELECT * FROM app_state"
```

## Quick Fixes

### Reset Everything:
```bash
# Kill processes
pkill -f "saloon-booker\|go run\|pnpm dev"

# Clear data
rm -f ../backend/data/saloon-booker.db
rm -f ../backend/data/store.json

# Clear frontend cache
rm -rf ../frontend/node_modules/.vite

# Clear browser data
# In Chrome: Ctrl+Shift+Del → Clear "Local Storage"

# Restart
cd ../backend
DB_DRIVER=sqlite DB_DSN=data/saloon-booker.db JWT_SECRET=test-secret go run main.go &
sleep 3
go run seed.go

cd ../frontend
pnpm dev
```

### Common Error Messages and Fixes:

**"sql: no rows in result set"**
- Normal on first run with empty database
- Backend will create initial state on first API call
- Ignore this error

**"dial tcp [::1]:8080: connect: connection refused"**
- Backend not running
- Start backend first
- Check port conflict

**"invalid token"**
- JWT_SECRET changed between restarts
- Clear localStorage and re-login
- Use consistent JWT_SECRET

**"resource not found"**
- ID doesn't exist
- Check seed script ran
- Verify resource exists via curl

**"missing authorization header"**
- Frontend not sending token
- Check api/client.ts token attachment
- Verify user is logged in