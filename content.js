(() => {
  // src/lib/storage.js
  function getCandidateKeys(h) {
    return h.startsWith("www.") ? [h, h.slice(4)] : [h, "www." + h];
  }

  // src/lib/config.js
  var DEFAULT_RTL_HOSTNAMES = /* @__PURE__ */ new Set([
    "www.youtube.com",
    "youtube.com",
    "studio.youtube.com"
  ]);
  var CHATGPT_HOSTNAMES = /* @__PURE__ */ new Set([
    "chatgpt.com",
    "www.chatgpt.com"
  ]);
  function resolveRtl(hostname2, cfg, enabled) {
    if (!enabled) return false;
    if (cfg && typeof cfg === "object" && Object.prototype.hasOwnProperty.call(cfg, "rtl")) {
      return cfg.rtl;
    }
    return DEFAULT_RTL_HOSTNAMES.has(hostname2);
  }

  // src/lib/css.js
  var ICON_EXCLUSIONS = ':not([class*="icon"]):not([class*="Icon"]):not(.material-icons):not(.material-icons-outlined):not(.fa):not(.fas):not(.far):not(.fab):not(.fal):not(i):not(.glyphicon):not([class*="gm-"]):not(.google-symbols):not(.material-symbols-outlined):not(.material-symbols-rounded):not(.material-symbols-sharp):not(.material-symbols):not([aria-hidden="true"]):not(.google-material-icons *)';
  function buildFontCss(font) {
    const safe = String(font).replace(/["\\]/g, "\\$&");
    return `*${ICON_EXCLUSIONS} { font-family: "${safe}" !important; }`;
  }
  var RTL_CSS = `
html:not([dir="rtl"]) body * {
  unicode-bidi: plaintext !important;
}
/* Isolated inline text is invisible to its block's direction detection, so
   un-isolate text wrappers. Links stay isolated: "@user \u0633\u0644\u0627\u0645" is still RTL. */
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
/* Studio pins "...Read more" over the bottom-right corner, where RTL lines start.
   Move it to the left, where they end, with a Persian label. The content script
   sets dir="auto" on #content-text so :dir() works for single-paragraph comments.
   ponytail: any RTL paragraph flips the button; CSS can't tell which one is cut off. */
ytcp-comment #content-text:is(:dir(rtl), :has(> :dir(rtl))) + #more {
  right: auto !important;
  left: 0 !important;
  direction: rtl !important;
  padding-right: 32px !important;
  font-size: 0 !important;
  color: #00796b !important;
  background: linear-gradient(to left, transparent, var(--read-more-background-color, #fff) 28px) !important;
}
ytcp-comment #content-text:is(:dir(rtl), :has(> :dir(rtl))) + #more::after {
  content: "\u0628\u06CC\u0634\u062A\u0631 \u0628\u062E\u0648\u0627\u0646\u06CC\u062F \u2193";
  font-size: 1.3rem;
}
ytcp-comment #content-text + #more:hover::after {
  text-decoration: underline;
  text-underline-offset: 4px;
}
html[dark] ytcp-comment #content-text:is(:dir(rtl), :has(> :dir(rtl))) + #more {
  color: #4db6ac !important;
}`;
  var GENERAL_RTL_CSS = '[lang|="ar"], [lang|="fa"], [lang|="he"], [lang|="ur"], [dir="rtl"] {\n  unicode-bidi: plaintext !important;\n  text-align: start !important;\n}';
  var CHATGPT_RTL_CSS = [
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
    '[data-message-author-role="assistant"] .markdown th'
  ].join(",\n") + " {\n  unicode-bidi: plaintext !important;\n  text-align: start !important;\n}";

  // src/content.js
  var STYLE_ID = "font-changer-style";
  var RTL_STYLE_ID = "glyphy-rtl-style";
  var hostname = location.hostname;
  var candidateKeys = getCandidateKeys(hostname);
  function applyFont(font) {
    let style = document.getElementById(STYLE_ID);
    if (!style) {
      style = document.createElement("style");
      style.id = STYLE_ID;
      (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = buildFontCss(font);
  }
  function removeFont() {
    const style = document.getElementById(STYLE_ID);
    if (style) style.remove();
  }
  function applyRtlFix(css) {
    let style = document.getElementById(RTL_STYLE_ID);
    if (!style) {
      style = document.createElement("style");
      style.id = RTL_STYLE_ID;
      (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = css;
  }
  function removeRtlFix() {
    const style = document.getElementById(RTL_STYLE_ID);
    if (style) style.remove();
  }
  function markStudioComments() {
    document.querySelectorAll("ytcp-comment #content-text:not([dir])").forEach((el) => {
      el.dir = "auto";
    });
  }
  var studioObserver = new MutationObserver(markStudioComments);
  function render(config) {
    const enabled = config ? config.enabled !== false : false;
    const rtl = resolveRtl(hostname, config, enabled);
    studioObserver.disconnect();
    if (rtl && hostname === "studio.youtube.com") {
      markStudioComments();
      studioObserver.observe(document, { childList: true, subtree: true });
    }
    if (rtl) {
      let css;
      if (DEFAULT_RTL_HOSTNAMES.has(hostname)) {
        css = RTL_CSS;
      } else if (CHATGPT_HOSTNAMES.has(hostname)) {
        css = CHATGPT_RTL_CSS;
      } else {
        css = GENERAL_RTL_CSS;
      }
      applyRtlFix(css);
    } else {
      removeRtlFix();
    }
    if (enabled && config.font) {
      applyFont(config.font);
    } else {
      removeFont();
    }
  }
  chrome.storage.local.get(candidateKeys, (data) => {
    const cfg = candidateKeys.map((k) => data[k]).find((v) => v !== void 0);
    render(cfg);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    const hit = candidateKeys.find((k) => Object.prototype.hasOwnProperty.call(changes, k));
    if (hit) render(changes[hit].newValue);
  });
})();
