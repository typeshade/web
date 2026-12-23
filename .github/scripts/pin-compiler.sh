#!/usr/bin/env bash
# The git and GitHub half of .github/workflows/pin-compiler.yml. Tested against scratch
# repositories by pin-compiler.test.mjs.
#
#   prepare         choose the pin branch and put the work tree on it, at the compiler's main
#   publish         commit, push, and open or refresh the pull request
#   mark-done       record on the pull request that the whole run for this pin succeeded
#   report-failure  open or update the one issue that says the pin is not moving
#   report-success  close that issue
#
# Rules. An open pin pull request is only added to: main is merged into it, nothing is rebased
# or force-pushed. The regression catalog files are generated, so they are always rebuilt from
# main's copy and a conflict in them never stops a run. A branch with no open pull request is
# restarted from main, unless it holds a person's commits that no merged pull request took in.
set -euo pipefail

PIN_BRANCH=pin/compiler
SUBMODULE=apps/typeshade/vendor/shader-dsl
CATALOG=apps/typeshade/src/lib/benchmarks/regression-catalog.json
CATALOGS=apps/typeshade/src/lib/benchmarks/regression-catalogs.json
ARTIFACTS=apps/typeshade/public/benchmarks/artifacts
BOT_NAME='github-actions[bot]'
BOT_EMAIL='41898282+github-actions[bot]@users.noreply.github.com'
BLOCKED_MARKER='<!-- pin-compiler:blocked -->'
ISSUE_TITLE='pin-compiler: the compiler pin is not moving'

output() { echo "$1=$2" >> "${GITHUB_OUTPUT:-/dev/stdout}"; }

# The checkout keeps no credential: only the commands that talk to origin get the token.
remote_git() {
  git -c core.hooksPath=/dev/null -c credential.helper= \
    -c 'credential.helper=!gh auth git-credential' "$@"
}

# Commits in the range that the workflow did not make.
people_commits() {
  git log --format='%h%x09%ae%x09%ce%x09%an' "$1" |
    awk -F '\t' -v bot="$BOT_EMAIL" '$2 != bot || $3 != bot { print $1 " (" $4 ")" }'
}

# "<number><TAB><branch>" of the newest open pin pull request of this repository, or nothing.
open_pin_pr() {
  gh pr list --state open --base main --limit 200 \
    --json number,headRefName,isCrossRepository |
    jq -r --arg branch "$PIN_BRANCH" '
      [ .[] | select(.isCrossRepository | not)
        | select(.headRefName == $branch
            or (.headRefName | test("^" + $branch + "-[0-9a-f]{7,40}$"))) ]
      | sort_by(.number) | last // empty | "\(.number)\t\(.headRefName)"'
}

done_marker() { echo "<!-- pin-compiler:done $1 -->"; }

# One comment on the pull request, rewritten in place, so a blocked week is one comment.
blocked_comment_id() {
  gh api "repos/{owner}/{repo}/issues/$1/comments?per_page=100" |
    jq -r --arg marker "$BLOCKED_MARKER" '
      [ .[] | select(.user.login == "github-actions[bot]")
        | select(.body | startswith($marker)) ] | last // empty | .id'
}

say_on_pr() {
  local pr=$1 body=$2 id
  id=$(blocked_comment_id "$pr")
  if [ -n "$id" ]; then
    gh api -X PATCH "repos/{owner}/{repo}/issues/comments/$id" -f body="$body" > /dev/null
  else
    gh api -X POST "repos/{owner}/{repo}/issues/$pr/comments" -f body="$body" > /dev/null
  fi
}

# Merge origin/main into the open pin branch. Conflicts in the pin and in generated files are
# settled with main's copy (both are written again afterwards); any other conflict is a
# person's to resolve.
merge_main() {
  local branch=$1 pr=$2 base=$3 others=() path
  if ! git merge --quiet --no-ff --no-commit origin/main > /dev/null 2>&1; then
    git rev-parse --quiet --verify MERGE_HEAD > /dev/null ||
      { echo "git merge origin/main failed before it started" >&2; return 1; }
    while IFS= read -r path; do
      case "$path" in
        "$SUBMODULE") git update-index --cacheinfo "160000,$base,$SUBMODULE" ;;
        "$CATALOG" | "$CATALOGS")
          git checkout --quiet origin/main -- "$path" ;;
        *) others+=("$path") ;;
      esac
    done < <(git diff --name-only --diff-filter=U)
    if [ "${#others[@]}" -gt 0 ]; then
      git merge --abort
      say_on_pr "$pr" "$BLOCKED_MARKER
