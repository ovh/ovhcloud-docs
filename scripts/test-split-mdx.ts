#!/usr/bin/env npx tsx
/**
 * Tests for the options of Rspress's `remarkSplitMdx` (config/llms-split.ts).
 * Run: npx tsx scripts/test-split-mdx.ts   (part of `pnpm llms:test`)
 *
 * Runs Rspress's own split on MDX shaped like our guides and checks what
 * reaches the `.md`: a text expression is copied as is, while a JSX element
 * left in the tree is rendered by React (react-render-to-markdown), which
 * writes `<br>` as a bare line break, even in a table cell.
 */
import { remarkSplitMdx } from '@rspress/core/dist/node/ssg-md/remarkSplitMdx.js';
import type { Node, Parent } from 'mdast';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { remarkSplitMdxOptions } from '../config/llms-split';

let passed = 0;
const failures: string[] = [];
function check(label: string, condition: boolean, detail = ''): void {
  if (condition) passed += 1;
  else failures.push(detail ? `${label}\n${detail}` : label);
}

type SplitNode = Node & {
  name?: string | null;
  value?: string;
  data?: { estree?: { body?: { expression?: { value?: unknown } }[] } };
};

/** The text copied into the `.md`, and the elements left to React. */
function split(src: string): { text: string; rendered: string[] } {
  const tree = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkMdx)
    .parse(src);
  remarkSplitMdx(remarkSplitMdxOptions)(tree);
  let text = '';
  const rendered: string[] = [];
  const walk = (node: Node) => {
    const { type, name, value, data } = node as SplitNode;
    if (/^mdx(Text|Flow)Expression$/.test(type)) {
      const literal = data?.estree?.body?.[0]?.expression?.value;
      text += typeof literal === 'string' ? literal : (value ?? '');
    } else if (/^mdxJsx/.test(type) && name) {
      rendered.push(name);
    }
    for (const child of (node as Parent).children ?? []) walk(child);
  };
  walk(tree);
  return { text, rendered };
}

// --- A table keeps one line per row ---
{
  const { text, rendered } = split(
    '| Account | Documents |\n|---|---|\n| Individual | - ID card<br/><br/>- Proof of address<br/>- Bill |\n| Company | - ID card<br/>- Registration |\n',
  );
  const rows = text.split('\n').filter((l) => l.startsWith('|'));
  check(
    'a <br> in a table cell stays in the copied text',
    text.includes('ID card<br /><br />- Proof of address<br />- Bill'),
    text,
  );
  check('the <br> is not left to React', !rendered.includes('br'));
  check(
    'every row of the table stays on one line',
    rows.length === 4 && rows.every((l) => l.trimEnd().endsWith('|')),
    text,
  );
}

// --- Footnote and chemical markers keep their tag ---
{
  const { text, rendered } = split(
    '| Criterion | Value |\n|---|---|\n| Hosting | No<sup>1</sup> |\n\nH<sub>2</sub>O and <sup>1</sup> : the note.\n',
  );
  check('<sup> is copied as written', text.includes('No<sup>1</sup> |'), text);
  check('<sub> is copied as written', text.includes('H<sub>2</sub>O'), text);
  check(
    'neither is left to React',
    !rendered.includes('sup') && !rendered.includes('sub'),
  );
}

// --- Components are still rendered ---
{
  const { rendered } = split(
    '- Offers:\n    <Region zones={[\'eu\']}>\n    - MX Plan\n    </Region>\n- Open <ManagerLink to="/x">the console</ManagerLink>.\n',
  );
  check(
    'a nested <Region> and <ManagerLink> are still rendered',
    rendered.includes('Region') && rendered.includes('ManagerLink'),
    rendered.join(', '),
  );
}

console.log(`split-mdx: ${passed} passed, ${failures.length} failed`);
if (failures.length) {
  for (const f of failures) console.error(`✗ ${f}\n`);
  process.exit(1);
}
