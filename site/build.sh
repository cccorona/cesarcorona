#!/bin/sh
set -e
cd "$(dirname "$0")/scene"
blood build . --emit cdylib --target wasm32-unknown-unknown --opt z -o ../scene.wasm
