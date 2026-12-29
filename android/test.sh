#!/bin/bash
# Runs the checks on this computer. No tablet needed.
set -euo pipefail; cd "$(dirname "$0")"
export JAVA_HOME="${JAVA_HOME:-$HOME/Library/Android/jdk17/Contents/Home}"; J="$JAVA_HOME/bin"; O=build/tests; P=src/pt/display/tablet
rm -rf $O; mkdir -p $O; "$J/javac" -nowarn -encoding UTF-8 -d $O $P/{Outfit,Parse,Motion,Imap}.java test/pt/display/tablet/*.java
"$J/java" -Dfile.encoding=UTF-8 -cp $O pt.display.tablet.Tests; "$J/java" -Dfile.encoding=UTF-8 -cp $O pt.display.tablet.MailTests
