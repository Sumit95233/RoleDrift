FROM node:22-bookworm-slim

# Install Chromium runtime deps for ATS A4 PDF export
RUN apt-get update && apt-get install -y --no-install-recommends \
    chromium \
    fonts-liberation \
    ca-certificates \
  && rm -rf /var/lib/apt/lists/*

ENV CHROME_PATH=/usr/bin/chromium
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium
ENV NODE_ENV=production

WORKDIR /app

COPY client/package*.json ./client/
RUN cd client && npm ci

COPY server/package*.json ./server/
RUN cd server && npm ci --omit=dev

COPY client ./client
RUN cd client && npm run build

COPY server ./server
RUN mkdir -p /app/server/uploads

EXPOSE 5000
CMD ["node", "server/server.js"]
