# Inline HTML for OpenChamber

Render self-contained HTML previews directly in OpenUI replies with `Html(html)`.
Use multiple previews in a `Stack`, inside a `Card`, or in separate tabs.
Each preview has its own CSS and JavaScript environment. Interactions stay local.

![Interactive solar system in an OpenChamber reply, with an orbital speed slider set to 0.9×](docs/solar-system.png)

## Install

Requires OpenChamber 2.11.0 or later with extension block support.
In **Settings → Extensions**, paste the repository URL and select **Add**:

```text
https://github.com/UnOrdinary95/openchamber-inline-html
```

Git installs support updates from OpenChamber. You can also select a local
folder or the ZIP attached to a [release](https://github.com/UnOrdinary95/openchamber-inline-html/releases).
The compiled `main.js` is included, so no build tools are required.

If your OpenChamber build already reserves `Html`, use the development package
described below and replace `Html` with `InlineHtml` in the examples.

## Example

Ask the agent to include a fenced `openui-lang` block like this:

```openui-lang
root = Stack([preview, counter])
preview = Html("<p style='color:var(--primary)'>Live preview</p>")
counter = Html("<button>Clicks: 0</button><script>let n = 0; document.querySelector('button').onclick = e => e.target.textContent = 'Clicks: ' + ++n;</script>")
```

Use fluid widths and let the content determine the height. The frame adjusts
between 24 and 960 px. Taller content can scroll inside the preview.
Theme variables include `--background`, `--foreground`, `--primary`, `--card`,
`--border` and `--muted-foreground`.

## Isolation and limits

- Each preview runs in a sandboxed iframe with inline scripts enabled.
- The content security policy blocks API requests and remote resources.
  Embed styles and scripts directly and use data URLs for images.
- Local state resets when a preview reloads. Use `openchamber_render` when
  you need to send an answer to the agent or share a page.

## Development

Install Node.js and pnpm, then run:

```sh
pnpm install
pnpm build
```

`pnpm install` installs esbuild locally. `pnpm build` uses it to bundle `src.js`
and the OpenChamber SDK into `main.js`. After editing `src.js`, rebuild and
reload the extension in OpenChamber.

Run `pnpm dev:package` to rebuild and generate `dev-preview/` with the block
name `InlineHtml`. Both packages use the same extension ID. Install one at a time.
Keep `dev-preview/` while using it as a folder install.

[OpenChamber extension documentation](https://docs.openchamber.dev/sdk/)

## License

[MIT](LICENSE)
