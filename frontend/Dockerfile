FROM node:23.0.0-slim

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN apk add --no-cache su-exec \
    && addgroup -S appgroup \
    && adduser -S appuser -G appgroup

RUN chown -R appuser:appgroup /app

COPY entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/entrypoint.sh

ENTRYPOINT ["entrypoint.sh"]

EXPOSE 3000

CMD ["npm", "run", "dev"]