#!/bin/sh
set -e
cd "$(dirname "$0")/fluid"
blood build . --emit cdylib --target wasm32-unknown-unknown --opt z -o ../fluid.wasm
