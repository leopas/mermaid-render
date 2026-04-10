#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { renderDiagramToPngBuffer } from './src/index.js';

const [, , inPath, outPath] = process.argv;
if (!inPath || !outPath) {
  console.error('Uso: mermaid-studio-render <entrada.mmd> <saida.png>');
  process.exit(1);
}

const source = readFileSync(inPath, 'utf8');
const buf = await renderDiagramToPngBuffer({ source, template: {} }, { scale: 2 });
writeFileSync(outPath, buf);
console.log('OK', outPath);
