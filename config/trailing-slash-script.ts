/**
 * Inline <head> script: strips the trailing slash from a locale-prefixed path
 * (`/fr/guides/foo/` → `/fr/guides/foo`) and replace()s to it before React
 * mounts, so the 404 page never flashes. Excludes `/` and bare locale roots
 * (`/fr/`, `/en/`, …). Pure DOM, no dependency.
 *
 * Where it runs:
 * - Production: only in each locale's 404.html, injected by
 *   scripts/combine-builds.ts. cleanUrls emits flat files (`foo.html`), so the
 *   static server answers `/<locale>/…/foo/` with that locale's 404.html: it
 *   is the only page a slash URL can load. On any other page the script would
 *   do nothing, but its `location.replace(` in <head> is what agent checks
 *   (afdocs `redirect-behavior`) count as a JavaScript redirect.
 * - Dev (rspress.config.ts): every page, as before, whatever page the dev
 *   server answers a slash URL with.
 */
export const trailingSlashScript = [
  '(function(){var p=location.pathname;',
  'if(/^\\/(fr|en|de|es|it|pl|pt)\\/.+\\/$/.test(p)){',
  'location.replace(p.replace(/\\/+$/,"")+location.search+location.hash);',
  '}})();',
].join('');

const TAG = `<script>${trailingSlashScript}</script>`;

/**
 * Returns a 404 page with the script as the first element after
 * `<meta charset>` (or after `<head>` when there is none). Unchanged when the
 * script is already there, so the post-build step can run twice. Throws when
 * the page has no <head>: a template change must not drop the redirect
 * silently.
 */
export function injectTrailingSlashScript(html: string): string {
  if (html.includes(TAG)) return html;
  const anchor =
    /<meta\s+charset=[^>]*>/i.exec(html) ?? /<head\b[^>]*>/i.exec(html);
  if (!anchor) {
    throw new Error('No <head> to inject the trailing-slash script into');
  }
  const at = anchor.index + anchor[0].length;
  return `${html.slice(0, at)}\n${TAG}${html.slice(at)}`;
}