The compiler pin on this branch is not moving: \`main\` no longer merges into \`$branch\`.

Conflicting files:
$(printf -- '- `%s`\n' "${others[@]}")

Merge \`main\` into the branch and resolve them, or close this pull request and the next run starts a new one from \`main\`. Run: ${RUN_URL:-unknown}"
      output reported true
      echo "Conflicts that need a person: ${others[*]}" >&2
      return 1
    fi
  fi
  if git rev-parse --quiet --verify MERGE_HEAD > /dev/null; then
    git commit --quiet -m "Merge main into $branch"
  fi
}

prepare() {
  git config user.name "$BOT_NAME"
  git config user.email "$BOT_EMAIL"
  remote_git fetch --quiet --no-recurse-submodules origin '+refs/heads/main:refs/remotes/origin/main'
  git -C "$SUBMODULE" fetch --quiet origin main
  local new base old found pr='' branch="$PIN_BRANCH" lease='' open=false conflicted=false
  new=$(git -C "$SUBMODULE" rev-parse FETCH_HEAD)
  base=$(git rev-parse "origin/main:$SUBMODULE")
  found=$(open_pin_pr)

  if [ -n "$found" ]; then
    open=true
    pr=${found%%$'\t'*}
    branch=${found#*$'\t'}
    remote_git fetch --quiet --no-recurse-submodules origin "+refs/heads/$branch:refs/remotes/origin/$branch"
    git switch --quiet -C "$branch" "origin/$branch"
    old=$(git rev-parse "HEAD:$SUBMODULE")
    git merge-tree --write-tree HEAD origin/main > /dev/null 2>&1 || conflicted=true
    # The pin being there is not proof that the run finished: a failed edit, CI dispatch or
    # catalog build leaves no mark, and the next run does that pin again.
    local finished=false
    if [ "$old" = "$new" ] && [ "$conflicted" = false ] &&
      gh api "repos/{owner}/{repo}/pulls/$pr" | jq -r '.body // ""' |
      grep -qF -- "$(done_marker "$new")"; then
      finished=true
    fi
    if [ "$new" = "$base" ] || [ "$finished" = true ]; then
      echo "Pull request #$pr needs no new pin ($new); nothing to do."
      output changed false
      return 0
    fi
    merge_main "$branch" "$pr" "$base"
  else
    if [ "$new" = "$base" ]; then
      echo "The TypeShade compiler pin is current ($base); nothing to do."
      output changed false
      return 0
    fi
    lease=$(remote_git ls-remote origin "refs/heads/$branch" | cut -f1)
    if [ -n "$lease" ] && holds_unmerged_work "$branch" "$lease"; then
      echo "::warning::$branch holds a person's commits and has no open pull request; leaving it."
      branch="$PIN_BRANCH-${new:0:7}"
      lease=$(remote_git ls-remote origin "refs/heads/$branch" | cut -f1)
      if [ -n "$lease" ] && holds_unmerged_work "$branch" "$lease"; then
        echo "$branch also holds a person's commits. Open a pull request for it, or delete it." >&2
        return 1
      fi
    fi
    git switch --quiet --no-track -C "$branch" origin/main
  fi

  # Start the generated files again from main, so the pull request holds one comparison:
  # main's pin against the new one.
  git checkout --quiet origin/main -- "$CATALOG" "$CATALOGS"
  git diff --cached --name-only --diff-filter=A origin/main -- "$ARTIFACTS" |
    while IFS= read -r path; do git rm --quiet --force -- "$path"; done
  git submodule update --quiet -- "$SUBMODULE"
  git -C "$SUBMODULE" checkout --quiet "$new"

  output changed true
  output base "$base"
  output new "$new"
  output short "${new:0:7}"
  output open "$open"
  output branch "$branch"
  output pr "$pr"
  output lease "$lease"
}

# True when the remote branch has a person's commits that are neither in main nor the head of a
# merged pull request (a squash merge leaves the commits outside main).
holds_unmerged_work() {
  local branch=$1 head=$2 people
  # Callers test the result, which turns `set -e` off in here: an error must stop the run, or a
  # branch that could not be read would count as holding nothing and be overwritten.
  remote_git fetch --quiet --no-recurse-submodules origin "+refs/heads/$branch:refs/remotes/origin/$branch" ||
    exit 1
  people=$(people_commits "origin/main..$head") || exit 1
  [ -n "$people" ] || return 1
  ! gh pr list --state merged --head "$branch" --limit 100 --json headRefOid |
    jq -e --arg head "$head" 'any(.[]; .headRefOid == $head)' > /dev/null
}

# Env: BRANCH, SHORT, OPEN, PR, LEASE, BODY_FILE.
publish() {
  local title="site: pin the compiler at $SHORT"
  git add -- "$SUBMODULE" "$CATALOG" "$CATALOGS"
  if [ -d "$ARTIFACTS" ]; then git add -- "$ARTIFACTS"; fi
  # The compiler's TypeScript, which the install step moves with the pin.
  local file
  for file in apps/typeshade/vendor/package.json pnpm-lock.yaml; do
    if [ -f "$file" ]; then git add -- "$file"; fi
  done
  git diff --cached --quiet || git -c core.hooksPath=/dev/null commit --quiet -m "$title"
  if [ "$OPEN" = true ]; then
    # A plain push: if someone pushed since prepare, this fails and the next run takes it in.
    remote_git push --quiet origin "HEAD:refs/heads/$BRANCH"
    gh pr edit "$PR" --title "$title" --body-file "$BODY_FILE"
    local id
    id=$(blocked_comment_id "$PR")
    if [ -n "$id" ]; then
      gh api -X PATCH "repos/{owner}/{repo}/issues/comments/$id" \
        -f body="$BLOCKED_MARKER
Resolved: the branch moves again." > /dev/null
    fi
  else
    remote_git push --quiet --force-with-lease="refs/heads/$BRANCH:$LEASE" \
      origin "HEAD:refs/heads/$BRANCH"
    gh pr create --head "$BRANCH" --base main --title "$title" --body-file "$BODY_FILE"
  fi
}

# Env: NEW, BODY_FILE. The last step of a run, after the CI dispatch.
mark_done() {
  local found
  found=$(open_pin_pr)
  [ -n "$found" ] || return 0
  printf '\n%s\n' "$(done_marker "$NEW")" >> "$BODY_FILE"
  gh pr edit "${found%%$'\t'*}" --body-file "$BODY_FILE"
}

failure_issue() {
  gh api "repos/{owner}/{repo}/issues?state=open&creator=github-actions%5Bbot%5D&per_page=100" |
    jq -r --arg title "$ISSUE_TITLE" '
      [ .[] | select(.pull_request | not) | select(.title == $title) ]
      | last // empty | .number'
}

report_failure() {
  local issue body
  body="The last \`pin-compiler\` run did not open or refresh a pin pull request.

Run: ${RUN_URL:-unknown}

The failed step and its log are on that page. This issue is rewritten by each failed run and closes itself after a run that succeeds."
  issue=$(failure_issue)
  if [ -n "$issue" ]; then
    gh api -X PATCH "repos/{owner}/{repo}/issues/$issue" -f body="$body" > /dev/null
  else
    gh api -X POST "repos/{owner}/{repo}/issues" -f title="$ISSUE_TITLE" -f body="$body" > /dev/null
  fi
}

report_success() {
  local issue
  issue=$(failure_issue)
  [ -n "$issue" ] || return 0
  gh api -X POST "repos/{owner}/{repo}/issues/$issue/comments" \
    -f body="This run succeeded: ${RUN_URL:-unknown}" > /dev/null
  gh api -X PATCH "repos/{owner}/{repo}/issues/$issue" -f state=closed > /dev/null
}

case "${1:-}" in
  prepare) prepare ;;
  publish) publish ;;
  mark-done) mark_done ;;
  report-failure) report_failure ;;
  report-success) report_success ;;
  *) echo "usage: $0 prepare|publish|mark-done|report-failure|report-success" >&2; exit 2 ;;
esac
