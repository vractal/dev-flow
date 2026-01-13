FROM node:20-alpine

WORKDIR /app

# Install dependencies for native modules
RUN apk add --no-cache python3 make g++ libc6-compat

# Copy package files
COPY package.json ./

# Install dependencies (skip postinstall to avoid native binding issues)
# Use npm install to resolve correct platform bindings
RUN npm install --ignore-scripts

# Copy rest of the application
COPY . .

# Run nuxt prepare after copying source
RUN npm run postinstall || true

# Expose port
EXPOSE 3001

# Start development server
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3001"]
