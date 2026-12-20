ARG NODE_IMAGE_VERSION=22
FROM node:${NODE_IMAGE_VERSION}-bookworm-slim

# MakeCode CLI and the micro:bit target. pxt looks for node_modules/pxtcli.json in the working
# directory and its parents, so linking the target as /node_modules (outside /app) keeps it
# visible from the mounted project.
RUN --mount=type=cache,target=/root/.npm \
    npm install -g pxt \
    && mkdir -p /opt/pxt && cd /opt/pxt \
    && npm init -y > /dev/null \
    && npm install pxt-microbit \
    && echo '{ "targetdir": "pxt-microbit" }' > node_modules/pxtcli.json \
    && ln -s /opt/pxt/node_modules /node_modules

# Run as a user with the host UID/GID so files written to the mounted project belong to the host user.
ARG USER_ID=1000
ARG GROUP_ID=1000
RUN groupadd -o -g ${GROUP_ID} dev \
    && useradd -o -m -u ${USER_ID} -g ${GROUP_ID} -s /bin/bash dev \
    && mkdir -p /app && chown dev:dev /app
USER dev

WORKDIR /app
