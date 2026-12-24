# sheet.sh video keluar.jpg mulai akhir fps kolom : contact sheet dengan jarak rapat untuk memeriksa gerak
ffmpeg -y -loglevel error -ss $3 -to $4 -i $1 -vf "fps=$5,scale=216:-1,tile=$6" -frames:v 1 -q:v 3 $2
