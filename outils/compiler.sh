#!/bin/sh
# Vérifie puis compile le moteur en WebAssembly.  sh outils/compiler.sh [dossier]
set -eu
cd "$(dirname "$0")/../${1:-moteur}"
PATH="$HOME/.blood/bin:$PATH"
blood check --all-errors
blood build charpente.version -o charpente.wasm --emit cdylib --target wasm32-unknown-unknown
ls -l charpente.wasm
