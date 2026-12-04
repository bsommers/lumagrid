[← Project README](../../README.md)

# Mounting a widget from plain HTML

`lumagrid/browser` mounts one widget — theme, container and view switcher together — into a DOM
node with a single call. It exists for pages that load Lumagrid as a script module and never write
React themselves. If you are already writing React, use `ThemeProvider`, `WidgetContainer` and
`ViewSwitcher` directly; see [Getting started](./getting-started.md).

## Contents

- [`mountWidget`](#mountwidget)
- [A static HTML page](#a-static-html-page)
- [Options](#options)
- [Unmounting](#unmounting)

## `mountWidget`

```text
import { mountWidget } from 'lumagrid/browser';

const handle = mountWidget(container, options);
```

`container` is any `HTMLElement` already in the document. `mountWidget` renders
`ThemeProvider` + `WidgetContainer` + `ViewSwitcher` into it with `react-dom`'s `createRoot`, the
same tree [the quickstart](./getting-started.md#your-first-chart) builds by hand, and returns a
handle with one method, `unmount()`.

When `options.views` includes the id `bar`, `mountWidget` registers the native bar plugin for you —
the same `registerPlugin` call the quickstart makes at startup — so a page that only shows a bar
chart does not need its own registration step. Reference any other id (`table`, `line`, a custom
plugin, ...) and register it yourself first, exactly as in [Registering plugins](./getting-started.md#registering-plugins).

## A static HTML page

`react` and `react-dom` are still peer dependencies — `mountWidget` does not remove them, it just
means the *page* never imports React by name. An import map pointed at an ESM CDN is the smallest
way to run this with no build step:

```html
<!doctype html>
<html>
  <head>
    <script type="importmap">
      {
        "imports": {
          "react": "https://esm.sh/react@18.3.1",
          "react-dom": "https://esm.sh/react-dom@18.3.1",
          "react-dom/client": "https://esm.sh/react-dom@18.3.1/client",
          "lumagrid/browser": "https://esm.sh/lumagrid@0.2.1/browser"
        }
      }
    </script>
  </head>
  <body>
    <div id="widget" style="width: 600px; height: 400px;"></div>

    <script type="module">
      import { mountWidget } from 'lumagrid/browser';

      const handle = mountWidget(document.getElementById('widget'), {
        data: {
          rows: [
            { region: 'North', revenue: 12000 },
            { region: 'South', revenue: 14200 },
            { region: 'East', revenue: 9300 },
            { region: 'West', revenue: 11100 },
          ],
          fields: [
            { key: 'region', type: 'string' },
            { key: 'revenue', type: 'number' },
          ],
        },
        views: [{ id: 'bar', config: { valueField: 'revenue', labelField: 'region' } }],
        title: 'Revenue by region',
      });

      // Replace the data later by mounting again into the same, now-empty container:
      // handle.unmount();
      // mountWidget(document.getElementById('widget'), { ...newOptions });
    </script>
  </body>
</html>
```

Bundling this into a build step (Vite, webpack, esbuild, ...) works the same way: install
`lumagrid`, `react` and `react-dom`, and import `mountWidget` from `'lumagrid/browser'` instead of
reaching for an import map.

## Options

| Option | Type | Default | Meaning |
|---|---|---|---|
| `data` | `TransformedData` | required | Rows plus field metadata, already in the library's shape. Run raw data through a [transform](./transforms.md) first if it is not. |
| `views` | `ViewSpec[]` | required | Same shape as `ViewSwitcher`'s `views` prop — one entry per tab, each naming a registered plugin id. See [Plugins and adapters](./plugins-and-adapters.md). |
| `title` | `string` | none | Title rendered above the content area. |
| `width` | `number` | `600` | Container width in pixels. |
| `height` | `number` | `400` | Container height in pixels. |
| `theme` | `ThemeDefinition \| 'light' \| 'dark'` | `'light'` | Forwarded to `ThemeProvider`. See [Theming](./theming.md). |

## Unmounting

Call `handle.unmount()` to unmount the React root; the container is left empty, so it is safe to
remove from the page or pass to `mountWidget` again right after. `mountWidget` does not listen for
the container leaving the document itself — call `unmount()` from whatever code removes it.
