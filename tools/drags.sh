#!/bin/zsh
# usage: drags.sh <outdir> <prefix> <label> <resetX:resetY> <name:x:y> ...   (device points)
OUT=$1; PFX=$2; LABEL=$3; R=$4; shift 4
U=E203D3F7-1E73-4B58-A9AE-9C889E1E6DCA
T=/private/tmp/claude-501/-Users-admin/a57dc66e-8ae0-463f-aa41-5c51933e50fb/scratchpad/tools/simtouch
LOG=$OUT/log.txt
mx() { printf '%.0f' $((556 + 0.736 * $1)); }
my() { printf '%.0f' $((172 + 0.736 * $1)); }
shot() { xcrun simctl io $U screenshot --type=png "$OUT/$1.png" >/dev/null 2>&1; }
RX=$(mx ${R%%:*}); RY=$(my ${R#*:})
n=0
for spec in "$@"; do
  name=${spec%%:*}; rest=${spec#*:}; x=${rest%%:*}; y=${rest#*:}
  X=$(mx $x); Y0=$(my $y); Y1=$(my $((y-90)))
  for kind in quick-1 quick-2 slow-1 slow-2 held-1 held-2; do
    n=$((n+1))
    case $kind in
      quick-*) $T drag $X $Y0 $X $Y1 300 0 ;;
      slow-*)  $T drag $X $Y0 $X $Y1 700 0 ;;
      held-*)  $T drag $X $Y0 $X $Y1 400 400 ;;
    esac
    sleep 1.0
    f=$(printf '%s-%02d-%s-%s' $PFX $n $name $kind)
    shot $f
    case ${kind%-*} in quick) d="quick (90 pt over 300 ms)";; slow) d="slow (90 pt over 700 ms)";; held) d="held (400 ms still, then 90 pt over 400 ms)";; esac
    echo "$(date +%H:%M:%S) $LABEL: $d drag up starting on $name (device x=$x y=$y) -> $f.png" >> $LOG
    $T tap $RX $RY; sleep 0.8
  done
done
