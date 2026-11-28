#!/usr/bin/env bash
set -eo pipefail
umask 022

[[ "$EUID" != 0 && "$SSH_ORIGINAL_COMMAND" == 'whisper-mailbox-publish' ]] || exit 64
set -u

base=/srv/whisper-mailbox
releases="$base/releases"
current="$base/current"

mkdir -p "$releases"
exec 9>"$base/publish.lock"
flock -n 9 || { echo '另一次发布正在进行。' >&2; exit 75; }
[[ -L "$current" && -s "$current/index.html" ]] || { echo '请先初始化线上版本。' >&2; exit 78; }

stage=$(mktemp -d "$releases/.stage-XXXXXXXX")
release=
link=
switched=false
cleanup() {
    if [[ -n "$stage" ]]; then rm -rf -- "$stage"; fi
    if [[ -n "$link" ]]; then rm -f -- "$link"; fi
    if [[ "$switched" == false && -n "$release" ]]; then rm -rf -- "$release"; fi
}
trap cleanup EXIT

# Only the restricted publisher account receives archives.
tar --extract --gzip --no-same-owner --no-same-permissions --directory "$stage"
test -s "$stage/index.html"
test -s "$stage/mailbox.html"
test -s "$stage/404.html"
chmod 755 "$stage"

previous=$(readlink "$current" || true)
release="$releases/$(date -u +%Y%m%d-%H%M%S)-$(basename "$stage")"
release_id=$(basename "$release")
printf '%s\n' "$release_id" > "$stage/whisper-mailbox-release.txt"
mv -- "$stage" "$release"
stage=
link="$base/.next-$release_id"
ln -s -- "$release" "$link"
mv -Tf -- "$link" "$current"
link=
switched=true

if ! served=$(curl --fail --silent --show-error --max-time 10 \
    --resolve xianyuyuyu.online:443:127.0.0.1 \
    "https://xianyuyuyu.online/whisper-mailbox-release.txt?version=$release_id") || [[ "$served" != "$release_id" ]]; then
    link="$base/.rollback-$release_id"
    ln -s -- "$previous" "$link"
    mv -Tf -- "$link" "$current"
    link=
    switched=false
    echo '站点切换后的 HTTPS 检查未通过。' >&2
    exit 1
fi
printf 'Published %s\n' "$release"
