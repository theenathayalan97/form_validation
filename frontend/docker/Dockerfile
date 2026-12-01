# ─── Stage 1: Build ───────────────────────────────────────────
FROM node:18-alpine AS builder

WORKDIR /app

# Receives the value passed via --build-arg BUILD_ENV=xxx from Kaniko
# Default is 'production' so local builds work without specifying it
ARG BUILD_ENV

COPY package.json package-lock.json ./

# Run npm ci and ngcc in the same layer
# This prevents the permission issue caused by Kaniko restoring
# a cached node_modules layer with wrong ownership before ngcc runs
RUN npm install --legacy-peer-deps
ENV NODE_OPTIONS=--openssl-legacy-provider
#RUN npm ci --legacy-peer-deps 

COPY . .

# BUILD_ENV is injected by the Jenkinsfile dropdown selection:
# test       → aquaguardtest
# qat        → aquaguardqatar
# production → aquaguardproduction
#RUN npx ng build --configuration=${BUILD_ENV}
RUN node --max_old_space_size=2048 ./node_modules/@angular/cli/bin/ng build --configuration=${BUILD_ENV}

# ─── Stage 2: Serve ───────────────────────────────────────────
FROM nginx:alpine

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
# RUN mkdir -p /usr/share/nginx/html/ui
# COPY --from=builder /app/dist/school-bus /usr/share/nginx/html/ui

# Copy FULL S3 content (including ui folder)
COPY --from=builder /app/file/ /usr/share/nginx/html/

# Overwrite ONLY ui with new Angular build
COPY --from=builder /app/dist/school-bus/ /usr/share/nginx/html/ui/

# Fix permissions + redirect pid to writable path in main nginx.conf
RUN chown -R nginx:nginx /usr/share/nginx/html \
    && chown -R nginx:nginx /var/cache/nginx \
    && chown -R nginx:nginx /var/log/nginx \
    && chown -R nginx:nginx /etc/nginx/conf.d \
    && touch /run/nginx.pid \
    && chown nginx:nginx /run/nginx.pid \
    && sed -i 's|pid\s*/var/run/nginx.pid;|pid /run/nginx.pid;|' /etc/nginx/nginx.conf

USER nginx

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]