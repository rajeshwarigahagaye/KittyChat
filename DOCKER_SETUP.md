# Docker PostgreSQL Setup

## Prerequisites
- Docker Desktop installed and running
- Docker Compose (included with Docker Desktop)

## Setup Instructions

### 1. Start PostgreSQL Container
```bash
docker-compose up -d
```

This will:
- Download PostgreSQL 16 Alpine image (if not already downloaded)
- Create a container named `kitty-postgres`
- Start PostgreSQL on port 5432
- Create a database named `kitty`
- Set up persistent storage for your data

### 2. Verify Container is Running
```bash
docker ps
```

You should see `kitty-postgres` in the list of running containers.

### 3. Check Container Logs (Optional)
```bash
docker logs kitty-postgres
```

### 4. Push Prisma Schema to Database
```bash
npx prisma db push
```

This will create all the tables defined in your Prisma schema.

### 5. Generate Prisma Client (if not already done)
```bash
npx prisma generate
```

## Database Connection Details
- **Host:** localhost
- **Port:** 5432
- **Database:** kitty
- **Username:** postgres
- **Password:** postgres
- **Connection String:** `postgresql://postgres:postgres@localhost:5432/kitty?schema=public`

## Useful Docker Commands

### Stop the Database
```bash
docker-compose down
```

### Stop and Remove Data (⚠️ This will delete all data)
```bash
docker-compose down -v
```

### Restart the Database
```bash
docker-compose restart
```

### View Database Logs
```bash
docker logs -f kitty-postgres
```

### Access PostgreSQL CLI
```bash
docker exec -it kitty-postgres psql -U postgres -d kitty
```

## Prisma Studio (Database GUI)
To view and edit your database with a GUI:
```bash
npx prisma studio
```

This will open Prisma Studio at http://localhost:5555

## Troubleshooting

### Port Already in Use
If port 5432 is already in use, edit `docker-compose.yml` and change:
```yaml
ports:
  - "5433:5432"  # Use 5433 instead
```

Then update `.env`:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/kitty?schema=public
```

### Container Won't Start
1. Check Docker Desktop is running
2. Check logs: `docker logs kitty-postgres`
3. Remove and recreate: `docker-compose down -v && docker-compose up -d`

### Connection Refused
1. Wait a few seconds for PostgreSQL to fully start
2. Check container health: `docker ps`
3. Verify DATABASE_URL in `.env` matches the connection details

## Data Persistence
Your database data is stored in a Docker volume named `kitty_postgres_data`. This means:
- Data persists even when you stop the container
- Data is only deleted when you run `docker-compose down -v`
- You can backup the volume if needed
