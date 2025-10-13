FROM node:20-alpine AS builder
WORKDIR /app

# Enable pnpm
RUN corepack enable pnpm

# Install dependencies
COPY package*.json pnpm-lock.yaml ./
RUN pnpm i --frozen-lockfile

# Copy source
COPY . .

# Generate Prisma Client
RUN pnpm prisma generate

# Build Next.js
RUN pnpm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Enable pnpm
RUN corepack enable pnpm

# Install production dependencies
COPY package*.json pnpm-lock.yaml ./
RUN pnpm i --prod --frozen-lockfile

# Copy built application
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/lib/generated/prisma ./lib/generated/prisma
COPY --from=builder /app/prisma ./prisma

EXPOSE 3003
ENV PORT=3003
ENV HOSTNAME="0.0.0.0"

CMD ["pnpm", "start"]
