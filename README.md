# DSH plugin starter

A small, dependency-free plugin for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) that you can fork, rename, and publish. Its example feature is a live character counter for the message draft, shown in the composer dock below the input box. The **Plugins** page shows it as "Draft counter (starter)" in English or "草稿字符计数（模板）" in Chinese until you replace the metadata.

The sample uses only public extension points: a bundle patch, a lazy Client module, React from the host module table, a Client slot, and the Client locale service. There is no build step and no npm dependency.

> 中文说明见 [README.zh.md](README.zh.md)。This file (`README.md`) is also the document the **Plugins** detail page falls back to; `README.zh.md` is for GitHub readers.

## What you need

- DeepSeek Harness **0.2.2-rc.5** (Web UI, Desktop or browser) or another compatible 0.2.x release.
- A package manager for installing plugins into a profile: a DSH Desktop installation supplies one; a Web deployment needs `pnpm` on `PATH` or an explicit `pnpmCommand`.
- Git available to DeepSeek Harness when installing from a GitHub repository address.
- Node.js 20 or newer for the optional `npm run check` script.

## Install

### From GitHub

1. Push this folder to a public GitHub repository, for example `your-name/dsh-plugin-starter`.
2. In DeepSeek Harness, open **Plugins** and choose **Add plugin**. Its dialog asks for the plugin's package name, GitHub repository address, or local directory path.
3. Enter the Git address:

   ```text
   github:your-name/dsh-plugin-starter
   ```

   Pin an exact revision with `github:your-name/dsh-plugin-starter#<40-character-commit-sha>`.
4. Keep the bundle enabled, refresh the page if the entry does not appear yet, then open a conversation and type in the composer. The counter appears next to the composer statistics.

Installing a Git address makes DeepSeek Harness fetch the repository and run the package manager. A repository containing only this kind of plain-JavaScript package has no install scripts and needs no build.

### From a local folder

1. Open **Plugins** → **Add plugin**.
2. Enter the absolute path to this folder (the one containing `package.json`), for example `C:\work\dsh-plugin-starter`. The dialog is a text field; it does not open a folder picker.
3. Keep the bundle enabled, then refresh the page if the entry does not appear yet.

A local install links the folder instead of copying it. After editing, re-enable the bundle or restart DeepSeek Harness, then refresh the page so the new files are loaded.

> The dialog and page labels follow the DSH language. In the Chinese UI, open **插件** → **添加插件** and enter the same path or address.

## Use

Type a message in a conversation. The counter shows how many characters the draft contains and disappears while the draft is empty. It counts every character, including spaces and line breaks. Counting uses grapheme clusters (`Intl.Segmenter`), so a combined emoji, a flag, or an emoji with a skin-tone modifier counts as one character.

The entry lives in `conversation.composer.dock`. DSH renders that dock in the docked composer; the centered start screen for a brand-new, still-blank conversation does not render it. Send the first message or open a conversation with history to see the counter. The shipped activity and usage pills use the same dock.

The counter copy comes from `client.js` (`dictionaries`), not from the locale metadata files:

- `locale/en.json` and `locale/zh.json` provide `meta.title` and `meta.description` for the **Plugins** page and plugin rows.
- `dictionaries` in `client.js` provides the visible text and is registered through `ctx.locale.register(...)`.
- Other UI languages fall back through their locale chain to the English dictionary. Add a language to `dictionaries` if you want dedicated copy for it. The example uses manual `one`/`other` keys and `count === 1`; a language with more plural categories needs more keys or `Intl.PluralRules`.

## Make it yours

Use this checklist after forking:

1. **Rename the package.** Update all three places, which must agree:
   - `name` in `package.json`
   - the patch row's `name` in `cordis.patch.yml`; also give the row `id` a unique value (the starter uses `dsh-plugin-starter` for both)
   - the `PACKAGE` constant at the top of `client.js`, which must equal the package name

   The loader id, locale namespace, slot entry id, and effect label in `client.js` are derived from `PACKAGE`, so they follow it. The patch row `id` is not tied to the package name by DSH; it only needs to be unique in the profile. Then update the visible title, descriptions, README, and icon to describe your own feature.
2. **Replace the example UI.** Rewrite `DraftCounter`, the dictionaries, and the slot registration in `client.js`. Keep `locale` on the registration so the slot injects `t`, translate all visible text through it, and keep the style using `--dsw-alias-*` and DSH typography variables so the plugin follows light and dark themes. Resources registered through `ctx.slots`, `ctx.locale`, and `ctx.effect` are removed when the plugin is disabled or reloaded. The inner pill/label structure lets a long translation truncate instead of overflowing the dock. Keep the new code inside the file's outer function (or inside `factory`): DSH concatenates client modules into classic scripts, so a top-level `const`, `let`, or `class` declaration becomes a global binding and can make a later hot reload throw a redeclaration error.
3. **Add Host behavior in `index.js`.** The Host half runs in the DeepSeek Harness process with the user's permissions. Use it for tools, commands, prompt sections, services, or configuration. The example deliberately registers nothing there.
4. **Update the display metadata and detail page.** Write your own `meta.title` and `meta.description` in every locale you provide, and describe only what the plugin actually does. The **Plugins** detail page falls back to `README.md`; `README.zh.md` is not selected automatically. To show localized detail content, declare `meta.detail` in the relevant locale file, make the named document exist, put the document and its directory in `files`, and follow the DSH plugin-detail rules (a detail document is one feature image). Leave `meta.detail` out when the description and README are enough.
5. **Replace the icon.** `icon.svg` is an original 36 × 36 illustration. Keep it self-contained (no scripts, event handlers, stylesheets, external images, or fonts) and keep the `./icon` export. PNG, JPEG, and WebP icons up to 256 KiB are also accepted.
6. **Set the license holder.** Replace `Your Name` in `LICENSE`.
7. **Bump the version for each release** and keep `engines.dsh` truthful for the APIs you rely on. Widen the range only after testing the new DSH release.

