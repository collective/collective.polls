/**
 * The docs of each block (`*.block.md`) are served by `@blocks-schema` next to
 * its schema. These tests keep the docs of the add-on in step with the blocks
 * it registers.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { ConfigType } from '@plone/registry';
import install from './blocks';

const packageRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);

/** The `*.block.md` files of the add-on, without the installed packages. */
function findBlockDocs(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      return entry.name === 'node_modules' ? [] : findBlockDocs(full);
    }
    return entry.name.endsWith('.block.md') ? [full] : [];
  });
}

/** The block a file documents, from its frontmatter. */
function documentedBlock(text: string): string | undefined {
  return /^---\r?\nblock: (\S+)\r?\n/.exec(text)?.[1];
}

/** The `json` examples of a file, parsed. */
function jsonExamples(text: string): unknown[] {
  const blocks = [...text.matchAll(/```json\r?\n([\s\S]*?)```/g)];
  return blocks.map((match) => JSON.parse(match[1]));
}

// The registry decides which blocks the add-on has
const config = { blocks: { blocksConfig: {} } } as unknown as ConfigType;
install(config);
const blockIds = Object.keys(
  (config.blocks as unknown as { blocksConfig: Record<string, unknown> })
    .blocksConfig,
);

const docs = findBlockDocs(packageRoot).map((file) => ({
  file: path.relative(packageRoot, file),
  block: documentedBlock(readFileSync(file, 'utf8')),
  text: readFileSync(file, 'utf8'),
}));

describe('the block docs of the Aurora add-on', () => {
  it('registers at least one block', () => {
    expect(blockIds.length).toBeGreaterThan(0);
  });

  it.each(blockIds)('documents the block %s in one docs.block.md', (id) => {
    const files = docs.filter((doc) => doc.block === id);
    expect(files.map((doc) => doc.file)).toHaveLength(1);
    expect(files[0].file.endsWith('docs.block.md')).toBe(true);
  });

  it.each(docs)('$file has a summary and an example of its block', (doc) => {
    // The first paragraph is the description in the list of blocks
    expect(doc.text.replace(/^---[\s\S]*?---\s*/, '')).toMatch(/^[A-Z]/);
    // The endpoint puts each block under a level 2 heading
    expect(doc.text).not.toMatch(/^#{1,2} /m);
    const examples = jsonExamples(doc.text);
    expect(examples.length).toBeGreaterThan(0);
    expect(examples[0]).toMatchObject({ '@type': doc.block });
  });
});
