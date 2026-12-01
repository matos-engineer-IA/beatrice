FROM node:22-bookworm-slim AS dependencies
WORKDIR /app
COPY apps/marketing/package.json apps/marketing/package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM dependencies AS build
ARG TITANIUM_SITE_URL
ARG TITANIUM_CONTACT_EMAIL
ENV NEXT_TELEMETRY_DISABLED=1
COPY apps/marketing/ .
COPY packages/interactive-engine/ /packages/interactive-engine/
RUN npm run build

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY apps/marketing/package.json apps/marketing/package-lock.json apps/marketing/next.config.js ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY --from=build --chown=node:node /app/.next ./.next
COPY --from=build /app/public ./public
USER node
EXPOSE 3000
CMD ["npm", "run", "start", "--", "--hostname", "0.0.0.0"]
