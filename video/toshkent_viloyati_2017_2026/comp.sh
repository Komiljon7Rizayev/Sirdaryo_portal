# kadrlar + burchak logosi + musiqa + ovozli outro -> Instagram HQ
set -e; cd "$(dirname "$0")"; P=..; OUT=Toshkent_viloyati_9_yil_Geotahlil_Instagram_HQ.mp4
FC="[2:v]scale=224:-1:flags=lanczos,format=yuva444p,setpts=PTS+5.9/TB[lg];[1:v]format=yuva444p,trim=duration=51.5[pn];[pn][lg]overlay=12:(H-h)/2:eof_action=repeat[pl];\
[pl]fade=in:st=5.6:d=0.45:alpha=1,fade=out:st=50.9:d=0.5:alpha=1[pf];[0:v][pf]overlay=804:232:shortest=1,fade=out:st=51.15:d=0.35:color=0x081427,\
scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1,fps=30[a];[4:v]fps=30,scale=1080:1920,format=yuv420p,setsar=1[b];\
[3:a]volume=-1.5dB,aresample=48000,aformat=channel_layouts=stereo[x];[4:a]aresample=48000,aformat=channel_layouts=stereo[y];[a][x][b][y]concat=n=2:v=1:a=1[v][au]"
IN="-framerate 30 -i fr/%05d.png -loop 1 -framerate 30 -i $P/orol_final/panel_small.png -i $P/wordmark/v3/orol/geotahlil_logo_anim_burchak_oq.mov -i snd.wav -i $P/farg/outro_soft.mov"
X="-c:v libx264 -profile:v high -level:v 4.2 -r 30 -preset ${PRE:-medium} -tune film -x264-params aq-mode=3:aq-strength=0.9 -b:v 14M -maxrate 20M -bufsize 30M -g 60 -keyint_min 30 -color_primaries bt709 -color_trc bt709 -colorspace bt709"
ffmpeg -y -loglevel error $IN -filter_complex "$FC;[au]anullsink" -map "[v]" $X -pass 1 -an -f null /dev/null
ffmpeg -y -loglevel error $IN -filter_complex "$FC" -map "[v]" -map "[au]" $X -pass 2 -c:a aac -b:a 320k -ar 48000 -movflags +faststart $OUT
ffprobe -v error -show_entries format=duration,size,bit_rate:stream=codec_name,width,height,r_frame_rate -of compact $OUT
