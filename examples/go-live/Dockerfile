FROM node:24-slim
WORKDIR /app

# Copy the package list first. While it stays the same,
# Docker reuses the installed packages and builds in seconds.
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
EXPOSE 3000

# Do not run as root inside the container
USER node
CMD ["node", "server.js"]
