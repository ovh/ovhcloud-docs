import { useEffect, useRef, useState } from 'react';
import './QRCodeViewer.css';

interface QRCodeViewerProps {
  /** Label for the textarea input. */
  label?: string;
}

/**
 * Turns the base64 `qrcode` field of an API response into a QR code image the
 * reader can scan. The value holds the peer's private key, so the whole tool
 * runs in a sandboxed iframe (scripts allowed, no same-origin): no script of
 * the page — analytics, tag manager, session replay — can read what the
 * reader pastes, nor catch its paste or key events. Decoding happens in the
 * browser only: nothing is sent anywhere.
 *
 * The page talks to the frame one way only: it sends the theme tokens. The
 * frame sends back its height, a number, and nothing else. Never add a
 * message that carries the pasted value out of the frame, and never add
 * `allow-same-origin` to the sandbox: either would undo the isolation.
 *
 * French strings only, as the guides that use it exist in French only; take
 * them from the locale if those guides are ever translated.
 */

/** Theme tokens the frame uses; their values are read from the page. */
const TOKENS = [
  '--ovh-font-sans',
  '--ovh-font-mono',
  '--ovh-fg',
  '--ovh-fg-2',
  '--ovh-field-bg',
  '--ovh-line',
  '--ovh-line-strong',
  '--ovh-btn',
  '--ovh-btn-ink',
  '--ovh-bg-soft',
  '--ovh-radius-field',
  '--ovh-radius-card',
  '--ovh-ease',
  '--rp-container-danger-text',
] as const;

const MSG_THEME = 'ovh-qrcode:theme';
const MSG_HEIGHT = 'ovh-qrcode:height';

function readTokens(): Record<string, string> {
  const style = getComputedStyle(document.documentElement);
  const out: Record<string, string> = {};
  for (const name of TOKENS) out[name] = style.getPropertyValue(name).trim();
  return out;
}

/**
 * The page's color scheme. The frame must declare the same one: when they
 * differ, the browser paints an opaque canvas behind the frame (white behind
 * the dark theme), and the light inks vanish on it.
 */
const readScheme = () =>
  getComputedStyle(document.documentElement).colorScheme || 'normal';

const SCHEME_RE = /^[a-z ]+$/;

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Values as CSS text; a value that could close the rule is dropped. */
const cssVars = (tokens: Record<string, string>) =>
  Object.entries(tokens)
    .filter(([, v]) => v && !/[;{}<]/.test(v))
    .map(([k, v]) => `${k}: ${v};`)
    .join(' ');

function frameDocument(
  label: string,
  tokens: Record<string, string>,
  scheme: string,
) {
  return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8">
<style>
:root { ${cssVars(tokens)} color-scheme: ${SCHEME_RE.test(scheme) ? scheme : 'normal'}; }
html, body { margin: 0; padding: 0; background: transparent; }
body { font-family: var(--ovh-font-sans, sans-serif); color: var(--ovh-fg); padding: 3px; }
label { display: block; font-weight: 600; margin-bottom: 0.5rem; }
textarea {
  display: block; width: 100%; box-sizing: border-box; padding: 0.75rem;
  font-family: var(--ovh-font-mono, monospace); font-size: 0.85rem;
  color: var(--ovh-fg); background: var(--ovh-field-bg);
  border: 1px solid var(--ovh-line-strong); border-radius: var(--ovh-radius-field);
  resize: vertical;
}
textarea:focus {
  outline: none; border-color: var(--ovh-btn);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--ovh-btn) 20%, transparent);
}
button {
  display: block; margin: 0.75rem auto 0; padding: 0.5rem 1rem;
  font: inherit; font-size: 0.875rem; font-weight: 500;
  color: var(--ovh-btn-ink); background: var(--ovh-btn);
  border: none; border-radius: var(--ovh-radius-field); cursor: pointer;
  transition: background 0.15s var(--ovh-ease);
}
button:hover:not(:disabled) { background: color-mix(in srgb, var(--ovh-btn) 85%, black); }
button:disabled { opacity: 0.5; cursor: not-allowed; }
.error { margin: 0.75rem 0 0; font-size: 0.875rem; text-align: center; color: var(--rp-container-danger-text); }
.preview {
  margin-top: 1.5rem; padding: 1.5rem; text-align: center;
  background: var(--ovh-bg-soft); border: 1px solid var(--ovh-line);
  border-radius: var(--ovh-radius-card);
}
/* Scaled up or down, a QR code keeps sharp modules; it needs its light quiet
   zone, in the dark theme too. */
