#!/usr/bin/env bash
# Tests test/smoke/aggiemap/run-local.sh's reading of its command line, so a tier, `one` or a Playwright option cannot be
# dropped without this failing (#3967), and what it copies into the volume from a checkout with uncommitted work. No
# Docker, no network; runs in a second:
#
#   bash scripts/run-local.test.sh
set -uo pipefail

cd "$(git rev-parse --show-toplevel)"
# shellcheck source=../test/smoke/aggiemap/run-local.sh
. test/smoke/aggiemap/run-local.sh

failed=0
# <name> <expected> <actual>
expect() {
  if [ "$2" = "$3" ]; then
    echo "ok   $1"
  else
    echo "FAIL $1"
    echo "     expected: $2"
    echo "     actual:   $3"
    failed=1
  fi
}

# <expected tier> <expected Playwright arguments, one string> <command line...>
case_args() {
  local want_tier="$1" want_args="$2"
  shift 2
  smoke_args "$@" >/dev/null
  expect "$* -> tier" "$want_tier" "$tier"
  expect "$* -> arguments" "$want_args" "${pw_args[*]-}"
}

case_args release '' development
case_args release '' production release
case_args quick '' development quick
case_args full '' production full
case_args release '-x' development release -x
case_args release '--grep gameday' local --grep gameday
case_args release '' local-production
case_args one 'test/smoke/aggiemap/legend.spec.ts --no-deps' development one legend.spec.ts
case_args one 'test/smoke/aggiemap/legend.spec.ts --no-deps -x' production one test/smoke/aggiemap/legend.spec.ts -x
case_args one '--grep a layer \(hidden\) is listed\. --no-deps' development one 'a layer (hidden) is listed.'

smoke_args staging >/dev/null 2>&1
expect 'an unknown environment is refused' 2 "$?"
smoke_args development one >/dev/null 2>&1
expect 'one with nothing to run is refused' 2 "$?"

# A fourth run at once: all three clones' containers running, so it is refused, saying why, rather than sharing one.
docker() { [ "$1" = inspect ] && echo running; }
volume_out="$(smoke_volume 2>&1)"
expect 'a fourth run is refused' 1 "$?"
case "$volume_out" in *'Three smoke runs are already going'*) said=yes ;; *) said=no ;; esac
expect 'the refusal says why' yes "$said"
docker() { return 1; }
expect 'a free clone is taken' tamu-js-smoke-src-1 "$(smoke_volume)"
unset -f docker

# What a run copies over the clone: an edited file, an added one, an untracked one, and a deleted one as -<path>.
repo="$(mktemp -d)"
trap 'rm -rf "$repo"' EXIT
(
  cd "$repo" || exit 1
  git init -q && git config core.autocrlf false && git config user.email t@t && git config user.name t
  printf 'node_modules/\n' >.gitignore
  echo a >kept.txt && echo b >edited.txt && echo c >deleted.txt && git add . && git commit -qm base
  echo changed >edited.txt && rm deleted.txt && echo new >added.txt && git add added.txt
  mkdir -p sub node_modules && echo u >sub/untracked.txt && echo ignored >node_modules/x
  smoke_changes | LC_ALL=C sort | paste -sd ' ' -
) >"$repo.out"
expect 'the changes copied over the clone' '-deleted.txt added.txt edited.txt sub/untracked.txt' "$(cat "$repo.out")"
rm -f "$repo.out"

exit "$failed"
