import fs from 'node:fs/promises';
import path from 'node:path';

const TARGET_DIRS = ['content'];
const EXTENSIONS = new Set(['.md', '.mdx']);

async function collectFiles(dir) {
  const results = [];
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch (err) {
    if (err.code === 'ENOENT') return results;
    throw err;
  }

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectFiles(fullPath)));
    } else if (entry.isFile() && EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      results.push(fullPath);
    }
  }
  return results;
}

function parseFrontmatterBlocks(rawYaml) {
  const lines = rawYaml.split(/\n/);
  let blocks = new Map();

  for (const line of lines) {
    if (!line.includes(": ")) {
      console.log(`warning: ${line}`)
    }
    let kv = line.split(": ")
    blocks.set(kv[0], kv[1])
  }

  return blocks;
}

function sortFrontmatter(rawYaml) {
  const blocks = parseFrontmatterBlocks(rawYaml);
  if (blocks.size === 0) return rawYaml;
  const extraBlocks = [];
  if (blocks.has("title")) {
    extraBlocks.push(`title: ${blocks.get("title")}`)
    blocks.delete("title")
  }
  if (blocks.has("date")) {
    extraBlocks.push(`date: ${blocks.get("date")}`)
    blocks.delete("date")
  }
  if (blocks.has("tags")) {
    extraBlocks.push(`tags: ${blocks.get("tags")}`)
    blocks.delete("tags")
  }
  if (blocks.has("description")) {
    extraBlocks.push(`description: ${blocks.get("description")}`)
    blocks.delete("description")
  }
  if (blocks.has("sidebar")) {
    extraBlocks.push(`sidebar: ${blocks.get("sidebar")}`)
    blocks.delete("sidebar")
  } else {
    extraBlocks.push(`sidebar: false`)
  }
  if (blocks.has("outline")) {
    extraBlocks.push(`outline: ${blocks.get("outline")}`)
    blocks.delete("outline")
  } else {
    extraBlocks.push(`outline: false`)
  }
  if (blocks.has("footer")) {
    extraBlocks.push(`footer: ${blocks.get("footer")}`)
    blocks.delete("footer")
  }
  for (const [k, v] of blocks) {
    extraBlocks.push(`${k}: ${v}`)
  }

  return extraBlocks.join("\n")
}

function formatMarkdownContent(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---(\n|$)/);
  if (!match) return null;

  const originalYaml = match[1];
  const rest = content.slice(match[0].length);
  const sortedYaml = sortFrontmatter(originalYaml);

  if (sortedYaml === originalYaml) return null;

  const separator = rest.startsWith('\n') || rest === '' ? '' : '\n';
  return `---\n${sortedYaml}\n---\n${separator}${rest}`;
}

async function main() {
  const allFiles = [];
  for (const dir of TARGET_DIRS) {
    allFiles.push(...(await collectFiles(dir)));
  }

  let updatedCount = 0;

  for (const file of allFiles) {
    const original = await fs.readFile(file, 'utf8');
    console.log(`Formatted: ${file}`);
    const formatted = formatMarkdownContent(original);

    if (formatted !== null && formatted !== original) {
      await fs.writeFile(file, formatted, 'utf8');
      updatedCount += 1;
      console.log(`Formatted: ${file}`);
    }
  }

  console.log(`Done. ${updatedCount} file(s) updated.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
