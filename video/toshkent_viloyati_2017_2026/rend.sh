cd "$(dirname "$0")"; seq 0 129 1544 | xargs -P 4 -I{} sh -c 'e=$(( {}+129 )); [ $e -gt 1545 ] && e=1545; node shot.js run {} $e > log_{}.txt 2>&1; echo "{} exit $?"'
