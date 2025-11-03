# Step 1: Use a Node.js image to build the app
FROM node:18-alpine AS build

ENV NODE_ENV=production
# Set the working directory
WORKDIR /app

# Copy the package.json and package-lock.json first (ensures layers are cached)
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application files
COPY . .

# Build the client application
RUN npm run build

# Build the server (if applicable)
RUN npm run build:server

# Step 2: Use a lightweight Node.js image to serve the app
FROM node:18-alpine

# Set the working directory for the runtime
WORKDIR /app

# Copy built files from the build stage
COPY --from=build /app .

<<<<<<< HEAD
# Expose the port where the server will run
EXPOSE 8892
=======
# Expose the port where the server will rund
EXPOSE 8890
>>>>>>> d3fe86141f2f08649ce3f0e55913cfbb2c5fd07d

# Start the server
CMD ["npm", "start"]
