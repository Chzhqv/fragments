# Dockerfile for the fragments microservice
# Defines a Node.js image that installs our dependencies and runs the server

FROM node:20.19.2-alpine AS dependencies

WORKDIR /app

COPY package*.json /app/

RUN npm ci --omit=dev

FROM node:20.19.2-alpine AS production

LABEL maintainer="Nikita Chizhikov <nikitachzhkv@gmail.com>"
LABEL description="Fragments node.js microservice"

# We default to use port 8080 in our service
ENV PORT=8080

# Reduce npm spam when installing within Docker
# https://docs.npmjs.com/cli/v8/using-npm/config#loglevel
ENV NPM_CONFIG_LOGLEVEL=warn

# Disable colour when run inside Docker
# https://docs.npmjs.com/cli/v8/using-npm/config#color
ENV NPM_CONFIG_COLOR=false

# production optimizations in many Node.js libraries:
ENV NODE_ENV=production

# Use /app as our working directory
WORKDIR /app

# Copy the package.json and package-lock.json files into /app
COPY --chown=node:node package*.json /app/

# Copy src to /app/src/
COPY --chown=node:node ./src ./src

#Copy our HTPASSWD file
COPY --chown=node:node ./tests/.htpasswd ./tests/.htpasswd

COPY --chown=node:node --from=dependencies /app/node_modules ./node_modules

# We run our service on port 8080
EXPOSE 8080

# Switch to non-root user
USER 1000:1000

# Start application
CMD ["node", "src/index.js"]
