#!/bin/bash
# Geotahlil: Instagram videosini brendlash.
# Foydalanish: ./video_brendlash.sh kirish.mp4 chiqish_nomi [logo_boshlanish_s=6]
#  - o'ng yuqori burchakda yarim shaffof panel: animatsion logo + Instagram/LinkedIn/YouTube
#  - oxiriga ovozli outro (Instagram, LinkedIn, YouTube bilan)
#  - natija: <nom>_4x5.mp4 va <nom>_Reels_9x16.mp4
# Kerak: ffmpeg; LOGO_MOV (fonsiz logo animatsiyasi, ProRes 4444) yo'li.
set -e
IN="$1"; OUT="$2"; T0="${3:-6}"
B="$(cd "$(dirname "$0")/.." && pwd)"
LOGO_MOV="${LOGO_MOV:-$B/video/geotahlil_logo_anim_burchak_oq.mov}"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
END=$(python3 -c "print(round($DUR-1.2,2))")
TMP=$(mktemp -d)
ffmpeg -y -loglevel error -i "$IN" -loop 1 -framerate 30 -i "$B/video/overlay/panel_tall.png" -i "$LOGO_MOV" -loop 1 -framerate 30 -i "$B/video/overlay/handles.png" -filter_complex "\
[0:v]scale=1080:1350:force_original_aspect_ratio=increase,crop=1080:1350,fps=30[base];\
[2:v]scale=300:-1:flags=lanczos,format=yuva420p,setpts=PTS+($T0+0.3)/TB[lg];\
[3:v]format=yuva420p,trim=duration=$DUR,fade=in:st=$(python3 -c "print($T0+2.4)"):d=0.6:alpha=1[hd];\
[1:v]format=yuva420p,trim=duration=$DUR[pn];[pn][lg]overlay=16:14:eof_action=repeat[p1];[p1][hd]overlay=20:170[pl];\
[pl]fade=in:st=$T0:d=0.45:alpha=1,fade=out:st=$END:d=0.6:alpha=1[pf];\
[base][pf]overlay=703:45:shortest=1,format=yuv420p[v]" -map "[v]" -map 0:a? -c:v libx264 -crf 16 -preset slow -c:a aac -b:a 192k -ar 44100 "$TMP/m45.mp4"
ffmpeg -y -loglevel error -i "$TMP/m45.mp4" -filter_complex "[0:v]split[a][b];[a]scale=1536:1920,crop=1080:1920,boxblur=40:2,eq=brightness=-0.18:saturation=0.8[bg];[bg][b]overlay=0:(H-h)/2,format=yuv420p[v]" -map "[v]" -map 0:a? -c:v libx264 -crf 17 -preset slow -c:a aac -b:a 192k -ar 44100 "$TMP/m916.mp4"
printf "file '%s'\nfile '%s'\n" "$TMP/m45.mp4" "$B/video/geotahlil_outro_1080x1350.mp4" > "$TMP/a.txt"
printf "file '%s'\nfile '%s'\n" "$TMP/m916.mp4" "$B/video/geotahlil_outro_1080x1920.mp4" > "$TMP/b.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$TMP/a.txt" -c copy -movflags +faststart "${OUT}_4x5.mp4"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$TMP/b.txt" -c copy -movflags +faststart "${OUT}_Reels_9x16.mp4"
rm -rf "$TMP"; echo "Tayyor: ${OUT}_4x5.mp4, ${OUT}_Reels_9x16.mp4"
