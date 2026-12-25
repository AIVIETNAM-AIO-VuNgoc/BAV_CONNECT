'use client';
import type { DemoAppState } from '@/hooks/use-demo-app';
import { Heart, Plus, RefreshCw, ShieldCheck, LogOut, Package, CheckCircle2 } from 'lucide-react';
import { kindLabel, statusLabel } from '@/lib/demo-constants';
import { Avatar, ProductPhoto, PageHeading, Empty } from '@/components/ui/demo-ui';
import { price } from '@/lib/format';

export function DashboardScreen({ state }: { state: DemoAppState }) {
  const {
    route,
    user,
    setUser,
    products,
    setProducts,
    favorites,
    offers,
    setOffers,
    txs,
    setTxs,
    setModal,
    dashboardTab,
    setDashboardTab,
    setAdminTab,
    setReviewTx,
    setRating,
    notify,
    go,
    showProduct,
    acceptOffer,
    confirmTx,
    resetDemo,
    openNew,
    completed,
  } = state;
  return (
    <>
      {route === 'dashboard' && (
        <>
          <PageHeading
            title="Không gian của bạn"
            sub="Quản lý vật phẩm, đề nghị và giao dịch của mình."
          >
            <button className="primary" onClick={openNew}>
              <Plus size={19} /> Đăng bài
            </button>
          </PageHeading>
          <div className="account-banner">
            <Avatar initials="SV" large />
            <div>
              <h2>{user || 'Sinh viên demo'}</h2>
              <p>
                <ShieldCheck size={18} /> Hồ sơ sinh viên mô phỏng
              </p>
            </div>
            <button
              className="secondary"
              onClick={() => {
                setUser('');
                go('login');
                notify('Đã đăng xuất demo.');
              }}
            >
              <LogOut size={18} /> Đăng xuất
            </button>
          </div>
          <div className="dashboard-stats">
            {[
              {
                label: 'Bài đăng của tôi',
                value: products.filter((p) => p.mine).length,
                icon: Package,
              },
              {
                label: 'Đề nghị đang chờ',
                value: offers.filter((o) => o.status === 'PENDING').length,
                icon: RefreshCw,
              },
              { label: 'Giao dịch hoàn thành', value: completed, icon: CheckCircle2 },
              { label: 'Vật phẩm đã lưu', value: favorites.length, icon: Heart },
            ].map((s) => (
              <div key={s.label}>
                <s.icon size={23} />
                <b>{s.value}</b>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
          <div className="filter-chips top-gap">
            {[
              { id: 'listings', name: 'Bài đăng' },
              { id: 'offers', name: 'Đề nghị' },
              { id: 'transactions', name: 'Giao dịch' },
              { id: 'profile', name: 'Hồ sơ' },
            ].map((t) => (
              <button
                key={t.id}
                className={dashboardTab === t.id ? 'active' : ''}
                onClick={() => setDashboardTab(t.id)}
              >
                {t.name}
              </button>
            ))}
          </div>
          {dashboardTab === 'listings' && (
            <div className="table-card top-gap">
              {products
                .filter((p) => p.mine)
                .map((p) => (
                  <div className="list-row" key={p.id}>
                    <div className="list-photo">
                      <ProductPhoto p={p} />
                    </div>
                    <div className="grow">
                      <b>{p.title}</b>
                      <small>
                        {kindLabel(p.kind)} · {p.time}
                      </small>
                    </div>
                    <span className={'status ' + p.status}>{statusLabel[p.status]}</span>
                    <button className="secondary" onClick={() => showProduct(p)}>
                      Xem
                    </button>
                    {p.status === 'ACTIVE' && (
                      <button
                        className="secondary"
                        onClick={() => {
                          setProducts((old) =>
                            old.map((x) => (x.id === p.id ? { ...x, status: 'CLOSED' } : x)),
                          );
                          notify('Đã đóng bài đăng.');
                        }}
                      >
                        Đóng
                      </button>
                    )}
                    {p.status === 'PENDING' && (
                      <button
                        className="secondary"
                        onClick={() => {
                          go('admin');
                          setAdminTab('listings');
                        }}
                      >
                        Đến duyệt demo
                      </button>
                    )}
                  </div>
                ))}
            </div>
          )}
          {dashboardTab === 'offers' && (
            <div className="table-card top-gap">
              {offers.length ? (
                offers.map((o) => (
                  <div className="offer-row" key={o.id}>
                    <div className="grow">
                      <span className="muted">
                        {o.incoming ? 'Đề nghị nhận được' : 'Đề nghị đã gửi'} · {o.person}
                      </span>
                      <h3>{products.find((p) => p.id === o.productId)?.title}</h3>
                      <p>
                        {o.message}
                        {o.item && ' · Đổi: ' + o.item}
                        {o.amount > 0 && ' · ' + price(o.amount)}
                      </p>
                    </div>
                    <span className={'status ' + o.status}>{statusLabel[o.status]}</span>
                    {o.status === 'PENDING' &&
                      (o.incoming ? (
                        <>
                          <button className="primary" onClick={() => acceptOffer(o)}>
                            Chấp nhận
                          </button>
                          <button
                            className="secondary"
                            onClick={() =>
                              setOffers((old) =>
                                old.map((x) => (x.id === o.id ? { ...x, status: 'REJECTED' } : x)),
                              )
                            }
                          >
                            Từ chối
                          </button>
                        </>
                      ) : (
                        <>
                          <button className="primary" onClick={() => acceptOffer(o)}>
                            Mô phỏng đối tác chấp nhận
                          </button>
                          <button
                            className="secondary"
                            onClick={() =>
                              setOffers((old) =>
                                old.map((x) => (x.id === o.id ? { ...x, status: 'WITHDRAWN' } : x)),
                              )
                            }
                          >
                            Thu hồi
                          </button>
                        </>
                      ))}
                  </div>
                ))
              ) : (
                <Empty title="Chưa có đề nghị" sub="Đề nghị sẽ xuất hiện ở đây." />
              )}
            </div>
          )}
          {dashboardTab === 'transactions' && (
            <div className="table-card top-gap">
              {txs.length ? (
                txs.map((t) => (
                  <div className="transaction-row" key={t.id}>
                    <div className="list-row">
                      <div className="grow">
                        <h3>{products.find((p) => p.id === t.productId)?.title}</h3>
                        <small>Mã demo TXN-{t.id}</small>
                      </div>
                      <span className={'status ' + t.status}>
                        {t.status === 'ACTIVE' ? 'Đang giao dịch' : statusLabel[t.status]}
                      </span>
                    </div>
                    <div className="confirmation">
                      <span>
                        <CheckCircle2 size={22} color={t.mine ? '#16a34a' : '#94a3b8'} /> Bạn{' '}
                        {t.mine ? 'đã xác nhận' : 'chưa xác nhận'}
                      </span>
                      <span>
                        <CheckCircle2 size={22} color={t.other ? '#16a34a' : '#94a3b8'} /> Đối tác{' '}
                        {t.other ? 'đã xác nhận' : 'chưa xác nhận'}
                      </span>
                    </div>
                    <div className="post-actions">
                      {t.status === 'ACTIVE' && (
                        <>
                          <button
                            className="primary"
                            disabled={t.mine}
                            onClick={() => confirmTx(t, 'mine')}
                          >
                            Xác nhận bàn giao
                          </button>
                          <button
                            className="secondary"
                            disabled={t.other}
                            onClick={() => confirmTx(t, 'other')}
                          >
                            Mô phỏng đối tác xác nhận
                          </button>
                          {!t.mine && !t.other && (
                            <button
                              className="secondary"
                              onClick={() => {
                                setTxs((old) =>
                                  old.map((x) =>
                                    x.id === t.id ? { ...x, status: 'CANCELLED' } : x,
                                  ),
                                );
                                setProducts((old) =>
                                  old.map((x) =>
                                    x.id === t.productId || t.itemIds?.includes(x.id)
                                      ? { ...x, status: 'ACTIVE' }
                                      : x,
                                  ),
                                );
                                notify('Đã hủy giao dịch.');
                              }}
                            >
                              Hủy
                            </button>
                          )}
                        </>
                      )}
                      {t.status === 'COMPLETED' && (
                        <button
                          className="secondary"
                          disabled={!!t.review}
                          onClick={() => {
                            setReviewTx(t.id);
                            setRating(5);
                            setModal('review');
                          }}
                        >
                          {t.review ? 'Đã đánh giá ' + t.review + ' sao' : 'Đánh giá đối tác'}
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <Empty title="Chưa có giao dịch" sub="Chấp nhận đề nghị để bắt đầu giao dịch." />
              )}
            </div>
          )}
          {dashboardTab === 'profile' && (
            <form
              className="profile-form table-card top-gap"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                setUser(String(f.get('name')));
                notify('Đã lưu tên hiển thị demo.');
              }}
            >
              <h3>Hồ sơ cá nhân</h3>
              <label>
                Tên hiển thị
                <input name="name" defaultValue={user || 'Sinh viên demo'} required />
              </label>
              <label>
                Trạng thái
                <input readOnly value="Đã xác minh (mô phỏng)" />
              </label>
              <button className="primary" type="submit">
                Lưu hồ sơ
              </button>
              <button className="secondary" type="button" onClick={() => go('favorites')}>
                Xem vật phẩm đã lưu
              </button>
              <button className="secondary" type="button" onClick={resetDemo}>
                Đặt lại dữ liệu demo
              </button>
            </form>
          )}
        </>
      )}
    </>
  );
}
