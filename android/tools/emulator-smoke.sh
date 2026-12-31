#!/usr/bin/env bash
set -euo pipefail

export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"

image='system-images;android-35;google_apis;x86_64'

sdkmanager 'emulator' 'platform-tools' "$image"

printf 'no\n' | avdmanager create avd \
  -n referee35 -k "$image" --force

sudo chown "$(id -u)" /dev/kvm

emulator -avd referee35 \
  -no-snapshot -no-window -no-audio \
  -gpu swiftshader_indirect -no-boot-anim >boot.log 2>&1 &

pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT

timeout 360 bash -c \
  'until [[ $(adb shell getprop sys.boot_completed 2>/dev/null | tr -d "\r") == 1 ]]; do sleep 3; done'

adb shell input keyevent 82

pkg=com.ahmedsedawy.refereecareer3d

adb install android/build/verified/RefereeCareer3D-debug.apk
adb shell am start -W -n "$pkg/.MainActivity" | tee launcher.log

grep -q 'Status: ok' launcher.log

sleep 15
adb exec-out screencap -p > startup.png
adb shell pidof "$pkg"
test -s startup.png
