#!/usr/bin/env bash
# Runs the AggieMap smoke suite from a workstation, in the Playwright container, with the same
# per-environment settings as the scheduled workflow (environments.json in this folder).
#
#   test/smoke/aggiemap/run-local.sh development   # dev.aggiemap.tamu.edu
#   test/smoke/aggiemap/run-local.sh production    # aggiemap.tamu.edu
#   test/smoke/aggiemap/run-local.sh local         # a dev server running in the aggiemap-dev container
#   test/smoke/aggiemap/run-local.sh local-production
#                                     # the same dev server as production renders it: 127.0.0.1 is not
#                                     # a dev host, so development-only features are hidden
#
# A tier may follow the environment (#1717). The README says when each is run and when it must not be:
#
#   test/smoke/aggiemap/run-local.sh development quick     # a fixed core, plus what changed since the
#                                                          # last dev-* tag; clears a dev release
#   test/smoke/aggiemap/run-local.sh development release   # every map once; clears production (default)
#   test/smoke/aggiemap/run-local.sh development full      # everything, as the nightly GitHub run does
#   test/smoke/aggiemap/run-local.sh development one legend.spec.ts
#   test/smoke/aggiemap/run-local.sh development one "a layer that loads hidden is listed once it is switched on"
#                                                          # one spec file, or every test whose name contains
#                                                          # the text (matched literally, not as a pattern)
#
# quick compares this checkout with the newest dev-* tag (prod-* for production), so the checkout must
# be at the commit that was built. AGGIEMAP_SMOKE_BASE names another base. It prints what it chose and
# which changed files it could not map to a test; test/smoke/aggiemap/scope.ts decides.
#
# Anything after that is passed to `playwright test`, e.g. `--grep "gameday"`.
#
# A run continues through every test when one fails, by default. `-x` stops it at the first test that fails
# for good, after its retries (a test that passes on a retry does not stop it):
#
#   test/smoke/aggiemap/run-local.sh development release -x
#
# A release run opens one route per map in framing.spec.ts (#1426); full opens all of them.
# Needs only Docker and bash (Git Bash on Windows); Node runs inside the container. The first run
# downloads the Playwright image, about 2 GB.
#
# The checkout's node_modules is not used, so a checkout or worktree without an install can run the
# suite (#1459). The suite needs two packages: @playwright/test and pngjs (esri-loader until #1844). They live in
# the Docker volume tamu-js-smoke-nm, mounted over /work/node_modules, at the versions package-lock.json
# records. The first run installs them, in a few seconds, and so does any run after those versions
# change. Docker leaves an empty node_modules folder in a checkout that had none.
#
# The suite runs from a clone in a Docker volume, not from the checkout (#3967). Bind-mounted, every file the suite
# read crossed Docker's file sharing from the Windows drive, and collection - which scans the repository - failed
# with ENOMEM on a third of all starts, and once on 13 of 15. It is the fault scripts/check-in-volume.sh exists for,
# and the same remedy: that script's mount of the main checkout read-only at /src (a worktree's .git points at a
# Windows path the container cannot follow), its fetch into a clone kept in a volume, and its container_free to keep
# two runs out of one volume. Each read of the share still left is tried up to five times, not twice as there, because
# two runs starting at once failed the same read twice in a row. Each run:
#   - takes the first free volume of tamu-js-smoke-src-1, -2 and -3, so up to three runs can go at once, each in its
#     own clone; a fourth waits for none and stops, saying so;
#   - fetches this checkout's commit into it, then copies over it this checkout's uncommitted edits, added files and
#     deletions, read from the checkout one file each, so a spec being proven red runs as it is on disk;
#   - copies back what the suite writes into the checkout: test-results/ (traces and screenshots of failures), and
#     framing-baseline.json when UPDATE_FRAMING_BASELINE=1.
# local and local-production are unchanged by this: the container still joins the dev server's network.
#
# With BUILD_TIMES_RECORD=1, a run writes a small file into docs/build-times/runs/ in this checkout
# (scripts/run-times.sh, #1593): when it started, in US Central, the machine (BUILD_TIMES_MACHINE), what
# ran, Playwright's totals and the elapsed time. Use it when measuring something; it is off otherwise.
# Reads the command line: <environment> [quick|release|full|one <spec or name>] [playwright args...]. Sets
# `env_name`, `tier` and `pw_args`, the arguments Playwright is given; prints the usage and fails on a command it
# cannot run. Run from the top of the checkout, where `one` looks for a spec file. Tested by scripts/run-local.test.sh,
# which sources this file, so a tier cannot be dropped without a test failing.
smoke_args() {
  env_name="${1:-}"
  case "$env_name" in
    development | production | local | local-production) shift ;;
    *)
      echo "usage: $0 development|production|local|local-production [quick|release|full|one <spec file or test name>] [playwright args...]" >&2
      return 2
      ;;
  esac
  tier=release
  case "${1:-}" in
    quick | release | full)
      tier=$1
      shift
      ;;
    one)
      # One spec file or one test, so a single check can be proven red or green without a whole tier.
      local target="${2:-}"
      if [ -z "$target" ]; then
        echo "usage: $0 $env_name one <spec file, e.g. legend.spec.ts, or part of a test's name> [playwright args...]" >&2
        return 2
      fi
      tier=one
      shift 2
      # --no-deps: the heavy tests run after the rest only in a tier (#1716). Without it, Playwright runs every
      # heavy test in the suite after the one spec asked for.
      set -- --no-deps "$@"
      if [ -f "test/smoke/aggiemap/${target##*/}" ] && [[ "$target" == *.spec.ts ]]; then
        set -- "test/smoke/aggiemap/${target##*/}" "$@"
        echo "One spec: test/smoke/aggiemap/${target##*/}"
      else
        # --grep is a regular expression; escape the name so brackets, dots and parentheses in it match themselves.
        set -- --grep "$(printf '%s' "$target" | sed 's/[][\.*^$+?(){}|]/\\&/g')" "$@"
        echo "Every test whose name contains: $target"
      fi
      ;;
  esac
  pw_args=("$@")
}

