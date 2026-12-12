#!/usr/bin/env bash
# Install the upstream style-consistency-ai skills (PolyForm Noncommercial 1.0.0)
# into this repo for local, noncommercial evaluation.
#
# The upstream skills are NOT committed here: the license is noncommercial-only and this
# repository is public. Read the license before you use the output commercially.
set -euo pipefail

DEST=".claude/skills/style-consistency-upstream"
REPO="https://github.com/GenielabsOpenSource/style-consistency-ai.git"

if [ -d "$DEST/.git" ]; then
  git -C "$DEST" pull --ff-only
else
  git clone --depth 1 "$REPO" "$DEST"
fi

cat <<'EOF'

Installed to .claude/skills/style-consistency-upstream (git-ignored).

Skills: character-consistency, model-integration, and the object/background/video placeholders.
License: PolyForm Noncommercial 1.0.0 - noncommercial purposes only.
Monetized output (YouTube/TikTok ads, affiliate links) is outside that grant; get a commercial
license from the authors before relying on these skills for paid work.
EOF
