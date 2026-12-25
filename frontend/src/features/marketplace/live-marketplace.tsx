'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Empty, PageHeading } from '@/components/ui/demo-ui';
import { kinds } from '@/lib/demo-constants';
import { catalogFilters } from '@/schemas/catalog';
import { getCategories, getListings } from '@/services/catalog';
import type { CatalogFilters, Category } from '@/types/catalog';
import { LiveListingCard } from './live-listing';

function flatten(categories: Category[]): Category[] {
  return categories.flatMap((category) => [category, ...flatten(category.children)]);
}

const defaults: CatalogFilters = { q: '', type: '', categoryId: '', sort: 'newest' };

export function LiveMarketplace({ exchange = false }: { exchange?: boolean }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const router = useRouter();
  const values = catalogFilters.safeParse({
    q: params.get('q') ?? '',
    type: exchange ? 'EXCHANGE' : (params.get('type') ?? ''),
    categoryId: params.get('categoryId') ?? '',
    sort: params.get('sort') ?? 'newest',
  }).data ?? { ...defaults, type: exchange ? 'EXCHANGE' : '' };
  const requestedPage = Number(params.get('page'));
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= 2_147_483_647
      ? requestedPage
      : 1;
  const filters = { ...values, page };
  const listings = useQuery({
    queryKey: ['listings', filters],
    queryFn: ({ signal }) => getListings(filters, signal),
  });
  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => getCategories(signal),
  });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(catalogFilters),
    values,
  });

  function navigate(next: CatalogFilters, targetPage: number) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) {
      if (value && defaults[key as keyof CatalogFilters] !== value) search.set(key, value);
    }
    if (exchange) search.delete('type');
    if (targetPage > 1) search.set('page', String(targetPage));
    const query = search.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <>
      <PageHeading
        title={exchange ? 'Trao đổi vật phẩm' : 'Marketplace'}
        sub="Khám phá vật phẩm từ cộng đồng sinh viên BAV."
      />
      <form onSubmit={handleSubmit((next) => navigate(next, 1))}>
        <div className="market-search">
          <Search size={21} />
          <input
            {...register('q')}
            placeholder="Tìm theo tên hoặc mô tả..."
            aria-label="Tìm kiếm"
          />
          <button className="primary" type="submit">
            Tìm kiếm
          </button>
        </div>
        {errors.q && <p role="alert">{errors.q.message}</p>}
        <div className="market-controls">
          <div className="filter-chips">
            {!exchange && (
              <select {...register('type')} aria-label="Loại vật phẩm">
                {kinds.map((kind) => (
                  <option key={kind.key} value={kind.key === 'ALL' ? '' : kind.key}>
                    {kind.label}
                  </option>
                ))}
              </select>
            )}
            <select {...register('categoryId')} aria-label="Danh mục">
              <option value="">Tất cả danh mục</option>
              {flatten(categories.data ?? []).map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <select {...register('sort')} aria-label="Sắp xếp">
            <option value="newest">Mới nhất</option>
            <option value="price_asc">Giá thấp đến cao</option>
            <option value="price_desc">Giá cao đến thấp</option>
          </select>
        </div>
      </form>
      {categories.isError && (
        <p role="status">
          Chưa tải được danh mục.{' '}
          <button className="text-link" onClick={() => void categories.refetch()}>
            Thử lại
          </button>
        </p>
      )}
      {listings.isPending && <p role="status">Đang tải vật phẩm…</p>}
      {listings.isError && (
        <div role="alert" className="empty">
          <p>Chưa tải được vật phẩm từ máy chủ.</p>
          <button className="secondary" onClick={() => void listings.refetch()}>
            Thử lại
          </button>
        </div>
      )}
      {listings.data && (
        <>
          <p className="result-count">{listings.data.meta.total} vật phẩm</p>
          <div className="product-grid">
            {listings.data.data.map((listing) => (
              <LiveListingCard key={listing.id} listing={listing} />
            ))}
          </div>
          {listings.data.data.length === 0 && (
            <Empty title="Chưa có vật phẩm" sub="Thử điều chỉnh từ khóa hoặc bộ lọc." />
          )}
          {(page > 1 || listings.data.meta.totalPages > 1) && (
            <nav className="mt-5 flex items-center gap-3" aria-label="Phân trang">
              <button
                className="secondary"
                disabled={page <= 1}
                onClick={() => navigate(values, page - 1)}
              >
                Trang trước
              </button>
              <span>Trang {page}</span>
              <button
                className="secondary"
                disabled={page >= listings.data.meta.totalPages}
                onClick={() => navigate(values, page + 1)}
              >
                Trang sau
              </button>
            </nav>
          )}
        </>
      )}
    </>
  );
}
