FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-fund --no-audit
COPY . .
RUN npm run build && ./node_modules/.bin/drizzle-kit push && test -s database.db && npm prune --omit=dev --no-audit --no-fund

FROM node:22-bookworm-slim
ENV NODE_ENV=production
COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/build /app/build
COPY --from=build /app/database.db /app/empty.db
WORKDIR /data
RUN chown node:node /data
USER node
EXPOSE 8080
CMD ["sh","-ec",": \"${JWT_SECRET:?Set JWT_SECRET}\"; if [ ! -e database.db ]; then cp /app/empty.db database.new && mv database.new database.db; fi; exec node /app/build/index.js"]
