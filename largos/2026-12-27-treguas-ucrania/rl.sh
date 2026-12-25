cd /tmp/claude-0/s/018640148881/scratchpad/largo-ucrania; rm -rf frames; mkdir frames
D=494.62; a=$(python3 -c "print(round($D/3,4))"); b=$(python3 -c "print(round(2*$D/3,4))")
PORT=8791 node render.js 0 $a 0.0333333 frames > q1.log 2>&1 & PORT=8792 node render.js $a $b 0.0333333 frames > q2.log 2>&1 & PORT=8793 node render.js $b $D 0.0333333 frames > q3.log 2>&1 & wait
ffmpeg -y -loglevel error -framerate 30 -i frames/%05d.jpg -i mezcla.wav -c:v libx264 -preset medium -crf 19 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 192k -af loudnorm=I=-14:TP=-1.5:LRA=11 -t $D /home/user/tratadocero-reels/2026-12-27-largo-treguas-ucrania.mp4
echo "done $(ls frames | wc -l)"
