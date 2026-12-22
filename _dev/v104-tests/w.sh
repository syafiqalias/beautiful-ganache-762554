#!/bin/bash
# w.sh port [secs]: wait for boot result
cd /tmp/claude-0/s/708461238360/scratchpad/t; for i in $(seq ${2:-100}); do [ -f $1.log ] && break; sleep .5; done; cat $1.log 2>/dev/null || echo booting
