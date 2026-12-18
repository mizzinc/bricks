#!/usr/bin/env bash
# lint-theme.sh — gate for theme code changes (PHP, ACF JSON, CSS, JS).
# Usage: lint-theme.sh [base-ref]   (default: origin/main) — lints files changed vs base.
# Exit 1 on errors. Warnings are for the reviewer.
set -uo pipefail
BASE="${1:-origin/main}"
HERE="$(cd "$(dirname "$0")" && pwd)"
ERR=0; WARN=0
err(){ echo "✗ $*"; ERR=$((ERR+1)); }
warn(){ echo "⚠ $*"; WARN=$((WARN+1)); }

mapfile -t FILES < <(git diff --name-only --diff-filter=ACMR "$BASE"...HEAD 2>/dev/null; git diff --name-only --diff-filter=ACMR; git ls-files --others --exclude-standard)
mapfile -t FILES < <(printf '%s\n' "${FILES[@]}" | sort -u | grep -v '^$')
[ ${#FILES[@]} -eq 0 ] && { echo "no changed files"; exit 0; }

for f in "${FILES[@]}"; do
  [ -f "$f" ] || continue
  case "$f" in
    *.php)
      if command -v php >/dev/null; then php -l "$f" >/dev/null 2>&1 || err "$f: php syntax — $(php -l "$f" 2>&1 | head -1)"; else warn "php not installed — syntax not checked ($f)"; fi
      # added lines only
      ADDED=$(git diff -U0 "$BASE" -- "$f" 2>/dev/null | grep '^+[^+]' || cat "$f")
      while read -r l; do [ -n "$l" ] && warn "$f: unescaped echo? $l"; done < <(echo "$ADDED" | grep -nE 'echo[^;]*\$[a-zA-Z_]' | grep -vE 'esc_(html|attr|url|js|textarea)|wp_kses|absint|intval|wc_price|wp_json_encode|do_shortcode')
      while read -r l; do [ -n "$l" ] && err "$f: unsanitised input $l"; done < <(echo "$ADDED" | grep -nE '\$_(GET|POST|REQUEST|COOKIE)\[' | grep -vE 'sanitize_|absint|intval|wp_unslash|isset|empty')
      echo "$ADDED" | grep -nE '\(array\)\s*\$' >/dev/null && warn "$f: (array) cast in a filter — make sure the allowlist filter returns an array and names are added to the existing filter, not a new one"
      while read -r fn; do
        [ -z "$fn" ] && continue
        n=$(git grep -cE "function $fn\b" -- '*.php' | awk -F: '{s+=$2} END{print s+0}')
        [ "$n" -gt 1 ] && err "$f: $fn defined $n times"
      done < <(echo "$ADDED" | grep -oE 'function\s+bt_[a-z_0-9]+' | awk '{print $2}')
      grep -qE '^\s*\};\s*$' "$f" && warn "$f: stray '};' at statement level?"
      echo "$ADDED" | grep -nE 'error_log|var_dump|print_r\(' >/dev/null && warn "$f: debug output left in"
      ;;
    *acf-json/*.json)
      node -e "const d=require('./$f'); if(!d.location||!d.location.length){console.log('✗ $f: ACF group has no location rule');process.exit(1)} if(!d.key||!/^group_/.test(d.key)){console.log('✗ $f: bad group key');process.exit(1)}" || ERR=$((ERR+1))
      ;;
    *.css)
      node "$HERE/lint-brief.js" "$f" ${BT_TOKENS:+--tokens "$BT_TOKENS"} || ERR=$((ERR+1))
      ;;
    *.js)
      node --check "$f" 2>/dev/null || err "$f: JS syntax"
      ;;
  esac
done
echo
echo "theme lint: $ERR error(s), $WARN warning(s)"
exit $(( ERR > 0 ))
