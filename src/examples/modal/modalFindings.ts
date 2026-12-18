import type { AccessibilityFinding } from '../../types/accessibility';
import { modalGuidance } from './modalGuidance';

export const focusFinding = (inside: boolean): AccessibilityFinding => ({
  ...modalGuidance.focus,
  id: 'dialog-focus',
  status: inside ? 'pass' : 'fail',
  title: inside ? 'Focus moved inside the dialog' : 'Focus remained outside the dialog',
  description: inside
    ? 'Opening the dialog moved keyboard focus inside it.'
    : 'Opening the dialog did not move keyboard focus inside it.',
  ...(inside ? {} : { impact: 'Keyboard users may continue interacting with background content.' }),
});

export const semanticsFinding = (element: HTMLElement): AccessibilityFinding => {
  const hasReferences = (attribute: string) => {
    const ids = element.getAttribute(attribute)?.trim().split(/\s+/) ?? [];
    return (
      ids.length > 0 && ids.every((id) => Boolean(document.getElementById(id)?.textContent?.trim()))
    );
  };
  const hasRole = element.getAttribute('role') === 'dialog';
  const isModal = element.getAttribute('aria-modal') === 'true';
  const hasName =
    Boolean(element.getAttribute('aria-label')?.trim()) || hasReferences('aria-labelledby');
  const hasDescription = hasReferences('aria-describedby');
  const passed = hasRole && isModal && hasName && hasDescription;

  return {
    ...modalGuidance.semantics,
    id: 'dialog-semantics',
    status: passed ? 'pass' : 'fail',
    title: passed
      ? 'Dialog semantics and text references present'
      : 'Dialog semantics or text references missing',
    description: `DOM check: dialog role ${hasRole ? 'present' : 'missing'}, modal state ${isModal ? 'present' : 'missing'}, name ${hasName ? 'present' : 'missing'}, description ${hasDescription ? 'present' : 'missing'}.`,
    ...(passed
      ? {}
      : {
          impact: 'Assistive technology may not identify or explain the overlay as a modal dialog.',
        }),
  };
};

export const tabFinding = (
  inside: boolean,
  backwards: boolean,
  atBoundary: boolean,
  wrapped: boolean,
): AccessibilityFinding => {
  const key = backwards ? 'Shift + Tab' : 'Tab';
  const failed = !inside || (atBoundary && !wrapped);
  return {
    ...modalGuidance.tab,
    id: backwards ? 'dialog-shift-tab' : 'dialog-tab',
    status: failed ? 'fail' : wrapped ? 'pass' : 'info',
    title: !inside
      ? `${key}: focus escaped the dialog`
      : failed
        ? `${key}: focus did not wrap correctly`
        : wrapped
          ? `${key}: focus stayed inside and wrapped`
          : `${key}: focus stayed inside — boundary not yet tested`,
    description: !inside
      ? 'After this key press, focus was outside the dialog.'
      : failed
        ? 'Focus was inside, but did not move to the opposite end of the dialog.'
        : wrapped
          ? 'At the boundary, focus moved to the opposite end of the dialog.'
          : 'Focus stayed inside on this key press; containment is not verified until the boundary is tested.',
    ...(failed
      ? {
          impact:
            'Keyboard users may lose their place or be unable to navigate the dialog predictably.',
        }
      : {}),
  };
};

export const escapeFinding = (closed: boolean): AccessibilityFinding => ({
  ...modalGuidance.escape,
  id: 'dialog-escape',
  status: closed ? 'pass' : 'fail',
  title: closed ? 'Escape dismissed the dialog' : 'Escape did not dismiss the dialog',
  description: closed
    ? 'The dialog closed when Escape was pressed.'
    : 'The dialog was still open after Escape.',
  ...(closed ? {} : { impact: 'Keyboard users cannot use the expected dismissal shortcut.' }),
});

export const restorationFinding = (restored: boolean): AccessibilityFinding => ({
  ...modalGuidance.restoration,
  id: 'dialog-restore',
  status: restored ? 'pass' : 'fail',
  title: restored ? 'Focus returned to the trigger' : 'Focus did not return to the trigger',
  description: restored
    ? 'After dismissal, the button that opened the dialog regained focus.'
    : 'After dismissal, the opening button was not focused.',
  ...(restored
    ? {}
    : { impact: 'Keyboard users may have to navigate from an unrelated location to continue.' }),
});
