#!/bin/bash
# srv.sh dir port w h [device] : (re)start harness + boot, in background; result in t/<port>.log
cd /tmp/claude-0/s/708461238360/scratchpad/t
[ -f $2.pid ] && kill -9 $(cat $2.pid) 2>/dev/null; sleep .5
setsid nohup node srv.js $1 $2 $3 $4 "$5" >/dev/null 2>&1 & echo $! > $2.pid
rm -f $2.log; sleep 2; (setsid nohup curl -s --noproxy '*' -m 240 --data-binary "const r=await open(${ST:-{\}});return r" http://127.0.0.1:$2/ > $2.tmp 2>&1; mv $2.tmp $2.log) >/dev/null 2>&1 &
