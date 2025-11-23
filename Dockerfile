FROM node:18-alpine AS base

WORKDIR /app

# Install PostgreSQL client for wait script
RUN apk add --no-cache postgresql-client

COPY package*.json ./

RUN npm ci --only=production

COPY . .

# Make wait script executable
RUN chmod +x wait-for-postgres.sh

EXPOSE 8080

# Run migrations, seed database, then start server
CMD ["sh", "-c", "npm run migrate && npm run seed && npm start"]
