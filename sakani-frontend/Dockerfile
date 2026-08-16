FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN mkdir -p /app/.next && chmod -R 777 /app/.next
RUN mkdir -p /tmp/next && chmod -R 777 /tmp/next

ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3002

EXPOSE 3002

CMD ["npm", "run", "dev", "--", "-p", "3002", "--hostname", "0.0.0.0"]