import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '../theme/provider.js';
import type { ThemeDefinition } from '../theme/types.js';
import { WidgetContainer } from '../core/container.js';
import { ViewSwitcher } from '../core/view-switcher.js';
import { registerPlugin } from '../registry/index.js';
import type { ViewSpec } from '../registry/types.js';
import type { TransformedData } from '../transforms/types.js';
import { nativeBarPlugin } from '../viz/plugins.js';

/**
 * Options for {@link mountWidget}.
 *
 * @public
 */
export interface MountWidgetOptions {
  /** Data already in the library's shape: rows plus a description of each field. */
  data: TransformedData;
  /** Views to switch between — the same shape {@link ViewSwitcher} takes as its `views` prop. */
  views: ViewSpec[];
  /** Optional title rendered above the content area. */
  title?: string;
  /** Container width in pixels. Default: 600. */
  width?: number;
  /** Container height in pixels. Default: 400. */
  height?: number;
  /** A ThemeDefinition object for full control, or the shorthand `'light'` / `'dark'`. Default: `'light'`. */
  theme?: ThemeDefinition | 'light' | 'dark';
}

/**
 * Handle returned by {@link mountWidget}.
 *
 * @public
 */
export interface MountedWidget {
  /** Unmounts the React root and leaves the container empty. */
  unmount(): void;
}

/**
 * Mounts one Lumagrid widget — `ThemeProvider` + `WidgetContainer` + `ViewSwitcher` — into a plain
 * DOM container with `react-dom`'s `createRoot`, for callers that do not write React at the call
 * site, such as a static HTML page loading Lumagrid as a script module. When `views` references the
 * `bar` id, registers {@link nativeBarPlugin} first, the same call the
 * [quickstart](../../docs/guide/getting-started.md) makes by hand.
 *
 * @example
 * ```ts
 * import { mountWidget } from 'lumagrid/browser';
 *
 * const handle = mountWidget(document.getElementById('widget')!, {
 *   data: {
 *     rows: [
 *       { region: 'North', revenue: 12000 },
 *       { region: 'South', revenue: 14200 },
 *     ],
 *     fields: [
 *       { key: 'region', type: 'string' },
 *       { key: 'revenue', type: 'number' },
 *     ],
 *   },
 *   views: [{ id: 'bar', config: { valueField: 'revenue', labelField: 'region' } }],
 *   title: 'Revenue by region',
 * });
 *
 * // later, e.g. when the host page removes the widget
 * handle.unmount();
 * ```
 *
 * @public
 */
export function mountWidget(container: HTMLElement, options: MountWidgetOptions): MountedWidget {
  const { data, views, title, theme = 'light', width = 600, height = 400 } = options;

  if (views.some((v) => v.id === 'bar')) {
    registerPlugin(nativeBarPlugin);
  }

  const root = createRoot(container);
  root.render(
    <ThemeProvider theme={theme}>
      <WidgetContainer data={data} width={width} height={height} {...(title !== undefined ? { title } : {})}>
        {(transformedData, w, h) => <ViewSwitcher views={views} data={transformedData} width={w} height={h} />}
      </WidgetContainer>
    </ThemeProvider>,
  );

  return {
    unmount(): void {
      root.unmount();
    },
  };
}
