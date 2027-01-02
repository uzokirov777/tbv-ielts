FROM node:22-slim
WORKDIR /app
COPY server.js tktdata.js tktplus.js features.js backup.js vault.js dates-idp.json seed-quizzes.json package.json ./
COPY public ./public
ENV DATA_DIR=/data
EXPOSE 3000
CMD ["node","server.js"]
