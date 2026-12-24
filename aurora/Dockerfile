# syntax=docker/dockerfile:1
# Built from the repository root: `docker build . -f aurora/Dockerfile`.
# The version of `@plone/aurora` in the `configDependencies` of
# `pnpm-workspace.yaml`. `make build-image` and the CI pass it.
ARG AURORA_VERSION=1.0.0-alpha.38
FROM plone/aurora-builder:${AURORA_VERSION} AS builder

# The app, without what `.dockerignore` lists, over the project of the builder
# image. The builder's pnpm store already has `@plone/aurora` and its
# dependencies: only what this app adds is downloaded.
COPY --chown=node aurora/ /app/
# The workspace in `pnpm-workspace.yaml` names the add-ons as
# `../packages/<name>`: next to `/app`, they are at `/packages/<name>`.
COPY --chown=node packages/image-editor-core /packages/image-editor-core
COPY --chown=node packages/aurora-image-editor /packages/aurora-image-editor

RUN <<EOT
    set -e
    # Keep pnpm from asking to recreate `node_modules`: there's no TTY here.
    export CI=true
    pnpm install --frozen-lockfile
    pnpm --filter @plone-collective/image-editor-core build
    pnpm build
    # Keep only what the server needs at runtime.
    pnpm install --prod --frozen-lockfile
EOT

FROM plone/aurora-prod-config:${AURORA_VERSION}

LABEL maintainer="Simples Consultoria" \
      org.label-schema.name="plone-image-editor-aurora" \
      org.label-schema.description="Plone Aurora with the image editor add-on." \
      org.label-schema.vendor="Simples Consultoria"

# The image runs `node server.js ./build/server/index.js` on port 3000.
COPY --from=builder /app/ /app/
# The workspace links in `node_modules` point to the add-ons.
COPY --from=builder /packages/ /packages/
