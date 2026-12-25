'use client';
import type { DemoAppState } from '@/hooks/use-demo-app';
import {
  House,
  Users,
  RefreshCw,
  LayoutDashboard,
  Package,
  CheckCircle2,
  Recycle,
  Flag,
  Eye,
} from 'lucide-react';
import { kinds, kindLabel, statusLabel } from '@/lib/demo-constants';
import { Avatar, ProductPhoto, PageHeading, Empty } from '@/components/ui/demo-ui';

export function AdminScreen({ state }: { state: DemoAppState }) {
  const {
    route,
    products,
    setProducts,
    txs,
    adminTab,
    setAdminTab,
    reports,
    setReports,
    notify,
    addNotice,
    go,
    completed,
    reused,
  } = state;
  return (
    <>
      {route === 'admin' && (
        <>
          <PageHeading
            title="Quản trị hệ thống"
            sub="Bảng điều khiển quản trị — chế độ mô phỏng, không có quyền truy cập server thật."
          >
            <button className="secondary" onClick={() => go('home')}>
              <House size={18} /> Về trang chủ
            </button>
          </PageHeading>
          <div className="admin-layout">
            <aside className="admin-side">
              {[
                { id: 'overview', name: 'Tổng quan', icon: LayoutDashboard },
                { id: 'listings', name: 'Kiểm duyệt vật phẩm', icon: Package },
                { id: 'reports', name: 'Báo cáo vi phạm', icon: Flag },
                { id: 'transactions', name: 'Giao dịch', icon: RefreshCw },
                { id: 'users', name: 'Người dùng demo', icon: Users },
              ].map((a) => (
                <button
                  key={a.id}
                  onClick={() => setAdminTab(a.id)}
                  className={adminTab === a.id ? 'active' : ''}
                >
                  <a.icon size={18} />
                  {a.name}
                </button>
              ))}
            </aside>
            <div className="admin-content">
              {adminTab === 'overview' && (
                <>
                  <div className="dashboard-stats admin-stats">
                    {[
                      { label: 'Vật phẩm', value: products.length, icon: Package },
                      {
                        label: 'Chờ kiểm duyệt',
                        value: products.filter((p) => p.status === 'PENDING').length,
                        icon: Eye,
                      },
                      { label: 'Giao dịch thành công', value: completed, icon: CheckCircle2 },
                      { label: 'Báo cáo', value: reports.length, icon: Flag },
                    ].map((s) => (
                      <div key={s.label}>
                        <s.icon size={23} />
                        <b>{s.value}</b>
                        <span>{s.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="admin-charts">
                    <div className="chart-card">
                      <h3>Vật phẩm theo hình thức</h3>
                      {kinds.slice(1).map((k) => (
                        <div className="bar-row" key={k.key}>
                          <span>{k.label}</span>
                          <div>
                            <i
                              style={{
                                width:
                                  (products.filter((p) => p.kind === k.key).length /
                                    Math.max(1, products.length)) *
                                    100 +
                                  '%',
                              }}
                            />
                          </div>
                          <b>{products.filter((p) => p.kind === k.key).length}</b>
                        </div>
                      ))}
                    </div>
                    <div className="chart-card green-card">
                      <Recycle size={42} />
                      <h3>Green Impact</h3>
                      <strong>{reused}</strong>
                      <p>Vật phẩm đã tái sử dụng trong giao dịch demo hoàn tất.</p>
                    </div>
                  </div>
                </>
              )}
              {adminTab === 'listings' && (
                <div className="table-card">
                  <h3 className="table-head">Kiểm duyệt vật phẩm</h3>
                  {products.map((p) => (
                    <div className="list-row" key={p.id}>
                      <div className="list-photo">
                        <ProductPhoto p={p} />
                      </div>
                      <div className="grow">
                        <b>{p.title}</b>
                        <small>
                          {p.owner} · {kindLabel(p.kind)}
                        </small>
                      </div>
                      <span className={'status ' + p.status}>{statusLabel[p.status]}</span>
                      {p.status === 'PENDING' && (
                        <>
                          <button
                            className="primary"
                            onClick={() => {
                              setProducts((old) =>
                                old.map((x) => (x.id === p.id ? { ...x, status: 'ACTIVE' } : x)),
                              );
                              addNotice('Bài đăng ' + p.title + ' đã được duyệt.');
                              notify('Đã duyệt bài đăng demo.');
                            }}
                          >
                            Duyệt
                          </button>
                          <button
                            className="secondary"
                            onClick={() => {
                              setProducts((old) =>
                                old.map((x) => (x.id === p.id ? { ...x, status: 'CLOSED' } : x)),
                              );
                              notify('Đã từ chối bài đăng demo.');
                            }}
                          >
                            Từ chối
                          </button>
                        </>
                      )}
                      {p.status === 'ACTIVE' && (
                        <button
                          className="secondary"
                          onClick={() => {
                            setProducts((old) =>
                              old.map((x) => (x.id === p.id ? { ...x, status: 'CLOSED' } : x)),
                            );
                            notify('Đã ẩn bài đăng demo.');
                          }}
                        >
                          Ẩn
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {adminTab === 'reports' && (
                <div className="table-card">
                  <h3 className="table-head">Báo cáo vi phạm</h3>
                  {reports.length ? (
                    reports.map((r) => (
                      <div className="list-row" key={r.id}>
                        <div className="grow">
                          <b>{r.target}</b>
                          <small>{r.text}</small>
                        </div>
                        <span className="status">{r.status}</span>
                        <button
                          disabled={r.status === 'Đã xử lý'}
                          className="primary"
                          onClick={() => {
                            setReports((old) =>
                              old.map((x) => (x.id === r.id ? { ...x, status: 'Đã xử lý' } : x)),
                            );
                            notify('Đã xử lý báo cáo demo.');
                          }}
                        >
                          Xử lý
                        </button>
                      </div>
                    ))
                  ) : (
                    <Empty
                      title="Chưa có báo cáo"
                      sub="Báo cáo từ chi tiết vật phẩm sẽ xuất hiện tại đây."
                    />
                  )}
                </div>
              )}
              {adminTab === 'transactions' && (
                <div className="table-card">
                  {txs.length ? (
                    txs.map((t) => (
                      <div className="list-row" key={t.id}>
                        <div className="grow">
                          <b>{products.find((p) => p.id === t.productId)?.title}</b>
                          <small>{t.id}</small>
                        </div>
                        <span className={'status ' + t.status}>
                          {t.status === 'ACTIVE' ? 'Đang giao dịch' : statusLabel[t.status]}
                        </span>
                      </div>
                    ))
                  ) : (
                    <Empty
                      title="Chưa có giao dịch"
                      sub="Hoàn thành kịch bản giao dịch để xem thống kê."
                    />
                  )}
                </div>
              )}
              {adminTab === 'users' && (
                <div className="table-card">
                  {Array.from(new Map(products.map((p) => [p.owner, p])).values()).map((p) => (
                    <div className="list-row" key={p.owner}>
                      <Avatar initials={p.initials} large />
                      <div className="grow">
                        <b>{p.owner}</b>
                        <small>Sinh viên demo</small>
                      </div>
                      <span className="status ACTIVE">Đã xác minh</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
