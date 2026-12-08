# FPV Drone Simulator: game + multiplayer server in one small container (no npm packages needed)
FROM node:22-alpine
WORKDIR /app
COPY index.html sw.js manifest.webmanifest icon-180.png icon-192.png icon-512.png ./
COPY server ./server
ENV PORT=8080 NODE_ENV=production
EXPOSE 8080
USER node
CMD ["node", "server/server.js"]
