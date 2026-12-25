'use client';
import type { DemoAppState } from '@/hooks/use-demo-app';
import { BookOpen, RefreshCw, Sparkles } from 'lucide-react';
import { kindLabel } from '@/lib/demo-constants';
import { ProductPhoto, PageHeading, Empty } from '@/components/ui/demo-ui';

export function MatchingScreen({ state }: { state: DemoAppState }) {
  const { route, setDismissed, notify, showProduct, matches } = state;
  return (
    <>
      {route === 'matches' && (
        <>
          <PageHeading
            title="Smart Matching"
            sub="Gợi ý nhu cầu phù hợp, dựa trên vật phẩm, danh mục và từ khóa."
          >
            <button
              className="secondary"
              onClick={() => {
                setDismissed([]);
                notify('Đã làm mới gợi ý demo.');
              }}
            >
              <RefreshCw size={18} /> Làm mới
            </button>
          </PageHeading>
          <div className="matching-hero">
            <div>
              <span className="campus-label">
                <Sparkles size={17} /> GHÉP NỐI THÔNG MINH
              </span>
              <h2>
                Cho mỗi vật phẩm
                <br />
                một kết nối mới.
              </h2>
              <p>
                Khám phá đề xuất tự động dựa trên các nhu cầu đối ứng. Điểm tương đồng được tính thử
                từ từ khóa, loại nhu cầu và ngân sách; không phải xác suất thành công.
              </p>
            </div>
            <div className="match-visual">
              <div className="match-orbit" />
              <div className="match-node left">
                <BookOpen size={36} />
                <small>Nhu cầu</small>
              </div>
              <div className="match-connector" />
              <div
                className="match-core"
                style={{ '--score': (matches[0]?.score || 0) + '%' } as React.CSSProperties}
              >
                <div>
                  <b>{matches.length ? matches[0].score + '%' : '—'}</b>
                  <span>Điểm phù hợp</span>
                </div>
              </div>
              <div className="match-connector" />
              <div className="match-node right">
                <RefreshCw size={36} />
                <small>Vật phẩm</small>
              </div>
            </div>
          </div>
          <div className="section-head top-gap">
            <h2>Gợi ý trong cộng đồng</h2>
            <span className="muted">Dữ liệu demo</span>
          </div>
          <div className="matches-list">
            {matches.map((m) => (
              <div className="match-card" key={m.id}>
                <div className="match-pair">
                  <div>
                    <ProductPhoto p={m.a!} />
                    <b>{m.a!.title}</b>
                    <small>
                      {m.a!.owner} · {kindLabel(m.a!.kind)}
                    </small>
                  </div>
                  <div className="match-score">
                    <div>
                      <RefreshCw size={18} />
                      <b>{m.score}%</b>
                    </div>
                    <span>Phù hợp</span>
                  </div>
                  <div>
                    <ProductPhoto p={m.b!} />
                    <b>{m.b!.title}</b>
                    <small>
                      {m.b!.owner} · {kindLabel(m.b!.kind)}
                    </small>
                  </div>
                </div>
                <div className="match-footer">
                  <p>
                    <Sparkles size={17} />
                    {m.why}
                  </p>
                  <button className="secondary" onClick={() => setDismissed((x) => [...x, m.id])}>
                    Bỏ qua
                  </button>
                  <button className="primary" onClick={() => showProduct(m.b!)}>
                    Xem vật phẩm
                  </button>
                </div>
              </div>
            ))}
          </div>
          {matches.length === 0 && (
            <Empty
              title="Chưa có kết nối phù hợp"
              sub="Thử đăng nhu cầu mới hoặc làm mới các đề xuất."
            />
          )}
        </>
      )}
    </>
  );
}
