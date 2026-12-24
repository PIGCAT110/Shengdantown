FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY server/ ./server/
COPY assets/ ./assets/
COPY output/ ./output/
COPY start.mjs ws-LICENSE ./
CMD ["node", "start.mjs"]
