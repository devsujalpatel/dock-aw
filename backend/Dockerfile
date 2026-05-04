FROM oven/bun:alpine


WORKDIR /app

COPY package*.json ./
RUN bun install

COPY ./src ./src

RUN bun install

CMD ["bun", "src/server.js"]