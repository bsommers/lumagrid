import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, within } from '@testing-library/react';
import { mountWidget } from '../mount.js';
import { __resetRegistryForTests, getPlugin } from '../../registry/index.js';
import type { TransformedData } from '../../transforms/types.js';

const data: TransformedData = {
  rows: [
    { region: 'North', revenue: 12000 },
    { region: 'South', revenue: 14200 },
  ],
  fields: [
    { key: 'region', type: 'string' },
    { key: 'revenue', type: 'number' },
  ],
};

describe('mountWidget', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    __resetRegistryForTests();
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    container.remove();
  });

  it('registers the native bar plugin, renders the title, then unmounts into an empty node', () => {
    expect(getPlugin('bar')).toBeUndefined();

    let handle: ReturnType<typeof mountWidget>;
    act(() => {
      handle = mountWidget(container, {
        data,
        views: [{ id: 'bar', config: { valueField: 'revenue', labelField: 'region' } }],
        title: 'Revenue by region',
      });
    });

    expect(getPlugin('bar')).toBeDefined();
    expect(within(container).getByText('Revenue by region')).toBeInTheDocument();

    act(() => {
      handle.unmount();
    });

    expect(container).toBeEmptyDOMElement();
  });
});
