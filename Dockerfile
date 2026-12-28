FROM node:22-alpine

ENV NODE_ENV=production

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY knexfile.js ./
COPY src ./src
COPY docker-entrypoint.sh ./
# Strip CRLF in case of a Windows checkout (autocrlf), or the shebang breaks.
RUN sed -i 's/\r$//' docker-entrypoint.sh && chmod +x docker-entrypoint.sh

USER node

EXPOSE 3333

ENTRYPOINT ["./docker-entrypoint.sh"]
