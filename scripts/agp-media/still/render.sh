#!/usr/bin/env bash
# Renders every still life and saves WebP files for the site. Needs Blender 5.3 and ffmpeg.
# Usage: bash render.sh <work dir> [scene ...]
set -e
cd "$(dirname "$0")"
work=$1; shift
blender="C:/Program Files/Blender Foundation/Blender 5.3/blender.exe"
public=../../../public/agp
out=$public/still
mkdir -p "$work" "$out"
lock() { # the phone's lock screen, from lock.html
  shell=$(cygpath -u "$LOCALAPPDATA")/ms-playwright; shell=$(printf '%s\n' "$shell"/chromium_headless_shell*/chrome-headless-shell-win64/chrome-headless-shell.exe | tail -1)
  "$shell" --window-size=660,1430 --virtual-time-budget=6000 --screenshot="$(cygpath -w "$work")\\lock.png" "file:///$(cygpath -m "$PWD")/lock.html" > /dev/null 2>&1
}
png() { ffmpeg -v error -y -i "$public/$1.webp" "$work/$2.png"; }
shot() { # scene width height samples screen
  "$blender" -b --factory-startup -P scene.py -- "$1" "$work/$1-render.png" "$2" "$3" "$4" "$work/$5.png" > "$work/$1.log" 2>&1
  ffmpeg -v error -y -i "$work/$1-render.png" -c:v libwebp -quality 84 "$out/$1.webp"
  echo "$1 done"
}
for s in "${@:-hero hero-tall hospital school office travel property salon untouch janshakti}"; do for scene in $s; do
  case $scene in
    hero) lock; shot hero 2400 1500 110 lock ;;
    hero-tall) lock; shot hero-tall 1320 2252 90 lock ;;
    hospital) png cards/clinic clinic; shot hospital 960 1200 80 clinic ;;
    school) png cards/school school; shot school 960 1200 80 school ;;
    office) png cards/invoice invoice; shot office 960 1200 80 invoice ;;
    travel) png cards/travel travel; shot travel 960 1200 80 travel ;;
    property) png cards/property property; shot property 960 1200 80 property ;;
    salon) png cards/salon salon; shot salon 960 1200 80 salon ;;
    untouch) for f in stats inbox needs; do png work/untouch-$f untouch-$f; done; shot untouch 2000 1125 90 untouch-stats ;;
    janshakti) ffmpeg -v error -y -i $public/work/janshakti-epaper.webp -vf "scale=2100:-1:flags=lanczos,curves=all='0/0 .5/.3 .9/.82 1/1'" "$work/janshakti-epaper.png"; shot janshakti 2000 1250 90 janshakti-epaper ;;
  esac
done; done
