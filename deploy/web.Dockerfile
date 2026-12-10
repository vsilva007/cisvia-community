FROM node:22-alpine@sha256:2dcba0c1231f6aeb65339ab6c76a46f4c1e5f697de5a48243abdcbf50edbc498 AS build
WORKDIR /src
COPY web/package*.json ./
RUN npm ci --no-fund --no-audit
COPY web/ ./
RUN NG_CLI_ANALYTICS=false NG_BUILD_MAX_WORKERS=2 npm run build
FROM alpine:3.22@sha256:49340b346798875b5592e5d420241f2f9cfba5f47e62ebb1446a1b34734e898f AS source
WORKDIR /src
COPY android/ android/
COPY web/ web/
COPY server/ server/
COPY db/ db/
COPY docs/ docs/
COPY inventory/ inventory/
COPY tools/ tools/
COPY deploy/ deploy/
COPY .github/ .github/
COPY README.md LICENSE THIRD_PARTY.md CONTRIBUTING.md SECURITY.md compose.yaml .gitignore .dockerignore ./
RUN tar -czf /cisvia-source.tar.gz .
FROM nginx:1.28-alpine@sha256:a8b39bd9cf0f83869a2162827a0caf6137ddf759d50a171451b335cecc87d236
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/dist/ /usr/share/nginx/html/
COPY --from=source /cisvia-source.tar.gz /usr/share/nginx/html/cisvia-source.tar.gz
COPY LICENSE THIRD_PARTY.md /usr/share/nginx/html/
COPY deploy/licenses/ /usr/share/nginx/html/licenses/
COPY inventory/ /usr/share/nginx/html/inventory/
