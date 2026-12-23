#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p build/main build/test
javac --release 21 -d build/main src/main/java/be/w0lfhardt/resilience/Climate.java src/main/java/be/w0lfhardt/resilience/Server.java
cp -r src/main/resources/. build/main/
javac --release 21 -cp build/main -d build/test src/test/java/be/w0lfhardt/resilience/ClimateTest.java
java -cp build/main:build/test be.w0lfhardt.resilience.ClimateTest
