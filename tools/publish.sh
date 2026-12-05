#!/bin/sh
# Copy files from site/ to the web host, then check that løv.net serves the same bytes.
#   tools/publish.sh index.html en/org.html upload these (paths as in site/) and check them
#   tools/publish.sh                        upload nothing, check every file in site/ against løv.net
# The ssh target (user@host) is in .publish-host, which git ignores: it must never be committed.
set -eu
cd "$(dirname "$0")/.."
ua='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36'
sum() { shasum -a 256 | cut -c1-16; }
# One ssh connection for the whole run: the host shuts the door for a while after a handful of new ones in a row.
opts="-o BatchMode=yes -o ConnectTimeout=15 -o ControlMaster=auto -o ControlPersist=20 -o ControlPath=/tmp/lov-publish-%C"

if [ $# -gt 0 ]; then
  host=$(cat .publish-host)
  for f; do
    [ -f "site/$f" ] || { echo "no such file: site/$f"; exit 1; }
    # The server should hold what main holds; if not, a change is live that main does not have (or this branch was published before).
    if git cat-file -e "origin/main:site/$f" 2>/dev/null; then
      [ "$(ssh $opts "$host" "cat www-lov/$f" | sum)" = "$(git show "origin/main:site/$f" | sum)" ] || echo "note: the server's $f differs from origin/main"
    fi
  done
  ssh $opts "$host" "mkdir -p www-lov/en"
  for f; do scp -q $opts "site/$f" "$host:www-lov/$f"; done # one by one, so en/index.html lands in en/ and not on the front page
  sleep 10
  files="$*"
else
  files=$(cd site && find . -type f | sed 's|^\./||' | sort)
fi

bad=0
web() { curl -s -A "$ua" -H 'Accept: */*' -H 'Accept-Language: nb,en;q=0.8' "https://xn--lv-lka.net/$1?v=$$-$2" | sum; }
for f in $files; do
  here=$(sum < "site/$f")
  case $f in
    .*) there=$(ssh $opts "$(cat .publish-host)" "cat www-lov/$f" | sum) ;; # the web server refuses dot files, so ask the host
    *) there=$(web "$f" 1)
       if [ "$here" != "$there" ] && [ $# -gt 0 ]; then sleep 10; there=$(web "$f" 2); fi ;; # right after a copy the web server can still hand out half a file
  esac
  [ "$here" = "$there" ] && echo "same     $f" || { echo "DIFFERS  $f  local $here  web $there"; bad=1; }
done
exit $bad
