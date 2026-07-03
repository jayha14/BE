#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-${VERCEL_URL:-}}"

if [ -z "$BASE_URL" ]; then
  echo "Usage: ./scripts/smoke-test.sh <vercel-url>"
  echo "Example: ./scripts/smoke-test.sh https://your-project.vercel.app"
  exit 1
fi

BASE_URL="${BASE_URL%/}"

echo "Smoke testing: $BASE_URL"
echo ""

check_status() {
  local label="$1"
  local url="$2"
  local expected="${3:-200}"

  status=$(curl -s -o /dev/null -w "%{http_code}" "$url")
  if [ "$status" = "$expected" ]; then
    echo "[PASS] $label ($status)"
  else
    echo "[FAIL] $label (expected $expected, got $status)"
    exit 1
  fi
}

check_status "Swagger docs" "$BASE_URL/api/docs"
check_status "API health (users list may require auth)" "$BASE_URL/api/v1/users" "401"

echo ""
echo "All smoke checks passed."
