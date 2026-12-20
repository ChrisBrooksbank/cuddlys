#!/usr/bin/env bash
# Run from the project root with the directory containing 0.jpg through 719.jpg.
set -euo pipefail
frames=${1:?Pass a directory of rendered frames}
for i in {0..719}; do test -s "$frames/$i.jpg" || { echo "Missing frame $i" >&2; exit 1; }; done
node film/score.mjs > "$frames/score.raw"
mkdir -p public
# Grade the final frames. Preserve black levels in the shade.
ffmpeg -nostdin -stats -loglevel error -y -framerate 24 -i "$frames/%d.jpg" \
  -f s16le -ar 48000 -ac 2 -i "$frames/score.raw" \
  -filter_complex "[0:v]curves=all='0/0.013 .24/.221 .70/.73 1/.995',fade=t=out:st=29.65:d=0.35,format=yuv420p[v]" \
  -map '[v]' -map 1:a -c:v libx264 -preset veryfast -crf 21 -maxrate 2350k -bufsize 3600k -movflags +faststart \
  -c:a aac -b:a 160k public/perfect-picture.mp4
