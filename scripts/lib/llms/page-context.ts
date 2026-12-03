/**
 * Tell an agent reading one page's `.md` where that page sits.
 *
 * The web page's breadcrumb only keeps the levels that have a page of their
 * own (theme/components/Breadcrumbs/trail.ts), so it no longer names the
 * universe. An agent that fetched a single `.md` still needs that context, and
 * the shortest way to the rest of the product: this pass writes both into the
 * file, from the llms model (./model.ts `context`), whose labels are already
 * localized and whose product indexes are the ones published under /llms/.
 *
 * - frontmatter: `product: "Public Cloud > Compute > Instance"` — universe,
 *   then every `products/` group down to the page (sections left out);
 * - the Rspress agent hint (`> For AI agents: …`) is replaced by one that
 *   names the product and links its own llms.txt / llms-full.txt first, then
 *   the locale-wide index.
 *
 * Orphans (no sidebar placement) keep their file as it is. Idempotent: a file
 * whose frontmatter already carries `product:` is left alone.
 */
import * as fs from 'node:fs';
import { fullPages, type LlmsLocaleModel, type LlmsProduct } from './model';

const AGENT_HINT_RE = /^> For AI agents:[^\n]*\n/m;
const FRONTMATTER_RE = /^---\n([\s\S]*?)\n---\n/;

export function agentHint(
  product: LlmsProduct,
  path: string[],
  urlBase: string,
): string {
  const base = `${urlBase}/llms/${product.slug}`;
  const full =
    fullPages(product).length > 0
      ? `, its full text at ${base}/llms-full.txt`
      : '';
  return `> For AI agents: this page belongs to ${path.join(' > ')}. The index of this product is available at ${base}/llms.txt${full}. The complete documentation index is available at ${urlBase}/llms.txt.\n`;
}

/** The `.md` text with the product line and hint, or null when unchanged. */
export function withPageContext(
  md: string,
  product: LlmsProduct,
  path: string[],
  urlBase: string,
): string | null {
  const fm = md.match(FRONTMATTER_RE);
  if (!fm || /^product:/m.test(fm[1])) return null;
  // JSON strings are valid YAML double-quoted scalars (escapes included).
  const head = `---\n${fm[1]}\nproduct: ${JSON.stringify(path.join(' > '))}\n---\n`;
  const body = md.slice(fm[0].length);
  const hint = agentHint(product, path, urlBase);
  const newBody = AGENT_HINT_RE.test(body)
    ? body.replace(AGENT_HINT_RE, hint)
    : body;
  return head + newBody;
}

/** Rewrite every placed page's `.md` in this locale's dist. */
export function applyPageContext(
  model: LlmsLocaleModel,
  urlBase: string,
): number {
  let written = 0;
  for (const { product, path, page } of model.context.values()) {
    const { mdPath } = page;
    if (!fs.existsSync(mdPath)) continue;
    const next = withPageContext(
      fs.readFileSync(mdPath, 'utf-8'),
      product,
      path,
      urlBase,
    );
    if (next === null) continue;
    // A symlinked `.md` would carry this locale's labels into another one.
    if (fs.lstatSync(mdPath).isSymbolicLink()) fs.unlinkSync(mdPath);
    fs.writeFileSync(mdPath, next);
    written++;
  }
  return written;
}
