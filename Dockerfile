FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Variáveis de ambiente falsas apenas para o Prisma compilar (não serão usadas no runtime)
ENV DATABASE_URL="postgresql://fake:fake@localhost:5432/fake"
ENV NEXTAUTH_SECRET="build-secret-placeholder"
ENV NEXTAUTH_URL="http://localhost:3001"
ENV NEXT_TELEMETRY_DISABLED=1

# Gerar o client Prisma (schema já está como postgresql no repositório)
RUN npx prisma generate

# Build direto com next build (sem toggle-db que pode falhar)
RUN npx next build

# Copy scripts e assets extras
COPY scripts ./scripts

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Instalar openssl necessário pro Prisma no Alpine e su-exec para ajustar permissão do volume no boot
RUN apk add --no-cache openssl su-exec

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Precisamos do Prisma e scripts para rodar o push no boot
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

COPY --from=builder /app/public ./public
RUN mkdir -p ./public/uploads && chown -R nextjs:nodejs ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/docker-start.sh ./

RUN chmod +x docker-start.sh

EXPOSE 3001

ENV PORT=3001
ENV HOSTNAME="0.0.0.0"

CMD ["./docker-start.sh"]
