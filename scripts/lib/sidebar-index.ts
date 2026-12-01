/**
 * Line-level edits of the sidebar source of truth, config/sidebar/index.md,
 * for the page:create and page:delete CLIs.
 *
 * The file is edited as text, never re-serialised, so every line the CLI
 * does not touch (markers, spacing, comments) stays byte-identical. The line
 * grammar follows config/sidebar/parser.ts: one `+ ` item per line, 4 spaces
 * per level, `[Label](ref)` then optional trailing `{key=value}` markers. A
 * ref with a `/` is a guide (the docs path below `guides/`, no extension); a
 * ref without one is a section; `products/…` is a product.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const INDEX_MD = path.resolve(
  __dirname,
  '../../config/sidebar/index.md',
);

const INDENT = '    ';

interface IndexLine {
  /** 0-based line number in index.md */
  lineNo: number;
  indent: number;
  label: string;
  ref: string | null;
  markers: Record<string, string>;
  kind: 'universe' | 'product' | 'section' | 'guide';
}

export interface SidebarGroupInfo {
  lineNo: number;
  indent: number;
  /** Labels from the universe down to this group, joined with " > " */
  trail: string;
  /** Refs of the guides placed directly under this group */
  guideRefs: string[];
}

export interface GuidePlacement {
  lineNo: number;
  /** The line as it appears in index.md, trimmed */
  text: string;
  /** Trail of the group it sits in */
  trail: string;
}

/** `guides/web-cloud/domains/foo` → `web-cloud/domains/foo` */
export function pagePathToRef(pagePath: string): string {
  return pagePath.replace(/^guides\//, '');
}

function readLines(): string[] {
  return fs.readFileSync(INDEX_MD, 'utf-8').split('\n');
}

function writeLines(lines: string[]): void {
  fs.writeFileSync(INDEX_MD, lines.join('\n'), 'utf-8');
}

function parseLine(line: string, lineNo: number): IndexLine | null {
  if (!/^\s*\+\s/.test(line)) return null;
  const leading = line.match(/^(\s*)/)?.[1].length ?? 0;
  const indent = Math.floor(leading / 4);
  let stripped = line.replace(/^\s*\+\s+/, '');

  const markers: Record<string, string> = {};
  const markerRe = /\s*\{([a-zA-Z]+)=([^}]+)\}\s*$/;
  let m = stripped.match(markerRe);
  while (m !== null) {
    markers[m[1]] = m[2].trim();
    stripped = stripped.slice(0, m.index ?? stripped.length).trimEnd();
    m = stripped.match(markerRe);
  }

  const link = stripped.match(/^\[([^\]]+)\]\(([^)]+)\)/);
  const label = link ? link[1] : stripped.trim();
  const ref = link ? link[2] : null;

  let kind: IndexLine['kind'];
  if (indent === 0 && !ref) kind = 'universe';
  else if (ref?.startsWith('products/')) kind = 'product';
  else if (ref?.includes('/')) kind = 'guide';
  else kind = 'section';

  return { lineNo, indent, label, ref, markers, kind };
}

/** Walks index.md once, yielding each item with the trail of its parents. */
function walk(lines: string[]): { item: IndexLine; parents: IndexLine[] }[] {
  const out: { item: IndexLine; parents: IndexLine[] }[] = [];
  const stack: IndexLine[] = [];
  lines.forEach((line, i) => {
    const item = parseLine(line, i);
    if (!item) return;
    while (stack.length && stack[stack.length - 1].indent >= item.indent) {
      stack.pop();
    }
    out.push({ item, parents: [...stack] });
    if (item.kind !== 'guide') stack.push(item);
  });
  return out;
}

function trailOf(items: IndexLine[]): string {
  return items.map((p) => p.markers.label ?? p.label).join(' > ');
}

/** Every placement of a guide in index.md (a guide can be listed twice). */
export function findGuidePlacements(ref: string): GuidePlacement[] {
  const lines = readLines();
  return walk(lines)
    .filter(({ item }) => item.kind === 'guide' && item.ref === ref)
    .map(({ item, parents }) => ({
      lineNo: item.lineNo,
      text: lines[item.lineNo].trim(),
      trail: trailOf(parents),
    }));
}

/** Groups whose `{landing=…}` marker points to this page. */
export function findLandingUses(ref: string): GuidePlacement[] {
  const lines = readLines();
  return walk(lines)
    .filter(({ item }) => item.kind !== 'guide' && item.markers.landing === ref)
    .map(({ item, parents }) => ({
      lineNo: item.lineNo,
      text: lines[item.lineNo].trim(),
      trail: trailOf([...parents, item]),
    }));
}

/**
 * Removes every placement of the guide. Returns the number of lines removed.
 * Landing markers are left alone: the caller warns about them instead.
 */
export function removeGuidePlacements(ref: string): number {
  const lines = readLines();
  const toRemove = new Set(
    walk(lines)
      .filter(({ item }) => item.kind === 'guide' && item.ref === ref)
      .map(({ item }) => item.lineNo),
  );
  if (toRemove.size === 0) return 0;
  writeLines(lines.filter((_, i) => !toRemove.has(i)));
  return toRemove.size;
}

/** Every product and section of the index, in file order. */
export function listGroups(): SidebarGroupInfo[] {
  const entries = walk(readLines());
  const groups = new Map<number, SidebarGroupInfo>();
  for (const { item, parents } of entries) {
    if (item.kind === 'product' || item.kind === 'section') {
      groups.set(item.lineNo, {
        lineNo: item.lineNo,
        indent: item.indent,
        trail: trailOf([...parents, item]),
        guideRefs: [],
      });
    }
    if (item.kind === 'guide' && item.ref && parents.length) {
      groups.get(parents[parents.length - 1].lineNo)?.guideRefs.push(item.ref);
    }
  }
  return [...groups.values()];
}

/**
 * Groups that already hold guides from the same folder as `ref`, most such
 * guides first. Empty when the folder is new to the sidebar.
 */
export function suggestGroups(ref: string): SidebarGroupInfo[] {
  const dir = path.posix.dirname(ref);
  const count = (g: SidebarGroupInfo) =>
    g.guideRefs.filter((r) => path.posix.dirname(r) === dir).length;
  return listGroups()
    .filter((g) => count(g) > 0)
    .sort((a, b) => count(b) - count(a));
}

/**
 * Adds `+ [label](ref)` under the group declared at `groupLineNo`, after the
 * guides placed directly under it (so before its sub-groups, matching the
 * order landing pages list them in). Returns the 1-based line written.
 */
export function insertGuide(
  groupLineNo: number,
  label: string,
  ref: string,
): number {
  const lines = readLines();
  const group = parseLine(lines[groupLineNo], groupLineNo);
  if (!group || group.kind === 'guide' || group.kind === 'universe') {
    throw new Error(
      `index.md line ${groupLineNo + 1} is not a product or section`,
    );
  }

  let insertAt = groupLineNo + 1;
  for (let i = groupLineNo + 1; i < lines.length; i++) {
    const item = parseLine(lines[i], i);
    if (!item) continue;
    if (item.indent <= group.indent) break; // left the group
    if (item.indent === group.indent + 1 && item.kind !== 'guide') break; // first sub-group
    if (item.indent === group.indent + 1) insertAt = i + 1;
  }

  // A `]` in a label would end the link text the parser reads.
  const safeLabel = label.replace(/[[\]]/g, '');
  lines.splice(
    insertAt,
    0,
    `${INDENT.repeat(group.indent + 1)}+ [${safeLabel}](${ref})`,
  );
  writeLines(lines);
  return insertAt + 1;
}
