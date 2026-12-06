#!/bin/zsh
# Download Hussainabad originals EXACTLY as listed in docs/qa/image-urls.json (no width params,
# default curl headers). Stops at the first 403 / refused connection; no retries.
cd "$(dirname "$0")/../.." || exit 1
LOG=docs/qa/download-originals.log
OUT=public/source/originals
mkdir -p $OUT/hussainabad $OUT/brand
: > $LOG
dl() { # id url destdir
  local id=$1 url=$2 dir=$3 tmp
  tmp=$(mktemp)
  code=$(curl -sS -o "$tmp" -w "%{http_code} %{content_type}" "$url" 2>>$LOG)
  rc=$?
  http=${code%% *}; ctype=${code#* }
  if [[ $rc -ne 0 || "$http" != "200" ]]; then
    echo "STOP $id http=$http rc=$rc $url" | tee -a $LOG; rm -f "$tmp"; exit 2
  fi
  ctype=${ctype%%;*}; case "$ctype" in image/webp) ext=webp;; image/jpeg) ext=jpeg;; image/png) ext=png;; image/avif) ext=avif;; *) echo "STOP $id unexpected type $ctype" | tee -a $LOG; rm -f "$tmp"; exit 3;; esac
  mv "$tmp" "$dir/$id.$ext"
  echo "OK $id $ctype $(stat -f %z "$dir/$id.$ext") bytes $url" >> $LOG
}
while IFS=$'\t' read -r id url; do dl "$id" "$url" $OUT/hussainabad; done < <(python3 -I -c "
import json
d=json.load(open('docs/qa/image-urls.json'))['hussainabad']
for i in d['items']: print(i['id']+'\t'+i['url'])
")
dl logo "$(python3 -I -c "import json;print(json.load(open('docs/qa/image-urls.json'))['hussainabad']['logo'])")" $OUT/brand
echo DONE >> $LOG
