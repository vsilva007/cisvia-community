FROM eclipse-temurin:8-jdk-jammy@sha256:1875de38138b685e8fb03963db7a4bb1427c397c6eeb46f87e9e68ef427fa1b7 AS build
WORKDIR /src
COPY deploy/sbt-repositories /etc/sbt-repositories
ARG SBT_VERSION=1.0.4
RUN curl -fsSLo /tmp/sbt.jar https://repo.maven.apache.org/maven2/org/scala-sbt/sbt-launch/$SBT_VERSION/sbt-launch-$SBT_VERSION.jar && echo "8c3108c456b7825bcd79c351f14256bc203093bd702e4995d2d56314f1f1c515  /tmp/sbt.jar" | sha256sum -c -
COPY server/build.sbt ./
COPY server/project/build.properties server/project/plugins.sbt ./project/
RUN java -Xmx1200m -Dsbt.override.build.repos=true -Dsbt.repository.config=/etc/sbt-repositories -jar /tmp/sbt.jar update
COPY server/ ./
RUN APPLICATION_SECRET=ephemeral-for-compilation-only-not-used-at-runtime DB_PASSWORD=compile-only DB_URL=jdbc:postgresql://localhost/cisvia java -Xmx2g -Dsbt.override.build.repos=true -Dsbt.repository.config=/etc/sbt-repositories -jar /tmp/sbt.jar test dist && mkdir /dist && cd /dist && jar xf /src/target/universal/cisvia-server-*.zip
FROM eclipse-temurin:8-jre-jammy@sha256:06a8d63a1eadcea9d40af631e1a1ae98a89610d1c077f768f80a39fd37a9db12
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/* && useradd --create-home --uid 10001 cisvia
WORKDIR /app
COPY --from=build --chown=cisvia:cisvia /dist/cisvia-server-*/ ./
COPY LICENSE THIRD_PARTY.md /usr/share/doc/cisvia/
COPY deploy/licenses/ /usr/share/doc/cisvia/licenses/
COPY inventory/server.json /usr/share/doc/cisvia/
RUN install -d -m 0750 -o cisvia -g cisvia /app/logs && chmod +x bin/cisvia-server && cd lib && sha256sum *.jar > /usr/share/doc/cisvia/jars.sha256
USER cisvia
EXPOSE 9000
ENTRYPOINT ["bin/cisvia-server","-Dhttp.address=0.0.0.0","-Dpidfile.path=/dev/null"]
