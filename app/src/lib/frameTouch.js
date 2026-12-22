// Fixes games that stop reacting to touch until you switch tabs and come back.
//
// Many games pause on window "blur" and resume on "focus". Tapping anything on
// the site blurs the game, and because games cancel the default touch action,
// tapping the game again never gives focus back. So hand it back ourselves.
// Only works for games served from this site; cross-origin frames can't be reached.
const CSS = `
html { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; touch-action: manipulation; }
input, textarea, [contenteditable] { -webkit-user-select: text; user-select: text; }`;

export function fixFrameTouch(frame) {
  let win;
  let doc;
  try {
    win = frame.contentWindow;
    doc = frame.contentDocument;
  } catch { return; }
  if (!win || !doc?.documentElement || doc.documentElement.dataset.sbTouch) return;
  doc.documentElement.dataset.sbTouch = '1';

  // A long press must not start text selection, and quick taps must not zoom:
  // Safari swallows taps while either is going on.
  const style = doc.createElement('style');
  style.textContent = CSS;
  (doc.head || doc.documentElement).appendChild(style);

  const refocus = () => {
    if (doc.hasFocus()) return;
    win.focus();
    if (!doc.hasFocus()) frame.focus();
    // Still refused: at least tell the game it's active again.
    if (!doc.hasFocus()) win.dispatchEvent(new win.Event('focus'));
  };
  for (const type of ['touchstart', 'pointerdown']) {
    win.addEventListener(type, refocus, { capture: true, passive: true });
  }
}
