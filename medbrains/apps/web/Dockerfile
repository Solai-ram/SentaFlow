# syntax=docker/dockerfile:1.7
# Multi-stage build for @medbrains/web (app-only SPA bundle).
# Targets:
#   - `assets`  (default for Compose `web-init` unpacking into shared volume)
#   - `runtime` (standalone unprivileged Nginx serving precompressed .br/.gz)

FROM node:24-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.30.3 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY packages/ packages/
COPY apps/web/package.json apps/web/package.json
RUN pnpm install --frozen-lockfile --filter @medbrains/web...

COPY apps/web/ apps/web/

ENV VITE_APP_ONLY=true
ARG VITE_API_BASE=/api
ARG VITE_ANATOMY_BASE_URL=/anatomy
ENV VITE_API_BASE=${VITE_API_BASE}
ENV VITE_ANATOMY_BASE_URL=${VITE_ANATOMY_BASE_URL}

RUN pnpm --dir /app exec turbo run build --filter="@medbrains/web^..." \
    && pnpm --filter @medbrains/web exec vite build

FROM alpine:3.21 AS assets
COPY --from=builder /app/apps/web/dist /dist
CMD ["sh", "-c", "rm -rf /target/* && cp -a /dist/. /target/"]

FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
USER 101:101

