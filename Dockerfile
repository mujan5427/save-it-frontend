# Build stage
FROM node:20-bookworm-slim AS builder

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm run build

# Production stage: serve static export (no SSR)
FROM node:20-bookworm-slim

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# Render 會注入 PORT=10000
ENV PORT=3000

COPY --from=builder /app/out ./out

RUN npm install -g serve

EXPOSE 3000

CMD ["sh", "-c", "serve out -l ${PORT}"]