# Prints the checkout's differences from its commit that the run must see, one per line: each edited, added or
# untracked file that is not ignored, and `-<path>` for each deleted one. Tested by scripts/run-local.test.sh.
smoke_changes() {
  git diff --name-only --diff-filter=d HEAD
  git ls-files -o --exclude-standard
  git diff --name-only --diff-filter=D HEAD | sed 's/^/-/'
}

# Prints the first of the three source volumes no running smoke container is using (removing a stopped leftover of
# that name, as container_free does), or fails when all three are busy.
smoke_volume() {
  local i
  for i in 1 2 3; do
    if container_free "smoke-tamu-js-smoke-src-$i" 2>/dev/null; then
      echo "tamu-js-smoke-src-$i"
      return 0
    fi
  done
  echo "Three smoke runs are already going on this machine (docker ps shows smoke-tamu-js-smoke-src-1 to 3). Wait for one to finish." >&2
  return 1
}

# check-in-volume.sh's container_free (#3406); sourcing it defines it and stops before its own run.
# shellcheck source=../../../scripts/check-in-volume.sh
. "$(git rev-parse --show-toplevel)/scripts/check-in-volume.sh"

[ "${BASH_SOURCE[0]}" = "$0" ] || return 0

set -euo pipefail

cd "$(git rev-parse --show-toplevel)"
smoke_args "$@" || exit 2
set -- ${pw_args[@]+"${pw_args[@]}"}
# shellcheck source=../../../scripts/run-times.sh
. scripts/run-times.sh
started="$(run_times_now)"
SECONDS=0

# The image must match the installed @playwright/test, or its browsers will not be the ones the
# library expects. The container checks that package-lock.json records the same version.
pw_version=$(sed -n 's/.*"@playwright\/test": *"[^0-9]*\([0-9][0-9.]*\)".*/\1/p' package.json)
image="mcr.microsoft.com/playwright:v${pw_version}-noble"

# Git Bash rewrites Unix-looking paths such as /work; Docker Desktop wants a Windows path to mount.
export MSYS_NO_PATHCONV=1
mount=$(pwd -W 2>/dev/null || pwd)

# A local run shares the dev server container's network so the browser reaches it on localhost,
# which is the address the Angular dev server and the dining API's CORS allowlist accept. See the
# README's local section.
network_args=()
if [ "$env_name" = local ] || [ "$env_name" = local-production ]; then
  if ! docker ps --format '{{.Names}}' | grep -qx aggiemap-dev; then
    echo "No aggiemap-dev container is running. Start the dev server first (GETTING_STARTED.md, Path 5)." >&2
    exit 1
  fi
  network_args=(--network container:aggiemap-dev)
fi

