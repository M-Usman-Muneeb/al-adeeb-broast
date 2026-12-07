#!/usr/bin/env bash
# Download the OFL font sources used by glyph-masks.py and the Phase 5 swap test into scripts/assets/fonts/ (gitignored).
# Plain public GitHub raw URLs, no auth, no spoofed headers. Log: docs/qa/fetch-fonts.log
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p fonts ../../docs/qa
{
  curl -fsSL -o fonts/BigShouldersDisplay-VF.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/bigshouldersdisplay/BigShouldersDisplay%5Bwght%5D.ttf"
  curl -fsSL -o fonts/Anton-Regular.ttf "https://raw.githubusercontent.com/google/fonts/main/ofl/anton/Anton-Regular.ttf"
  ls -l fonts
} 2>&1 | tee ../../docs/qa/fetch-fonts.log
