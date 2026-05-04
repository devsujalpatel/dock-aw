FROM oven/bun:alpine

COPY ./src ./src

COPY package*.json ./

RUN bun install

EXPOSE 5000

CMD ["bun", "src/server.js"]