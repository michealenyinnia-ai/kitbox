import type { MouseEvent } from 'react';

/**
 * Allows standard left-clicks on semantic <a href> links to navigate inside the SPA
 * while preserving middle-click, Cmd/Ctrl-click, Shift-click, Alt-click, and right-click new-tab behavior.
 */
export function handleSpaLinkClick(event: MouseEvent<HTMLAnchorElement>, navigate: () => void): void {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }
  event.preventDefault();
  navigate();
}
