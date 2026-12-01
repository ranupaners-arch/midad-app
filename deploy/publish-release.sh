#!/usr/bin/env bash
# Unggah dist/site ke rilis berversi, pertahankan aset ber-hash rilis aktif,
# lalu pindahkan symlink /var/www/midad/site secara atomik.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SITE_SRC="${SITE_SRC:-$ROOT/dist/site}"
VPS_HOST="${VPS_HOST:?VPS_HOST belum diisi}"
VPS_USER="${VPS_USER:?VPS_USER belum diisi}"
SSH_OPTS="${SSH_OPTS:-}"

if [[ ! -f "$SITE_SRC/index.html" || ! -f "$SITE_SRC/app/index.html" ]]; then
  echo "dist/site belum lengkap. Jalankan npm run build:site terlebih dahulu." >&2
  exit 1
fi

SHA="${GITHUB_SHA:-$(git -C "$ROOT" rev-parse HEAD)}"
SHORT="$(printf '%s' "$SHA" | cut -c1-8)"
STAMP="$(date -u +%Y%m%d-%H%M%S)"
REL="${STAMP}-${SHORT}"
BASE="/var/www/midad"
NEW="$BASE/releases/$REL"

ssh_vps() {
  # shellcheck disable=SC2086
  ssh $SSH_OPTS -o BatchMode=yes -o IdentitiesOnly=yes "$VPS_USER@$VPS_HOST" "$@"
}

echo "Rilis $REL -> $VPS_USER@$VPS_HOST:$NEW"
# shellcheck disable=SC2086
# Jangan pertahankan uid/gid mesin build; berkas harus milik pengguna VPS.
rsync -rltpz --delete --chmod=D755,F644 \
  -e "ssh $SSH_OPTS -o BatchMode=yes -o IdentitiesOnly=yes" \
  "$SITE_SRC/" "$VPS_USER@$VPS_HOST:$NEW/"

ssh_vps bash -s -- "$NEW" <<'REMOTE'
set -euo pipefail
NEW="$1"
BASE="/var/www/midad"
SITE="$BASE/site"
KEEP=5

if [[ ! -f "$NEW/index.html" || ! -f "$NEW/app/index.html" ]]; then
  echo "Rilis tidak lengkap: $NEW" >&2
  exit 1
fi

PREV=""
if [[ -L "$SITE" ]]; then
  PREV="$(readlink -f "$SITE" || true)"
fi

if [[ -n "$PREV" && -d "$PREV" && "$PREV" != "$NEW" ]]; then
  for dir in _astro app/assets app/audio assets audio; do
    if [[ -d "$PREV/$dir" ]]; then
      mkdir -p "$NEW/$dir"
      cp -an "$PREV/$dir/." "$NEW/$dir/"
    fi
  done
fi

# ranupanedev belum tentu anggota grup www-data, jadi chown memakai sudo.
sudo -n chown -R "$(id -un)":www-data "$NEW"
find "$NEW" -type d -exec chmod 755 {} +
find "$NEW" -type f -exec chmod 644 {} +

ln -sfn "$NEW" "$SITE.new"
mv -Tf "$SITE.new" "$SITE"

if [[ ! -f "$SITE/index.html" || ! -f "$SITE/app/index.html" ]]; then
  echo "Symlink rilis aktif tidak merujuk berkas yang diharapkan." >&2
  exit 1
fi

# Pertahankan 5 rilis terbaru, plus rilis aktif dan rilis sebelumnya.
mapfile -t ALL < <(ls -1d "$BASE"/releases/[0-9]* 2>/dev/null | sort -r)
declare -A KEEP_SET=()
count=0
for r in "${ALL[@]}"; do
  if (( count < KEEP )); then
    KEEP_SET["$r"]=1
    count=$((count + 1))
  fi
done
KEEP_SET["$NEW"]=1
if [[ -n "$PREV" && -d "$PREV" ]]; then
  KEEP_SET["$PREV"]=1
fi
for r in "${ALL[@]}"; do
  if [[ -z "${KEEP_SET[$r]:-}" ]]; then
    echo "Hapus rilis lama: $r"
    rm -rf "$r"
  fi
done

check() {
  local host="$1"
  local url="$2"
  local code
  code="$(curl -sS -o /dev/null --max-time 15 -k --resolve "${host}:443:127.0.0.1" \
    -w '%{http_code}' "https://${host}${url}")"
  echo "HTTPS ${host}${url} -> ${code}"
  if [[ "$code" != 200 ]]; then
    echo "Verifikasi gagal untuk https://${host}${url}" >&2
    exit 1
  fi
}

check midad.kukerjain.dev /
check midadapp.kukerjain.dev /
echo "Rilis aktif: $(readlink -f "$SITE")"
REMOTE
