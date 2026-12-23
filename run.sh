#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p build/main
javac --release 21 -d build/main src/main/java/be/w0lfhardt/resilience/Climate.java src/main/java/be/w0lfhardt/resilience/Server.java
cp -r src/main/resources/. build/main/
exec java -cp build/main be.w0lfhardt.resilience.Server "${1:-8080}"
