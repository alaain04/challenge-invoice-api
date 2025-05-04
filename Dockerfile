ARG NODE_VERSION=20.9.0

FROM node:${NODE_VERSION}-alpine AS base
WORKDIR /usr/src/app
ARG PNPM_VERSION=9.12.3
RUN npm install -g pnpm@${PNPM_VERSION}

FROM base AS deps
ENV HUSKY=0
RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=pnpm-lock.yaml,target=pnpm-lock.yaml \
    pnpm i --prod

FROM deps AS build
RUN --mount=type=bind,source=package.json,target=package.json \
    --mount=type=bind,source=pnpm-lock.yaml,target=pnpm-lock.yaml \
    pnpm i
COPY . .
RUN npm run build

FROM base AS final
ARG BUILD_NUMBER=1
COPY package.json .
COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY --from=build /usr/src/app/dist ./dist
RUN npm --no-color --no-git-tag-version version "$BUILD_NUMBER".0.0
USER node

# Run the application.
CMD ["pnpm", "serve"]