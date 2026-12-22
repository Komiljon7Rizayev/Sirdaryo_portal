cd "$(dirname "$0")"; seq 0 96 1145 | xargs -P 4 -I{} sh -c 'e=$(( {}+96 )); [ $e -gt 1146 ] && e=1146; node shot.js run {} $e > log_{}.txt 2>&1; echo "{} exit $?"'
