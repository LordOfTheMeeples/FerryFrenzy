#!/bin/bash
# PROTOTYPE. ./screen.sh <seedBase> <seconds> <seats> <base weights JSON inner or ""> <variants...>: each variant of the weights against the base, one process each.
cd "$(dirname "$0")"; b=$1; t=$2; n=$3; w=$4; shift 4; for v in "$@"; do ./run.sh "width=15,w={${w:+$w;}$v}" "width=15,w={$w}" $n $t $b 1 & done; wait
