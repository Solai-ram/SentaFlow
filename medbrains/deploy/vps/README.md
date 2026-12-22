# MedBrains VPS Docker Deployment (Option A: Caddy Auto-TLS + Pingora Edge)

Production-hardened Docker Compose kit for hosting MedBrains on an **8–16 GB VPS**:
- **Caddy 2.11+** handles public HTTPS (Let's Encrypt + PQ `X25519MLKEM768`) and serves precompressed `.br`/`.gz` SPA assets.
- **Pingora (`medbrains-proxy`)** enforces `/api/sync/` & `/api/outbox/` `Idempotency-Key`, per-route body limits, source-map blocking, and edge timeouts.
- **`db-roles-init`** provisions `medbrains_app` (RLS enforced) and `medbrains_outbox_worker` so HTTP requests never run as Postgres superuser.
- **`backup` profile** runs nightly `age`-encrypted `pg_dump` + `medbrains-objects` archives to S3/R2/B2 (public key only on the VPS).

## Quick Start on VPS

```bash
# 1. Prepare environment & age backup public key
cp .env.vps.example .env.vps
chmod 600 .env.vps
# Fill .env.vps (use ../standalone/jwt-keys.sh for Ed25519 JWT_PRIVATE_KEY / JWT_PUBLIC_KEY)
# Put your age public key (age1...) in ./backup-recipients.txt

# 2. Validate & launch core + automated backups
docker compose -f docker-compose.vps.yml --env-file .env.vps --profile backup up -d

# 3. Verify RLS role & health
curl -fsS https://$APP_DOMAIN/api/health
```

## Build Images Locally (if not pulling from GHCR)

From `medbrains/`:
```bash
docker build -t medbrains-server:local -f Dockerfile .
docker build -t medbrains-proxy:local -f Dockerfile.proxy .
docker build -t medbrains-web:local --target assets -f apps/web/Dockerfile .
docker build -t medbrains-backup:local -f deploy/vps/Dockerfile.backup deploy/vps
```

