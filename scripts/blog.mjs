#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

const DEFAULT_EDITOR = 'hx';

function sanitizeFilename(rawTitle) {
  return rawTitle
    .trim()
    .replace(/[\\/:*?"<>|]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * 生成预设 Markdown 内容
 */
function buildPresetContent(title, year, dateStr) {
  return `---
title: ${title}
date: ${dateStr}
tags: []
description:
sidebar: false
outline: false
---

`;
}

/**
 * 使用预设编辑器 hx 打开文件
 */
function openInEditor(filePath) {
  const editorCmd = (process.env.VISUAL || process.env.EDITOR || DEFAULT_EDITOR).trim();
  const [cmd, ...args] = editorCmd.split(/\s+/);

  const result = spawnSync(cmd, [...args, filePath], {
    stdio: 'inherit',
  });

  if (result.error) {
    console.error(`无法启动编辑器 "${editorCmd}"：${result.error.message}`);
    process.exitCode = 1;
  }
}

async function main() {
  const title = process.argv.slice(2).join(' ').trim();
  if (!title) {
    console.error('用法：node blog.mjs <title>');
    process.exitCode = 1;
    return;
  }

  const now = new Date();
  const year = String(now.getFullYear());
  const dateStr = now.toISOString().slice(0, 10);

  const fileName = sanitizeFilename(title);
  if (!fileName) {
    console.error('错误：无法从输入的 title 生成合法的文件名。');
    process.exitCode = 1;
    return;
  }

  const targetDir = path.resolve(process.cwd(), 'content', 'blog', year);
  const targetFile = path.join(targetDir, `${fileName}.md`);

  await fs.mkdir(targetDir, { recursive: true });

  try {
    await fs.access(targetFile);
    console.log(`文档已存在，直接打开：${path.relative(process.cwd(), targetFile)}`);
  } catch {
    const content = buildPresetContent(title, year, dateStr);
    await fs.writeFile(targetFile, content, 'utf8');
    console.log(`已创建文档：${path.relative(process.cwd(), targetFile)}`);
  }

  openInEditor(targetFile);
}

main().catch((err) => {
  console.error('执行失败：', err);
  process.exitCode = 1;
});
