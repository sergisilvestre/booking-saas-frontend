#!/usr/bin/env bash
# Builds the static export against the production API and syncs it into android/.
# Usage: scripts/build-android.sh [apk|aab]   (default: aab)
set -euo pipefail
cd "$(dirname "$0")/.."
export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@21}"
export ANDROID_HOME="${ANDROID_HOME:-/opt/homebrew/share/android-commandlinetools}"
export PATH="$JAVA_HOME/bin:$PATH"
set -a; [ -f .env.android ] && . ./.env.android; set +a
: "${NEXT_PUBLIC_API_URL:?Set NEXT_PUBLIC_API_URL in .env.android}"
NEXT_PUBLIC_CAPACITOR=true BUILD_STATIC=true npm run build
npx cap sync android
cd android
if [ "${1:-aab}" = "apk" ]; then ./gradlew assembleRelease; else ./gradlew bundleRelease; fi
