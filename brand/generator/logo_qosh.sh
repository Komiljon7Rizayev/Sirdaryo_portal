#!/bin/bash
# Foydalanish: ./logo_qosh.sh kirish.mp4 chiqish.mp4 [oq|toq] [kenglik_ulushi=0.20]
#   oq  = oq yozuv (to'q / sun'iy yo'ldosh fonli videolar uchun)
#   toq = to'q yozuv (och fonli xaritalar uchun)
set -e
IN="$1"; OUT="$2"; V="${3:-oq}"; FR="${4:-0.20}"
D="$(cd "$(dirname "$0")" && pwd)"
ANIM="$D/geotahlil_logo_anim_burchak_${V}.mov"
WH=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$IN"); W=${WH%x*}; H=${WH#*x}
LW=$(python3 -c "print(int($W*$FR)//2*2)")
M=$(python3 -c "print(int(min($W,$H)*0.03))")
ffmpeg -y -loglevel error -i "$IN" -i "$ANIM" -filter_complex \
 "[1:v]scale=${LW}:-1:flags=lanczos,format=yuva420p[lg];[0:v][lg]overlay=W-w-${M}:${M}:eof_action=repeat:format=auto[v]" \
 -map "[v]" -map 0:a? -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart "$OUT"
echo "Tayyor: $OUT  (logo kengligi ${LW}px, chetdan ${M}px)"
