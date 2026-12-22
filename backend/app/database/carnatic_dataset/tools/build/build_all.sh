#!/bin/sh
set -e
D=${1:-/home/claude/work/ds}
S=$(dirname "$0")
rm -rf "$D"; mkdir -p "$D"
python3 $S/build_compositions.py "$D/compositions" > /dev/null
python3 $S/build_reference.py "$D"
python3 $S/build_lessons.py "$D"
python3 $S/build_schemas.py "$D"
python3 $S/build_verification.py "$D"
python3 $S/build_report.py "$D"
