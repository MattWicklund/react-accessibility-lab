import { describe, expect, it } from 'vitest';

import type { AccessibilityFinding } from '../types/accessibility';
import { upsertFinding } from './upsertFinding';

const failFinding: AccessibilityFinding = {
  id: 'dialog-focus',
  status: 'fail',
  title: 'Focus remained outside the dialog',
  description: 'Opening the dialog did not move keyboard focus inside it.',
};

describe('upsertFinding', () => {
  it('adds a finding when the collection is empty', () => {
    expect(upsertFinding([], failFinding)).toEqual([failFinding]);
  });

  it('updates an existing finding without duplicating its id', () => {
    const passFinding: AccessibilityFinding = {
      ...failFinding,
      status: 'pass',
      title: 'Focus moved inside the dialog',
      description: 'Opening the dialog moved keyboard focus inside it.',
    };

    expect(upsertFinding([failFinding], passFinding)).toEqual([passFinding]);
  });

  it('preserves unrelated findings', () => {
    const otherFinding: AccessibilityFinding = {
      id: 'keyboard-dismissal',
      status: 'pass',
      title: 'Keyboard dismissal verified',
      description: 'Pressing Escape closed the dialog.',
    };

    expect(upsertFinding([failFinding, otherFinding], failFinding)).toEqual([
      failFinding,
      otherFinding,
    ]);
  });
});
