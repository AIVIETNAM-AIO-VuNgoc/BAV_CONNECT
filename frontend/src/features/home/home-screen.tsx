'use client';
import type { DemoAppState } from '@/hooks/use-demo-app';
import {
  Search,
  ChevronRight,
  ShoppingBag,
  Users,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  Recycle,
  GraduationCap,
} from 'lucide-react';
import { cats, postLabels } from '@/lib/demo-constants';
import { Avatar } from '@/components/ui/demo-ui';
import { Scene } from '@/components/campus-scene';

export function HomeScreen({ state }: { state: DemoAppState }) {
  const {
    route,
    products,
    posts,
    query,
    setQuery,
    go,
    search,
    card,
    categoryClick,
    matches,
    reused,
  } = state;
  return (
    <>
      {route === 'home' && (
        <>
          <section className="hero">
            <div className="hero-decoration" />
            <div className="hero-grid" />
            <div className="hero-copy">
              <div className="campus-label">
                <GraduationCap size={18} /> CHỢ SINH VIÊN HỌC VIỆN NGÂN HÀNG
              </div>
              <h1>
                Kết nối nhiều hơn.
                <br />
                <span>Lãng phí ít hơn.</span>
              </h1>
              <p>
                Vật phẩm cũ, cơ hội mới. Mua bán, trao đổi và tìm thấy những người cùng nhu cầu
                trong cộng đồng BAV.
              </p>
              <form className="hero-search" onSubmit={search}>
                <Search size={22} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Bạn đang tìm kiếm điều gì?"
                  aria-label="Tìm vật phẩm"
                />
                <button type="submit">Tìm kiếm</button>
              </form>
              <div className="hero-links">
                <button className="hero-explore" onClick={() => go('marketplace')}>
                  <ShoppingBag size={18} /> Khám phá Marketplace
                </button>
                <button className="hero-match" onClick={() => go('matches')}>
                  <RefreshCw size={17} /> Smart Matching
                </button>
              </div>
              <div className="hero-trust">
                <span>
                  <ShieldCheck size={16} /> Sinh viên
                </span>
                <span>
                  <Recycle size={16} /> Tái sử dụng
                </span>
                <span>
                  <Users size={16} /> Cộng đồng
                </span>
              </div>
            </div>
            <div className="hero-art">
              <div className="orbit-ring ring-one" />
              <div className="orbit-ring ring-two" />
              <div className="scene">
                <Scene />
              </div>
              <div className="floating-card fc1">
                <span className="mini-icon green-icon">
                  <RefreshCw size={20} />
                </span>
                <div>
                  <b>{matches.length} ghép nối</b>
                  <small>Nhu cầu phù hợp</small>
                </div>
              </div>
              <div className="floating-card fc2">
                <span className="mini-icon blue-icon">
                  <ShieldCheck size={21} />
                </span>
                <div>
                  <b>Kết nối tin cậy</b>
                  <small>Cộng đồng sinh viên</small>
                </div>
              </div>
            </div>
          </section>
          <section className="quick-stats">
            <div>
              <div className="stat-icon">
                <ShoppingBag />
              </div>
              <div>
                <b>{products.filter((x) => x.status === 'ACTIVE').length}</b>
                <span>Vật phẩm đang có</span>
              </div>
            </div>
            <div>
              <div className="stat-icon mint">
                <RefreshCw />
              </div>
              <div>
                <b>
                  {products.filter((x) => x.kind === 'EXCHANGE' && x.status === 'ACTIVE').length}
                </b>
                <span>Nhu cầu trao đổi</span>
              </div>
            </div>
            <div>
              <div className="stat-icon purple">
                <Users />
              </div>
              <div>
                <b>{posts.length}</b>
                <span>Nhu cầu kết nối</span>
              </div>
            </div>
            <div>
              <div className="stat-icon gold">
                <Recycle />
              </div>
              <div>
                <b>{reused}</b>
                <span>Vật phẩm tái sử dụng</span>
              </div>
            </div>
          </section>
          <section className="section">
            <div className="section-head">
              <div>
                <h2>Khám phá theo danh mục</h2>
                <p>Tìm đúng món đồ bạn cần.</p>
              </div>
              <button className="text-link" onClick={() => go('marketplace')}>
                Xem tất cả <ChevronRight size={17} />
              </button>
            </div>
            <div className="categories">
              {cats.map((c) => (
                <button
                  className="category-card"
                  key={c.name}
                  onClick={() => categoryClick(c.name)}
                >
                  <span className="category-icon" style={{ background: c.color }}>
                    <c.icon size={29} strokeWidth={1.8} />
                  </span>
                  <b>{c.name}</b>
                  <small>
                    {products.filter((p) => p.status === 'ACTIVE' && p.category === c.name).length}{' '}
                    vật phẩm
                  </small>
                </button>
              ))}
            </div>
          </section>
          <section className="section">
            <div className="section-head">
              <div>
                <h2>Vật phẩm nổi bật</h2>
                <p>Những món đồ đang chờ chủ nhân mới.</p>
              </div>
              <button className="text-link" onClick={() => go('marketplace')}>
                Xem tất cả <ChevronRight size={17} />
              </button>
            </div>
            <div className="product-grid">
              {products
                .filter((x) => x.status === 'ACTIVE')
                .slice(0, 4)
                .map(card)}
            </div>
          </section>
          <section className="match-banner">
            <span className="match-mark">
              <Sparkles size={35} />
            </span>
            <div>
              <h2>Đúng nhu cầu. Đúng người.</h2>
              <p>Smart Matching tìm các bài đăng phù hợp với vật phẩm và nhu cầu của bạn.</p>
            </div>
            <button className="primary" onClick={() => go('matches')}>
              Khám phá ghép nối <ChevronRight size={18} />
            </button>
          </section>
          <section className="section">
            <div className="section-head">
              <div>
                <h2>Cộng đồng đang kết nối</h2>
                <p>Cùng học, cùng làm, cùng sẻ chia.</p>
              </div>
              <button className="text-link" onClick={() => go('community')}>
                Xem cộng đồng <ChevronRight size={17} />
              </button>
            </div>
            <div className="community-grid">
              {posts.slice(0, 2).map((p) => (
                <article className="post-card" key={p.id}>
                  <div className="post-author">
                    <Avatar initials={p.initials} large />
                    <div>
                      <b>{p.owner}</b>
                      <small>{p.time}</small>
                    </div>
                    <span className="post-kind">{postLabels[p.kind]}</span>
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                  <button className="secondary" onClick={() => go('community')}>
                    Xem và kết nối
                  </button>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}
