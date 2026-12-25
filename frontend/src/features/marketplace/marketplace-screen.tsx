'use client';
import type { DemoAppState } from '@/hooks/use-demo-app';
import { Search, Plus, X, SlidersHorizontal } from 'lucide-react';
import { kinds, cats, routeTitles } from '@/lib/demo-constants';
import { PageHeading, Empty } from '@/components/ui/demo-ui';

export function MarketplaceScreen({ state }: { state: DemoAppState }) {
  const {
    route,
    products,
    favorites,
    query,
    setQuery,
    filter,
    setFilter,
    category,
    setCategory,
    sort,
    setSort,
    visible,
    card,
    openNew,
  } = state;
  return (
    <>
      {(route === 'marketplace' || route === 'exchange' || route === 'favorites') && (
        <>
          <PageHeading
            title={routeTitles[route]}
            sub={
              route === 'exchange'
                ? 'Trao món đồ bạn có, nhận món đồ bạn cần.'
                : route === 'favorites'
                  ? 'Những vật phẩm bạn quan tâm.'
                  : 'Khám phá vật phẩm từ cộng đồng sinh viên BAV.'
            }
          >
            <button className="primary" onClick={openNew}>
              <Plus size={19} /> Đăng vật phẩm
            </button>
          </PageHeading>
          {route !== 'favorites' && (
            <>
              <div className="market-search">
                <Search size={21} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm theo tên, mô tả, danh mục..."
                  aria-label="Tìm kiếm"
                />
                {query && (
                  <button className="icon-button" onClick={() => setQuery('')}>
                    <X size={17} />
                  </button>
                )}
              </div>
              <div className="market-controls">
                <div className="filter-chips">
                  {kinds
                    .filter((k) => route !== 'exchange' || k.key === 'EXCHANGE')
                    .map((k) => (
                      <button
                        key={k.key}
                        className={
                          filter === k.key || (route === 'exchange' && k.key === 'EXCHANGE')
                            ? 'active'
                            : ''
                        }
                        onClick={() => setFilter(k.key)}
                      >
                        <k.icon size={17} />
                        {k.label}
                      </button>
                    ))}
                </div>
                <select aria-label="Sắp xếp" value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="new">Mới nhất</option>
                  <option value="low">Giá thấp đến cao</option>
                  <option value="high">Giá cao đến thấp</option>
                </select>
              </div>
            </>
          )}
          <div className={route === 'favorites' ? '' : 'market-layout'}>
            {route !== 'favorites' && (
              <aside className="filter-panel">
                <div className="filter-title">
                  <SlidersHorizontal size={19} />
                  <h3>Bộ lọc</h3>
                </div>
                <h4>Danh mục</h4>
                {['Tất cả', ...cats.map((c) => c.name)].map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    className={category === c ? 'chosen' : ''}
                  >
                    <span>{c}</span>
                    <span>
                      {c === 'Tất cả'
                        ? products.filter((p) => p.status === 'ACTIVE').length
                        : products.filter((p) => p.status === 'ACTIVE' && p.category === c).length}
                    </span>
                  </button>
                ))}
                <button
                  className="reset-filter"
                  onClick={() => {
                    setCategory('Tất cả');
                    setFilter(route === 'exchange' ? 'EXCHANGE' : 'ALL');
                    setQuery('');
                    setSort('new');
                  }}
                >
                  Đặt lại bộ lọc
                </button>
              </aside>
            )}
            <div>
              <div className="result-count">
                {route === 'favorites'
                  ? products.filter((p) => favorites.includes(p.id)).length
                  : visible.length}{' '}
                vật phẩm
              </div>
              <div className={'product-grid ' + (route === 'favorites' ? '' : 'market-products')}>
                {(route === 'favorites'
                  ? products.filter((p) => favorites.includes(p.id))
                  : visible
                ).map(card)}
              </div>
              {(route === 'favorites' ? products.filter((p) => favorites.includes(p.id)) : visible)
                .length === 0 && (
                <Empty
                  title="Chưa có vật phẩm"
                  sub="Thử thay đổi bộ lọc hoặc lưu món đồ bạn yêu thích."
                />
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
