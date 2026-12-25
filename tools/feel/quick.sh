#!/bin/sh
set -eu
cd "$(dirname "$0")/../.."
# quick.sh accepts only tests/story-*.test.js. Keep the committed tests
# beside the tool and remove this unique import stub afterwards.
stub="tests/story-feel-$$.test.js"
set -C
echo "import '../tools/feel/test.mjs'" > "$stub"
trap 'rm -f "$stub"' EXIT
"$(pwd)/../../quick.sh" feel "$stub"