volume=tamu-js-smoke-nm
main=$(cd "$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")" && { pwd -W 2>/dev/null || pwd; })
source_volume=$(smoke_volume) || exit 1
changes=$(smoke_changes)

if [ "$tier" = full ]; then
  export AGGIEMAP_SMOKE_FRAMING=full
fi

if [ "$tier" = quick ]; then
  tags='refs/tags/dev-*'
  if [ "$env_name" = production ]; then tags='refs/tags/prod-*'; fi
  base=${AGGIEMAP_SMOKE_BASE:-$(git for-each-ref --count=1 --sort=-creatordate --format='%(refname:short)' "$tags")}
  if ! git rev-parse --verify --quiet "$base^{commit}" >/dev/null; then
    echo "The quick tier needs a base to compare with, and '$base' is not one. Fetch the tags, or set AGGIEMAP_SMOKE_BASE." >&2
    exit 2
  fi
  echo "Quick tier: what changed between $base and $(git rev-parse --short HEAD)"
  export AGGIEMAP_SMOKE_TIER=quick
  AGGIEMAP_SMOKE_CHANGED=$(git diff --name-only "$base"...HEAD | paste -sd, -)
  export AGGIEMAP_SMOKE_CHANGED
fi

# Which tracked changes the deployed build predates, from the environment's newest dev-* or prod-* tag, so a check
# that came with one skips as "deploy a newer build" rather than failing as a broken application (#3539). Only for
# the deployed environments: a local dev server serves this checkout, which has every change in it.
case "$env_name" in
  development | production)
    deployed=$(bash scripts/smoke-deployed.sh "$env_name")
    AGGIEMAP_SMOKE_DEPLOYED_TAG=$(printf '%s\n' "$deployed" | sed -n 's/^AGGIEMAP_SMOKE_DEPLOYED_TAG=//p')
    AGGIEMAP_SMOKE_UNDEPLOYED_COMMITS=$(printf '%s\n' "$deployed" | sed -n 's/^AGGIEMAP_SMOKE_UNDEPLOYED_COMMITS=//p')
    if [ -n "$AGGIEMAP_SMOKE_DEPLOYED_TAG" ]; then
      export AGGIEMAP_SMOKE_DEPLOYED_TAG AGGIEMAP_SMOKE_UNDEPLOYED_COMMITS
      echo "Deployed build: $AGGIEMAP_SMOKE_DEPLOYED_TAG; changes it predates: ${AGGIEMAP_SMOKE_UNDEPLOYED_COMMITS:-none}"
    fi
    ;;
esac

echo "Smoke suite: $env_name, $tier tier, $image, from a clone in $source_volume at $(git rev-parse --short HEAD)${changes:+ with $(printf '%s\n' "$changes" | grep -c .) uncommitted change(s)}"

