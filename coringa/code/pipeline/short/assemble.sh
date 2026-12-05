cd D:/render/coringa/p260
V="-c:v libx264 -pix_fmt yuv420p -crf 20 -preset veryfast -r 15"
ffmpeg -v error -y -framerate 15 -i hook/element-%03d.jpeg -vf "fade=t=out:st=7.2:d=0.33:color=white" $V a.mp4
ffmpeg -v error -y -framerate 15 -i map/element-%03d.jpeg -vf "fade=t=in:st=0:d=0.33:color=white,fade=t=out:st=10.4:d=0.33:color=white" $V b.mp4
mkdir -p body && i=0; for f in $(ls b0/*.jpeg | sort -V) $(ls b1/*.jpeg | sort -V); do cp "$f" body/$(printf "%05d" $i).jpg; i=$((i+1)); done
ffmpeg -v error -y -framerate 15 -i body/%05d.jpg -vf "fade=t=in:st=0:d=0.33:color=white" $V c.mp4
printf "file a.mp4\nfile b.mp4\nfile c.mp4\n" > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy v.mp4
O=D:/Breeders/out/Coringa-film-260p-v1-2026-11-24.mp4
ffmpeg -v error -y -i v.mp4 -i film_mix.m4a -vf "scale=-2:260:flags=lanczos" -c:v libx264 -crf 22 -preset veryfast -pix_fmt yuv420p -c:a copy -shortest -movflags +faststart $O
ffmpeg -v error -y -i v.mp4 -i film_mix.m4a -c:v copy -c:a copy -shortest -movflags +faststart D:/Breeders/out/Coringa-film-480p-v1-2026-11-24.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 $O
ffmpeg -v error -y -i v.mp4 -vf "fps=1/2.2,scale=96:-1,tile=10x5" -frames:v 1 check.jpg
