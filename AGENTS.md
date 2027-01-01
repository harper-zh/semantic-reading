# Zotero compatibility

Whenever Zotero releases a new major version, run a compatibility check before extending support. At the start of release work, check the latest stable Zotero version against manifest.json. If a major version is missing, flag it for testing. Never infer compatibility from installation alone.

1. Build a candidate XPI with the proposed version range. Use a fresh Windows x64 profile and a separate empty data directory for each version. Keep sync and Office integration off. Do not use the everyday library.
2. Verify the actual running Zotero.version in every test. Discard runs where the host upgraded itself. Test the new major and repeat on the oldest supported version.
3. Open a selectable English PDF. Check automatic parsing, Phrase overlays, Syntax highlighting and Original cleanup. Click a phrase and verify the native selection text. Check highlight and note persistence after reopening. Record any gaps.
4. Record the exact tested versions and results in compatibility.json. Add a major to the release range only after its core reader tests pass. Update manifest.json, both READMEs and the publish workflow release notes together. Run python test_release.py after building. Keep the plugin ID and update feed stable.

The release test checks recorded coverage. It does not launch Zotero or monitor upstream releases.
