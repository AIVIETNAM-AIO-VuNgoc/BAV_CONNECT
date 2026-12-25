import type { Product } from '@/types/demo';
const normalized = (s: string) =>
  (s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .trim();
function relevance(a: string, b: string) {
  const x = normalized(a),
    y = normalized(b);
  if (!x || !y) return 0;
  if (x.includes(y) || y.includes(x)) return 1;
  const sa = new Set(x.split(/ +/).filter((t) => t.length > 1)),
    sb = new Set(y.split(/ +/).filter((t) => t.length > 1));
  return [...sa].filter((t) => sb.has(t)).length / Math.max(1, new Set([...sa, ...sb]).size);
}
export function rankMatches(products: Product[]) {
  const active = products.filter((p) => p.status === 'ACTIVE');
  const out: { id: string; a: Product; b: Product; score: number; why: string }[] = [];
  for (const a of active) {
    for (const b of active) {
      if (a.id === b.id || a.owner === b.owner) continue;
      if (a.kind === 'EXCHANGE' && b.kind === 'EXCHANGE' && a.id < b.id) {
        const x = relevance(a.want || '', b.title),
          y = relevance(b.want || '', a.title);
        if (x >= 0.25 && y >= 0.25) {
          const score = Math.round(60 + (40 * (x + y)) / 2);
          out.push({
            id: a.id + '-' + b.id,
            a,
            b,
            score,
            why: 'Nhu cầu trao đổi có từ khóa phù hợp theo hai chiều.',
          });
        }
      } else if (a.kind === 'WANTED' && (b.kind === 'SALE' || b.kind === 'GIVEAWAY')) {
        const x = relevance(a.title, b.title),
          budget = b.kind === 'GIVEAWAY' || b.price <= a.price || a.price === 0;
        if (x >= 0.3 && a.category === b.category) {
          out.push({
            id: a.id + '-' + b.id,
            a,
            b,
            score: Math.round(45 + 40 * x + (budget ? 10 : 0)),
            why: budget
              ? 'Tên vật phẩm, danh mục và ngân sách phù hợp.'
              : 'Tên vật phẩm phù hợp; giá cao hơn ngân sách.',
          });
        }
      }
    }
  }
  return out
    .filter((x) => x.score >= 60)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}
