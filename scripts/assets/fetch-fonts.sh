#!/usr/bin/env bash
# Download the OFL font sources used by glyph-masks.py and the Phase 5 swap test into scripts/assets/fonts/ (gitignored).
# Plain public GitHub raw URLs, no auth, no spoofed headers. Log: docs/qa/fetch-fonts.log
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p fonts ../../docs/qa
{
  curl -fsSL -o fonts/BigShouldersDisplay-VF.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/bigshouldersdisplay/BigShouldersDisplay%5Bwght%5D.ttf"
  curl -fsSL -o fonts/Anton-Regular.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/anton/Anton-Regular.ttf"
  # body-face candidates (scripts/qa/body-font-test.mjs)
  for f in instrumentsans/InstrumentSans%5Bwdth%2Cwght%5D schibstedgrotesk/SchibstedGrotesk%5Bwght%5D hankengrotesk/HankenGrotesk%5Bwght%5D familjengrotesk/FamiljenGrotesk%5Bwght%5D; do
    n=${f#*/}; curl -fsSL -o "fonts/${n%%\%5B*}-VF.ttf" "https://raw.githubusercontent.com/google/fonts/main/ofl/$f.ttf"
  done
  ls -l fonts
} 2>&1 | tee ../../docs/qa/fetch-fonts.log
