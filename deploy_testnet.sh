#!/usr/bin/env bash
set -euo pipefail

# QuestHall deployment & verification script for Gno.land Onyx Testnet (onyx-1)
# Usage:
#   GNO_KEY=onyx_questhall GNO_HANDLE=nym-questhall001 ./deploy_testnet.sh

RPC_URL="${RPC_URL:-https://rpc.onyx.testnets.gno.land:443}"
CHAIN_ID="${CHAIN_ID:-onyx-1}"
GNO_KEY="${GNO_KEY:-}"
GNO_HANDLE="${GNO_HANDLE:-nym-questhall001}"
PKG_PATH="gno.land/r/${GNO_HANDLE}/questhall"

GNO_BIN="${GNO_BIN:-$HOME/.gno/bin/gno}"
GNOKEY_BIN="${GNOKEY_BIN:-$HOME/.gno/bin/gnokey}"
if ! command -v "$GNO_BIN" >/dev/null 2>&1; then
  GNO_BIN="$(command -v gno || true)"
fi
if ! command -v "$GNOKEY_BIN" >/dev/null 2>&1; then
  GNOKEY_BIN="$(command -v gnokey || true)"
fi

if [[ -z "${GNO_BIN}" || -z "${GNOKEY_BIN}" ]]; then
  echo "[error] 'gno' or 'gnokey' CLI not found. Install via https://raw.githubusercontent.com/gnolang/gno/master/misc/install.sh"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REALM_DIR="${SCRIPT_DIR}/realm"
if [[ -z "${GNOROOT:-}" && -d "$HOME/.gno/gnoroot/gnovm/stdlibs" ]]; then
  export GNOROOT="$HOME/.gno/gnoroot"
fi

echo "[1/4] Running local GnoVM unit tests..."
(cd "${REALM_DIR}" && "${GNO_BIN}" test -v .)

if [[ -z "${GNO_KEY}" ]]; then
  echo "[2/4] GNO_KEY not set — skipping live broadcast."
  echo "To register handle + deploy to ${CHAIN_ID} (${RPC_URL}), run:"
  echo "  GNO_KEY=onyx_questhall GNO_HANDLE=${GNO_HANDLE} ./deploy_testnet.sh"
  exit 0
fi

echo "[2/4] Updating gnomod.toml for ${PKG_PATH}..."
cat > "${REALM_DIR}/gnomod.toml" <<EOF
module = "${PKG_PATH}"
gno = "0.9"
EOF

echo "[3/4] Checking/registering Onyx Testnet username ${GNO_HANDLE} via gno.land/r/sys/namereg/v0..."
if ! "${GNOKEY_BIN}" query -remote "${RPC_URL}" "vm/qrender" -data "gno.land/r/sys/namereg/v0:" | grep -q "@${GNO_HANDLE}"; then
  "${GNOKEY_BIN}" maketx call \
    -pkgpath "gno.land/r/sys/namereg/v0" \
    -func "Register" \
    -args "${GNO_HANDLE}" \
    -gas-fee "1000000ugnot" \
    -gas-wanted "5000000" \
    -chainid "${CHAIN_ID}" \
    -remote "${RPC_URL}" \
    "${GNO_KEY}" || echo "[warn] Handle registration returned non-zero (may already be registered)."
fi

echo "[4/4] Deploying ${PKG_PATH} to ${CHAIN_ID} (${RPC_URL})..."
"${GNOKEY_BIN}" maketx addpkg \
  -pkgpath "${PKG_PATH}" \
  -pkgdir "${REALM_DIR}" \
  -max-deposit "100000000ugnot" \
  -gas-fee "1000000ugnot" \
  -gas-wanted "10000000" \
  -chainid "${CHAIN_ID}" \
  -remote "${RPC_URL}" \
  -broadcast=true \
  "${GNO_KEY}"

echo "Deployment complete! Live render URL:"
echo "  https://onyx.testnets.gno.land/r/${GNO_HANDLE}/questhall"
