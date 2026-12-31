#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 tools/verify_game.py
sh gradlew --no-daemon --stacktrace clean :app:assembleDebug
apk=app/build/outputs/apk/debug/app-debug.apk
test -s "$apk"
python3 tools/verify_game.py "$apk"
bt="${ANDROID_HOME:?Set ANDROID_HOME}/build-tools/35.0.0"
"$bt/apksigner" verify --verbose --print-certs "$apk"
"$bt/aapt" dump badging "$apk" >app/build/badging.txt
grep -F "package: name='com.ahmedsedawy.refereecareer3d'" app/build/badging.txt
grep -F "application-debuggable" app/build/badging.txt
mkdir -p build/verified
cp "$apk" build/verified/RefereeCareer3D-debug.apk
