import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zodToJsonSchema } from 'zod-to-json-schema';
import { templateDefinitionSchema, overridePatchSchema } from '../src/template-schema.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, '..', 'generated');

const specs = [
  ['template-definition.json', templateDefinitionSchema, 'TemplateDefinition'],
  ['override-patch.json', overridePatchSchema, 'OverridePatch'],
];

await mkdir(outDir, { recursive: true });

for (const [fileName, schema, name] of specs) {
  const jsonSchema = zodToJsonSchema(schema, {
    name,
    $refStrategy: 'none',
  });
  const path = join(outDir, fileName);
  await writeFile(path, `${JSON.stringify(jsonSchema, null, 2)}\n`, 'utf-8');
  console.warn('wrote', path);
}