# The container's own script: bring the clone to this checkout's state, run the Node script below, and copy back
# what the suite wrote. POSIX sh, since the Playwright image's sh is dash.
prepare='
set -u
# Every read of the checkout through the share gets five tries, 10 to 40 s apart. Two runs starting at once failed the
# same read twice in a row, five seconds apart, so the one retry check-in-volume.sh allows was not enough here (#3967).
retry() {
  label="$1"; n=1
  shift
  until "$@"; do
    [ "$n" -lt 5 ] || return 1
    echo "=== $label failed (try $n of 5); reading the checkout through Docker file sharing fails now and then, so trying again in $((n * 10)) s (#3967)"
    sleep $((n * 10))
    n=$((n + 1))
  done
}
git config --global --add safe.directory "*"
[ -d .git ] || git init -q
# Only that commit, never its history: the run needs none (quick works out its changes on the host), and a full first
# fetch into an empty clone read the whole history through the share and failed twice in a row with "bad pack header".
retry "fetch $SMOKE_COMMIT from the checkout" git fetch -q --depth=1 /src "$SMOKE_COMMIT" || exit 3
git checkout -q -f --detach FETCH_HEAD && git clean -fdq || exit 3
overlay() {
  printf "%s\n" "$SMOKE_CHANGES" | while IFS= read -r f; do
    case "$f" in
      "") ;;
      -*) rm -f "/work/${f#-}" ;;
      *) mkdir -p "$(dirname "/work/$f")" && cp "/host/$f" "/work/$f" || exit 1 ;;
    esac
  done
}
retry "copy the uncommitted changes" overlay || exit 3
node -e "$SMOKE_NODE" -- "$@"
code=$?
rm -rf /host/test-results
[ ! -d test-results ] || cp -a test-results /host/
[ "${UPDATE_FRAMING_BASELINE:-}" != 1 ] || cp test/smoke/aggiemap/framing-baseline.json /host/test/smoke/aggiemap/
exit "$code"
'
smoke_node='
    const fs = require("fs");

    // Install the two packages into the volume unless it already holds the versions the lock records.
    const lock = require("./package-lock.json").packages;
    const wanted = ["@playwright/test", "pngjs"]
      .map((name) => `${name}@${lock["node_modules/" + name].version}`)
      .join(" ");
    if (!wanted.startsWith(`@playwright/test@${process.env.PW_VERSION} `)) {
      console.error(`The image is Playwright ${process.env.PW_VERSION}, but package-lock.json records ${wanted}.`);
      process.exit(2);
    }
    const stamp = "node_modules/.smoke-packages";
    if (!fs.existsSync(stamp) || fs.readFileSync(stamp, "utf8") !== wanted) {
      console.log(`Installing ${wanted} into the ${process.env.SMOKE_VOLUME} volume`);
      // In an empty folder, so npm does not read the checkout package.json and install all of it.
      const dir = fs.mkdtempSync("/tmp/smoke-");
      const steps = [
        ["npm", ["install", "--no-save", "--no-package-lock", "--no-audit", "--no-fund", ...wanted.split(" ")], dir],
        ["find", ["node_modules", "-mindepth", "1", "-delete"], "/work"],
        ["cp", ["-a", `${dir}/node_modules/.`, "node_modules/"], "/work"]
      ];
      for (const [command, args, cwd] of steps) {
        const step = require("child_process").spawnSync(command, args, { stdio: "inherit", cwd });
        if (step.status !== 0) process.exit(step.status === null ? 1 : step.status);
      }
      fs.writeFileSync(stamp, wanted);
    }

    const settings = require("./test/smoke/aggiemap/environments.json")[process.env.SMOKE_ENV];
    const env = {
      ...process.env,
      AGGIEMAP_SMOKE_BASE_URL: settings.baseUrl,
      AGGIEMAP_SMOKE_ALLOWED_LAYER_FAILURES: settings.allowedLayerFailures.join(",")
    };
    if (settings.gtag) env.AGGIEMAP_EXPECTED_GTAG_ID = settings.gtag;
    const run = require("child_process").spawnSync(
      "npx",
      ["playwright", "test", "--config=playwright.aggiemap-smoke.config.ts", ...process.argv.slice(1)],
      { stdio: "inherit", env }
    );
    process.exit(run.status === null ? 1 : run.status);
'

# The output is copied to a file for Playwright's totals, which go into the run's record.
output="$(mktemp)"
trap 'rm -f "$output"' EXIT
set +e
docker run --rm --name "smoke-$source_volume" ${network_args[@]+"${network_args[@]}"} \
  -v "$source_volume:/work" -v "$volume:/work/node_modules" -v "$main:/src:ro" -v "$mount:/host" -w /work \
  -e SMOKE_COMMIT="$(git rev-parse HEAD)" -e SMOKE_CHANGES="$changes" -e SMOKE_NODE="$smoke_node" \
  -e SMOKE_ENV="$env_name" -e SMOKE_VOLUME="$volume" -e PW_VERSION="$pw_version" -e NPM_CONFIG_UPDATE_NOTIFIER=false -e UPDATE_FRAMING_BASELINE -e AGGIEMAP_SMOKE_TIER -e AGGIEMAP_SMOKE_CHANGED -e AGGIEMAP_SMOKE_BLANK_LOADS \
  -e AGGIEMAP_SMOKE_BASEMAP_LOADS -e AGGIEMAP_SMOKE_BASEMAP_MAX_FAILED_RATE -e AGGIEMAP_SMOKE_DEPLOYED_TAG -e AGGIEMAP_SMOKE_UNDEPLOYED_COMMITS \
  -e AGGIEMAP_SMOKE_FRAMING="${AGGIEMAP_SMOKE_FRAMING:-release}" "$image" \
  sh -c "$prepare" smoke "$@" 2>&1 | tee "$output"
code=${PIPESTATUS[0]}
set -e
run_times_record docs/build-times/runs "$started" smoke \
  "$env_name $tier framing=${AGGIEMAP_SMOKE_FRAMING:-release}${*:+ $*}" "$code" "$(run_times_smoke_summary "$output")" "$SECONDS"
exit "$code"
