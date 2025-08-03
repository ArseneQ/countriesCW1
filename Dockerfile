FROM node:18-alpine

WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application
COPY . .

# Create database directory
RUN mkdir -p ./database

# Set environment variables
ENV PORT=3001
ENV NODE_ENV=production

# Expose the port the app runs on
EXPOSE 3001

# Command to run the application
CMD ["node", "app.js"]