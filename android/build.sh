#!/bin/bash
# Builds public/receipt-press.apk from the built site. Run `npm run build` first.
# Usage: android/build.sh [debug]      "debug" makes a test copy in android/build instead.
set -euo pipefail
cd "$(dirname "$0")"

SDK="${ANDROID_HOME:-$HOME/Library/Android/sdk}"
TOOLS="$SDK/build-tools/36.1.0"
JAR="$SDK/platforms/android-34/android.jar"
export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home}"
export PATH="$JAVA_HOME/bin:$PATH"
MODE="${1:-}"

[ -f ../out/receipt-app/index.html ] || { echo "Run npm run build first."; exit 1; }
rm -rf build && mkdir -p build/assets/www/receipt-app build/classes

# The page, and the code it needs. Android drops folders starting with _, so _next becomes next.
cp ../out/receipt-app/index.html build/assets/www/receipt-app/
cp -R ../out/_next build/assets/www/next

"$TOOLS/aapt2" compile --dir res -o build/res.zip
"$TOOLS/aapt2" link -o build/raw.apk -I "$JAR" --manifest AndroidManifest.xml -A build/assets build/res.zip \
  --min-sdk-version 26 --target-sdk-version 34 --version-code 1 --version-name 1.0 ${MODE:+--debug-mode}
javac -nowarn -Xlint:-options --release 11 -classpath "$JAR" -d build/classes $(find src -name '*.java')
"$TOOLS/d8" --min-api 26 --lib "$JAR" --output build $(find build/classes -name '*.class')
(cd build && zip -q raw.apk classes.dex)

packed=$(unzip -Z1 build/raw.apk | grep -c '^assets/www/' || true)
wanted=$(find build/assets/www -type f | wc -l | tr -d ' ')
[ "$packed" = "$wanted" ] || { echo "Only $packed of $wanted page files made it into the app."; exit 1; }

# The key that signs the app. Keep android/signing.keystore: without it, people can't update, only reinstall.
[ -f signing.keystore ] || keytool -genkeypair -keystore signing.keystore -storepass android -keypass android -alias receipt -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=baWra" 2>/dev/null
"$TOOLS/zipalign" -f 4 build/raw.apk build/aligned.apk
"$TOOLS/apksigner" sign --ks signing.keystore --ks-pass pass:android --out build/receipt-press.apk build/aligned.apk

if [ -z "$MODE" ]; then cp build/receipt-press.apk ../public/receipt-press.apk; fi
ls -lh build/receipt-press.apk
