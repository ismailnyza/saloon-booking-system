# Database Setup Guide

## Chosen Database Engine
**SQLite** (recommended for local development)

### Why SQLite?
- Already imported in backend (`modernc.org/sqlite`)
- No external service setup required
- Single file database
- Fast for development and testing

## Environment Variables

### For SQLite:
```bash
DB_DRIVER=sqlite
DB_DSN=data/saloon-booker.db
JWT_SECRET=dev-secret-change-me
```

### For PostgreSQL:
```bash
DB_DRIVER=postgres
DB_DSN=postgres://user:password@localhost:5432/saloon_booker?sslmode=disable
JWT_SECRET=dev-secret-change-me
```

### For MySQL:
```bash
DB_DRIVER=mysql
DB_DSN=user:password@tcp(localhost:3306)/saloon_booker?parseTime=true
JWT_SECRET=dev-secret-change-me
```

## File Paths
- **SQLite database**: `../backend/data/saloon-booker.db`
- **JSON fallback**: `../backend/data/store.json` (when no DB configured)
- **Seed script**: `../backend/seed.go`

## Startup Command

### Basic startup (SQLite):
```bash
cd ../backend
DB_DRIVER=sqlite DB_DSN=data/saloon-booker.db JWT_SECRET=test-secret go run main.go
```

### With .env file:
1. Copy `.env.example` to `.env` in backend directory
2. Update values as needed
3. Start backend:
```bash
cd ../backend
source .env && go run main.go
```

## Seed Command / Steps

### Using the seed script:
```bash
cd ../backend
# Make sure backend is running first
go run seed.go
```

### What the seed script creates:
1. **Owner user**: phone=`+923001234567`, name="Salon Owner"
2. **Approved salon**: "Elite Cuts" in Lahore
3. **Barber user**: phone=`+923002223344`, name="Mike Johnson"
4. **Services**: Haircut (25.00), Haircut + Beard Trim (35.00), Shave (15.00), Hair Coloring (60.00)
5. **Weekly availability**: Mon-Sat 9AM-9PM, Sun 10AM-6PM

### Manual seeding (if script fails):
1. Register owner: `POST /auth/register-phone` with `{"phone": "+923001234567"}`
2. Login owner: `POST /auth/login-phone` with same phone
3. Create profile: `POST /account/create-profile` with name, email, city
4. Create salon: `POST /owner/salons` with salon details
5. Register barber: Repeat steps 1-3 for barber
6. Assign barber: `POST /owner/salons/{id}/barbers`
7. Create services: `POST /owner/salons/{id}/services`
8. Assign services: `POST /owner/salons/{id}/barbers/{barberId}/services`
9. Set availability: `POST /owner/salons/{id}/barbers/{barberId}/weekly-rules`

## How to Inspect the DB

### SQLite command line:
```bash
cd ../backend
sqlite3 data/saloon-booker.db

# Useful commands:
.tables                 # List all tables
.schema app_state       # Show table schema
SELECT * FROM app_state # View serialized data
.quit                   # Exit
```

### Check if SQL mode is active:
Backend logs on startup:
```
# SQL mode:
store load failed: sql: no rows in result set  # First run - empty DB
# or
loaded snapshot from sql store                 # Subsequent runs

# File mode:
loaded snapshot from file store
```

### Verify data was seeded:
```bash
# Check public salons endpoint
curl http://localhost:8080/salons

# Expected response (example):
{
  "salons": [
    {
      "id": 1,
      "name": "Elite Cuts",
      "city": "Lahore",
      "area": "Gulberg",
      "approval_status": "approved",
      "distance_km": 0
    }
  ]
}
```

## Common Issues & Solutions

### 1. "sql: no rows in result set" on first run
- **Cause**: Empty database, no `app_state` row yet
- **Solution**: This is normal. Backend will create initial state on first API call.

### 2. Database file not found
- **Cause**: Wrong path or permissions
- **Solution**: 
```bash
mkdir -p ../backend/data
chmod 755 ../backend/data
```

### 3. SQLite driver not found
- **Cause**: Go dependencies not installed
- **Solution**:
```bash
cd ../backend
go mod download
go mod tidy
```

### 4. Seed script fails to connect
- **Cause**: Backend not running or wrong port
- **Solution**:
```bash
# Check if backend is running
curl http://localhost:8080/public
# Should return: {"message": "this route is public"}

# If not, start backend first
```

### 5. Salon not appearing in public list
- **Cause**: Salon approval status not "approved"
- **Solution**: Check salon details:
```bash
curl http://localhost:8080/salons/1
# Look for: "approval_status": "approved"
```

## Migration Notes
- The backend uses a **serialized snapshot** model in SQL
- All application state is stored in a single `app_state` table row
- This is not a normalized relational schema
- For production, consider migrating to proper relational tables