.preview img {
  display: block; margin-inline: auto; width: 100%; max-width: 256px; height: auto;
  image-rendering: pixelated; background: #ffffff;
}
.preview p { margin: 0.75rem 0 0; font-size: 0.85rem; color: var(--ovh-fg-2); }
[hidden] { display: none !important; }
</style></head>
<body>
<label for="input">${escapeHtml(label)}</label>
<textarea id="input" rows="6" spellcheck="false" autocomplete="off"
  placeholder="Collez ici le contenu du champ « qrcode » de la réponse API…"></textarea>
<button id="go" type="button" disabled>Générer le QR code</button>
<p id="error" class="error" role="alert" hidden></p>
<div id="preview" class="preview" hidden>
  <img id="image" alt="QR code WireGuard">
  <p>Scannez ce QR code avec l'application WireGuard officielle pour importer la configuration.</p>
</div>
<script>
(function () {
  var input = document.getElementById('input');
  var go = document.getElementById('go');
  var error = document.getElementById('error');
  var preview = document.getElementById('preview');
  var image = document.getElementById('image');
  var TOKENS = ${JSON.stringify(TOKENS)};

  function fail(text) { error.textContent = text; error.hidden = false; }

  input.addEventListener('input', function () { go.disabled = !input.value.trim(); });

  go.addEventListener('click', function () {
    error.hidden = true;
    preview.hidden = true;
    image.removeAttribute('src');
    var cleaned = input.value.replace(/\\s/g, '');
    if (!cleaned) return fail('Aucune valeur fournie.');
    try { atob(cleaned); } catch (e) { return fail("La chaîne n'est pas un base64 valide."); }
    var url = 'data:image/png;base64,' + cleaned;
    var probe = new Image();
    probe.onload = function () { image.src = url; preview.hidden = false; };
    probe.onerror = function () { fail('La chaîne base64 ne contient pas une image PNG valide.'); };
    probe.src = url;
  });

  // Theme tokens and color scheme from the page, when its theme changes.
  // Only the listed custom properties are accepted.
  window.addEventListener('message', function (e) {
    if (e.source !== window.parent) return;
    var d = e.data;
    if (!d || d.type !== '${MSG_THEME}' || typeof d.tokens !== 'object') return;
    if (typeof d.scheme === 'string' && ${SCHEME_RE}.test(d.scheme)) document.documentElement.style.colorScheme = d.scheme;
    TOKENS.forEach(function (name) {
      var v = d.tokens[name];
      if (typeof v === 'string' && !/[;{}<]/.test(v)) document.documentElement.style.setProperty(name, v);
    });
  });

  // Height only: the page sizes the frame from it.
  function report() {
    window.parent.postMessage({ type: '${MSG_HEIGHT}', height: document.documentElement.scrollHeight }, '*');
  }
  new ResizeObserver(report).observe(document.body);
  report();
})();
</script>
</body></html>`;
}

export function QRCodeViewer({
  label = 'Base64 du QR code',
}: QRCodeViewerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  // Built once, on the client (the tokens are read from the page): rebuilding
  // it would reload the frame and wipe what the reader pasted.
  const [doc, setDoc] = useState<string | null>(null);
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    setDoc(frameDocument(label, readTokens(), readScheme()));
  }, [label]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== iframeRef.current?.contentWindow) return;
      const data = e.data as { type?: string; height?: number } | null;
      if (
        data?.type === MSG_HEIGHT &&
        typeof data.height === 'number' &&
        Number.isFinite(data.height)
      ) {
        setHeight(Math.ceil(data.height));
      }
    };
    window.addEventListener('message', onMessage);

    // Rspress toggles the `dark` class on <html>, then sets its
    // `color-scheme` in the style attribute: send the new theme on both.
    const observer = new MutationObserver(() => {
      iframeRef.current?.contentWindow?.postMessage(
        { type: MSG_THEME, tokens: readTokens(), scheme: readScheme() },
        '*',
      );
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style'],
    });

    return () => {
      window.removeEventListener('message', onMessage);
      observer.disconnect();
    };
  }, []);

  // `.md` export: an interactive tool, nothing to say in words.
  if (process.env.__SSR_MD__) return null;

  return (
    <div className="ovh-qrcode-viewer">
      {doc && (
        <iframe
          ref={iframeRef}
          className="ovh-qrcode-viewer__frame"
          title="Générateur de QR code WireGuard"
          // Scripts run, but in an opaque origin: the page cannot reach in.
          sandbox="allow-scripts"
          srcDoc={doc}
          style={height ? { height } : undefined}
        />
      )}
    </div>
  );
}

export default QRCodeViewer;
