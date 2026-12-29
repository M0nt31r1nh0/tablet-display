#!/bin/bash
# Builds and signs display.apk with the Android command-line tools. No Gradle needed.
set -euo pipefail; cd "$(dirname "$0")"
# ./build.sh             -> display.apk
# ./build.sh http://...  -> display-test.apk, with the Wi-Fi test link
A=assets; OUT=display.apk; if [ -n "${1:-}" ]; then rm -rf build/assets; mkdir -p build; cp -R assets build/assets; echo "$1" > build/assets/link.txt; A=build/assets; OUT=display-test.apk; fi
SDK="${ANDROID_HOME:-$HOME/Library/Android/sdk}"; export JAVA_HOME="${JAVA_HOME:-$HOME/Library/Android/jdk17/Contents/Home}"; export PATH="$JAVA_HOME/bin:$PATH"
BT="$SDK/build-tools/34.0.0"; AJ="$SDK/platforms/android-19/android.jar"; O=build; mkdir -p $O; rm -rf $O/classes $O/dex; mkdir -p $O/classes $O/dex
javac -nowarn -Xlint:-options -source 8 -target 8 -encoding UTF-8 -bootclasspath "$AJ:$BT/core-lambda-stubs.jar" -cp libs/conscrypt-2.5.3.jar -d $O/classes src/pt/display/tablet/*.java 2>&1 | grep -v '^Note:' || true
test -f $O/classes/pt/display/tablet/Main.class
"$BT/d8" --release --min-api 19 --lib "$AJ" --output $O/dex $(find $O/classes -name '*.class') libs/conscrypt-2.5.3.jar 2>&1 | grep -vE '^(Warning|  )' || true
test -f $O/dex/classes.dex
rm -f $O/raw.apk; "$BT/aapt" package -f -M AndroidManifest.xml -S res -A $A -I "$AJ" -0 webp -F $O/raw.apk
(cd $O/dex && zip -q ../raw.apk classes*.dex); (cd libs && zip -qr ../$O/raw.apk lib)
test -f signing.jks || keytool -genkeypair -keystore signing.jks -storepass android -keypass android -alias display -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Tablet display" 2>/dev/null
"$BT/zipalign" -f 4 $O/raw.apk $O/aligned.apk
"$BT/apksigner" sign --ks signing.jks --ks-pass pass:android --min-sdk-version 19 --out $OUT $O/aligned.apk
"$BT/apksigner" verify --min-sdk-version 19 $OUT && ls -la $OUT
