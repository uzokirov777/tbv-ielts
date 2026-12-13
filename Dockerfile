FROM node:22-slim
WORKDIR /app
COPY server.js features.js dates-idp.json package.json ./
COPY public ./public
ENV DATA_DIR=/data
VOLUME /data
EXPOSE 3000
CMD ["node","server.js"]
