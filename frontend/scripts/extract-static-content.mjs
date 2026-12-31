import fs from 'node:fs';
import vm from 'node:vm';

for (const [source, expression, target] of [
  ['terms.js', 'sections', 'terms/terms-content.ts'],
  ['about.js', '({members,steps})', 'about/about-content.ts'],
]) {
  const content = fs.readFileSync(`frontend/_legacy_prototype/${source}`, 'utf8').replaceAll('export function ', 'function ');
  const result = vm.runInNewContext(content + `\nJSON.stringify(${expression})`, {}, {timeout:1000});
  const name = source === 'terms.js' ? 'termsSections' : 'aboutContent';
  fs.writeFileSync(`frontend/src/features/${target}`, `// Static product copy preserved from V59.\nexport const ${name} = ${JSON.stringify(JSON.parse(result),null,2)} as const;\n`);
}
