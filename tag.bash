#!/usr/bin/env bash
#
# Usage: ./tag.bash 1.2.3   (or v1.2.3)
#
# Bumps the version, commits, tags and pushes.
# Pushing the tag starts the "publish" workflow, which builds every platform,
# uploads the files with version-less names and publishes the release as "latest".

set -euo pipefail

tag=$(echo "${1:-}" | sed 's/^v//')

if ! [[ "$tag" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
    echo "Usage: $0 <version>   (e.g. 1.2.3)" >&2
    exit 1
fi

# package.json is the single source of truth: tauri.conf.json reads its version from it.
sed -i -E "0,/^version *= *\"[^\"]*\"/s~^version *= *\"[^\"]*\"~version = \"$tag\"~" ./src-tauri/Cargo.toml
json=$(cat package.json)
echo "$json" | jq ".version=\"$tag\"" | sed 's/  /\t/g' > package.json

# Version displayed by local builds (src-tauri/build.rs). Not committed: the release workflow writes the real tag.
echo "v$tag-dev" > release-name

# Sanity checks, which also update Cargo.lock with the new version.
pnpm test
cargo check --manifest-path src-tauri/Cargo.toml

git add package.json src-tauri/Cargo.toml src-tauri/Cargo.lock CHANGELOG.md CHANGELOG-fr.md
git commit -m "v$tag" --allow-empty
git tag -m "v$tag" "v$tag"
git push origin main "v$tag"
