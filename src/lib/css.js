// CSS generation helpers — all injected styles are built here.

/** Selectors excluded from the font override so glyph/icon fonts keep working. */
export const ICON_EXCLUSIONS =
  ':not([class*="icon"]):not([class*="Icon"]):not(.material-icons)' +
  ':not(.material-icons-outlined):not(.fa):not(.fas):not(.far)' +
  ':not(.fab):not(.fal):not(i):not(.glyphicon)' +
  ':not([class*="gm-"]):not(.google-symbols)' +
  ':not(.material-symbols-outlined):not(.material-symbols-rounded)' +
  ':not(.material-symbols-sharp):not(.material-symbols)' +
  ':not([aria-hidden="true"])' +
  ':not(.google-material-icons *)';

/**
 * Builds the CSS rule that overrides font-family for the given font name,
 * excluding icon-font selectors.
 *
 * @param {string} font  font family name
 * @returns {string}
 */
export function buildFontCss(font) {
  const safe = String(font).replace(/["\\]/g, '\\$&');
  return `*${ICON_EXCLUSIONS} { font-family: "${safe}" !important; }`;
}

/**
 * RTL fix for YouTube and YouTube Studio.
 * unicode-bidi: plaintext picks each element's direction from its first strong
 * character. Applied to everything because YouTube keeps renaming its components.
 * ponytail: "Python چیست" stays LTR (first strong char is Latin); needs JS
 * text scanning if that matters.
 */
export const RTL_CSS = `
html:not([dir="rtl"]) body * {
  unicode-bidi: plaintext !important;
}
/* Isolated inline text is invisible to its block's direction detection, so
   un-isolate text wrappers. Links stay isolated: "@user سلام" is still RTL. */
html:not([dir="rtl"]) body :is(
  yt-formatted-string > span,
  .ytAttributedStringHost span,
  :is(a, h1, h3, yt-attributed-string, #video-title) > :is(span, yt-formatted-string),
  ytd-text-inline-expander :is(yt-attributed-string, yt-formatted-string)
) {
  unicode-bidi: normal !important;
}
#content-text:not([hidden]) {
  display: block !important;
  unicode-bidi: plaintext !important;
}
/* Studio content list: the link shrinks to its text, leaving nothing to align in. */
.video-title-wrapper #video-title {
  display: block !important;
}
/* Comments and titles: align to the reading side. */
:is(h1, h3, #content-text, #video-title, #video-title *) {
  text-align: start !important;
}
/* Studio floats "...Read more" over the last visible line, covering words. Pin it to
   the end of line 4 (right for LTR, left with a Persian label for RTL) and fade the
   text out from under it. A mask, not a button background, so it holds on hover,
   highlight and dark theme. Don't change #expander's height or clipping: Studio
   measures it to decide whether the button exists at all.
   The content script sets dir="auto" on #content-text so :dir() works for
   single-paragraph comments.
   ponytail: any RTL paragraph flips the button; CSS can't tell which one is cut off.
   The faded width is fixed; raise 100px if a wide custom font outgrows it. */
ytcp-comment[can-expand]:not([expanded]) #content-text {
  --glyphy-line: var(--ytcp-font-body1-line-height, 2rem);
  --glyphy-end: left;
  mask:
    linear-gradient(#000, #000) 0 0 / 100% calc(var(--glyphy-line) * 3) no-repeat,
    linear-gradient(to var(--glyphy-end), transparent 100px, #000 150px)
      0 calc(var(--glyphy-line) * 3) / 100% var(--glyphy-line) no-repeat !important;
}
ytcp-comment #content-text:is(:dir(rtl), :has(> :dir(rtl))) {
  --glyphy-end: right !important;
}
ytcp-comment #content-text + #more {
  top: calc(var(--ytcp-font-body1-line-height, 2rem) * 3) !important;
  right: 0 !important;
  left: auto !important;
  background: none !important;
}
ytcp-comment #content-text:is(:dir(rtl), :has(> :dir(rtl))) + #more {
  right: auto !important;
  left: 0 !important;
  direction: rtl !important;
  font-size: 0 !important;
  color: #00796b !important;
}
ytcp-comment #content-text:is(:dir(rtl), :has(> :dir(rtl))) + #more::after {
  content: "بیشتر بخوانید ↓";
  font-size: 1.3rem;
}
ytcp-comment #content-text + #more:hover,
ytcp-comment #content-text + #more:hover::after {
  text-decoration: underline;
  text-underline-offset: 4px;
}
html[dark] ytcp-comment #content-text:is(:dir(rtl), :has(> :dir(rtl))) + #more {
  color: #4db6ac !important;
}`;

/**
 * General RTL fix for non-YouTube sites.
 * Targets elements explicitly marked as RTL via lang or dir attributes so
 * that Arabic, Persian, Hebrew, Urdu, and other RTL scripts render correctly.
 */
export const GENERAL_RTL_CSS =
  '[lang|="ar"], [lang|="fa"], [lang|="he"], [lang|="ur"], [dir="rtl"] {\n' +
  '  unicode-bidi: plaintext !important;\n' +
  '  text-align: start !important;\n' +
  '}';

/**
 * RTL fix for chatgpt.com.
 * ChatGPT does not add lang or dir attributes to its response containers, so
 * the generic selector above never matches.  Instead we target the assistant
 * message markdown container and its block-level descendants directly, letting
 * the browser's Unicode Bidi Algorithm determine direction per element from
 * the first strong character in each block.
 */
export const CHATGPT_RTL_CSS = [
  '[data-message-author-role="assistant"] .markdown',
  '[data-message-author-role="assistant"] .markdown p',
  '[data-message-author-role="assistant"] .markdown li',
  '[data-message-author-role="assistant"] .markdown h1',
  '[data-message-author-role="assistant"] .markdown h2',
  '[data-message-author-role="assistant"] .markdown h3',
  '[data-message-author-role="assistant"] .markdown h4',
  '[data-message-author-role="assistant"] .markdown h5',
  '[data-message-author-role="assistant"] .markdown h6',
  '[data-message-author-role="assistant"] .markdown blockquote',
  '[data-message-author-role="assistant"] .markdown pre',
  '[data-message-author-role="assistant"] .markdown td',
  '[data-message-author-role="assistant"] .markdown th',
].join(',\n') + ' {\n  unicode-bidi: plaintext !important;\n  text-align: start !important;\n}';
