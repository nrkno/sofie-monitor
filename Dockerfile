# BUILD IMAGE
FROM node:26

WORKDIR /usr/src/app
COPY . .

# The node:26 image no longer includes yarn
RUN npm install -g yarn@1.22.22

RUN yarn install --check-files --frozen-lockfile
RUN yarn build
RUN yarn install --check-files --frozen-lockfile --production --force # purge dev-dependencies

# DEPLOY IMAGE
FROM node:26-alpine

COPY --from=0 /usr/src/app /usr/src/app
WORKDIR /usr/src/app

EXPOSE 3000
CMD ["node", "dist/server.js"]