Run the static checks after any rename:

```sh
npm run check
```

It runs `node --check` on both JavaScript files and verifies that the manifest, patch row, and `PACKAGE` constant use the same name, that the runtime files are listed in `files`, that every `locale/*.json` has a title and description, and that the icon is an SVG under 256 KiB. It does not render the UI or measure the icon.

## Continuous integration

[`.github/workflows/check.yml`](.github/workflows/check.yml) runs `npm run check` on every push and pull request, using Node.js 22. It needs no install step because the plugin has no dependencies.

After pushing, you can add a status badge to this README. Replace `<you>` and `<repo>` first:

```markdown
[![Check](https://github.com/<you>/<repo>/actions/workflows/check.yml/badge.svg)](https://github.com/<you>/<repo>/actions/workflows/check.yml)
```

## Files

| File | Purpose |
| --- | --- |
| `package.json` | Manifest: declares the bundle patch, the Client module, exports, display resources, and `engines.dsh`. |
| `cordis.patch.yml` | Loader patch inserting the plugin row. |
| `index.js` | Host half (`apply(ctx)`); intentionally empty in this starter. |
| `client.js` | Browser half: lazy module registration, locale dictionaries, slot entry, counting, and the React component. |
| `locale/en.json`, `locale/zh.json` | Display metadata read by the **Plugins** page. |
| `icon.svg` | Plugin icon exported as `./icon`. |
| `scripts/check.mjs` | Static checks used by `npm run check`. Not part of the published package. |
| `.github/workflows/check.yml` | GitHub Actions workflow that runs `npm run check` on push and pull requests. |
| `README.md` | English documentation; the **Plugins** detail page's fallback document. |
| `README.zh.md` | Chinese documentation for GitHub readers; the **Plugins** detail page does not select it automatically. |
| `LICENSE` | MIT license template. |

## How it works

- `package.json` declares `dsh.bundle.patch`, so DeepSeek Harness treats the package as a bundle. The patch inserts a Host row named after the package.
- `dsh.client` tells the Web host to load the package's `./client` module in the browser. `client.js` registers a lazy factory with `window.__ModuleLoader__.load`; its id must equal the package name (the starter keeps that value in `PACKAGE`). React comes from the host's module table through `require('react')`.
- The factory returns `{ inject, apply }`. `inject` lists the Client services the browser half needs (`slots`, `locale`). `apply(ctx)` registers the dictionaries as an effect and registers a `conversation.composer.dock` entry, the list below the composer.
- The slot provides standard session props. The counter uses `useInput(state => state.draft)` and returns `null` when there is nothing to show, so the dock keeps its normal layout. The `t` prop is the translator bound to the entry's `locale` namespace. The namespace is the package name, so two forks installed side by side do not overwrite each other's dictionary.
- The Client module factory must stay free of side effects outside `apply`. Keep registrations and timers inside `apply` and dispose them through the context, as this example does.
- Client modules are concatenated into classic scripts, not ES modules. This template wraps `client.js` in an outer function so its `PACKAGE` constant and factory stay out of the global scope; keep that wrapper when you edit the file.

For the exact slot catalog, service signatures, and theme tokens of your installed version, use the plugin-development inspection tools or docs that ship with DeepSeek Harness; they are the authority for the APIs available to you.

## Put it on GitHub

1. Create a new repository on GitHub (optionally mark it as a template).
2. From this folder:

   ```sh
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```

3. After creating the repository, add `repository`, `homepage`, and `bugs` URLs to `package.json` if you plan to publish to npm.
4. Install it with the `github:<you>/<repo>` address, or publish it to npm (below).

## Publish to npm

- Check the packed file list first: `npm pack --dry-run`.
- `npm publish` (use `npm login` first; add `"publishConfig": { "access": "public" }` when the package uses a scope).
- Pick a package name that is free on npm. Local and GitHub installs do not require an npm release.

## Compatibility

Built and checked against DeepSeek Harness 0.2.2-rc.5. The manifest declares `engines.dsh` as `>=0.2.2-rc.5 <0.3.0`. Web UI plugins depend on the Client slots and services exposed by DSH, so after a DeepSeek Harness upgrade, re-check `conversation.composer.dock` and the standard slot props before widening the range.

## License

MIT. See [LICENSE](LICENSE).
