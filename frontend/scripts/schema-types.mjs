import fs from 'node:fs';

const sql = fs.readFileSync('docs/database/BAV_Connect_V59_PostgreSQL.sql', 'utf8');
const pascal = value => value.split('_').map(part => part[0].toUpperCase() + part.slice(1)).join('');
const enums = new Map([...sql.matchAll(/CREATE TYPE (\w+) AS ENUM \(([^;]+)\);/g)].map(match => [match[1], match[2]]));
const lines = [
  '// Row contracts generated from the supplied V59 SQL snapshot.',
  'export type UUID = string;',
  'export type Timestamp = string;',
  'export type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };',
  '',
];
for (const [name, values] of enums) lines.push(`export type ${pascal(name)} = ${values.split(',').map(value => value.trim()).join(' | ')};`);
const tables = [];
for (const table of sql.matchAll(/CREATE TABLE (\w+) \(\r?\n([\s\S]*?)\r?\n\);/g)) {
  const name = table[1];
  tables.push(name);
  lines.push('', `export interface ${pascal(name)}Row {`);
  for (const line of table[2].split('\n')) {
    const column = line.match(/^\s{4}(\w+)\s+(uuid|varchar(?:\(\d+\))?|text|boolean|integer|smallint|bigint|timestamptz|numeric(?:\([\d,]+\))?|jsonb|[a-z_]+)\b(.*)/);
    if (!column || /^(CHECK|UNIQUE|PRIMARY|FOREIGN|CONSTRAINT)$/.test(column[1])) continue;
    const [, key, type, constraints] = column;
    let tsType = enums.has(type) ? pascal(type) : ({uuid:'UUID',timestamptz:'Timestamp',boolean:'boolean',integer:'number',smallint:'number',bigint:'string',jsonb:'JsonValue'}[type] || (type.startsWith('numeric') ? 'number' : 'string'));
    const primary = constraints.includes('PRIMARY KEY') || new RegExp(`PRIMARY KEY \\([^)]*\\b${key}\\b`).test(table[2]);
    if (!constraints.includes('NOT NULL') && !primary) tsType += ' | null';
    lines.push(`  ${key}: ${tsType};`);
  }
  lines.push('}');
}
lines.push('', 'export interface DatabaseRows {', ...tables.map(name => `  ${name}: ${pascal(name)}Row;`), '}', '');
fs.mkdirSync('frontend/src/types', {recursive:true});
fs.writeFileSync('frontend/src/types/database.ts', lines.join('\n'));
console.log(`Generated ${tables.length} table contracts and ${enums.size} enums.`);
