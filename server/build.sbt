name := """cisvia-server"""
organization := "dev.smartstudio.cisvia"

version := "1.0-SNAPSHOT"

lazy val root = (project in file(".")).enablePlugins(PlayJava, PlayEbean).disablePlugins(PlayFilters)

scalaVersion := "2.12.4"


libraryDependencies ++= Seq(
  guice,
  filters,
  evolutions,
  jdbc,
  ws,
  ehcache,
  "org.postgresql" % "postgresql" % "42.7.8",
  "io.ebean" % "ebean" % "10.4.7" % "provided",
  "org.projectlombok" % "lombok" % "1.16.8",
  "org.julienrf" %% "play-jsmessages" % "3.0.0",
  "com.auth0" % "java-jwt" % "3.3.0",
  "com.h2database" % "h2" % "1.4.192"
)

import com.typesafe.sbt.packager.MappingsHelper._

mappings in Universal ++= directory(baseDirectory.value / "public")

// Apply RequireJS optimizations, create a checksum, and zip each asset
//pipelineStages := Seq(rjs, digest, gzip)
