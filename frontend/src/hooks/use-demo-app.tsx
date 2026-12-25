'use client';
import { useEffect, useState, useMemo, useRef, type FormEvent, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { demoPath, demoRoute } from '@/lib/demo-routes';
import { motion } from 'motion/react';
import { Heart, X, ShieldCheck } from 'lucide-react';
import type { Kind, Product, Offer, Tx } from '@/types/demo';
import { kindLabel } from '@/lib/demo-constants';
import { Avatar, ProductPhoto, Tilt } from '@/components/ui/demo-ui';
import { price, uid } from '@/lib/format';
import { seed, postsSeed, chatSeed, initialOffer } from '@/lib/demo-data';
import { rankMatches } from '@/services/demo-matching';

function navigateDemo(path: string) {
  // The App Router tracks history updates while the demo keeps its shared client state.
  if (window.location.pathname !== path) window.history.pushState(null, '', path);
}

export function useDemoApp() {
  const pathname = usePathname();
  const router = useRouter();
  const route = demoRoute(pathname);
  const register = pathname === '/register';
  const setRegister = (value: boolean) => navigateDemo(value ? '/register' : '/login');
  const [theme, setTheme] = useState('dark'),
    [ready, setReady] = useState(false),
    [user, setUser] = useState(''),
    [products, setProducts] = useState(seed),
    [posts, setPosts] = useState(postsSeed),
    [favorites, setFavorites] = useState<string[]>([]),
    [offers, setOffers] = useState<Offer[]>([initialOffer]),
    [txs, setTxs] = useState<Tx[]>([]),
    [chats, setChats] = useState(chatSeed),
    [activeChat, setActiveChat] = useState('c1'),
    [notices, setNotices] = useState([
      'Chào mừng bạn đến với BAV Connect!',
      'Bạn có một đề nghị trao đổi từ Tuấn Anh.',
    ]),
    [read, setRead] = useState(false),
    [dismissed, setDismissed] = useState<string[]>([]),
    [query, setQuery] = useState(''),
    [filter, setFilter] = useState<Kind | 'ALL'>('ALL'),
    [category, setCategory] = useState('Tất cả'),
    [sort, setSort] = useState('new'),
    [postFilter, setPostFilter] = useState('ALL'),
    [modal, setModal] = useState<'listing' | 'post' | 'offer' | 'report' | 'review' | null>(null),
    [selected, setSelected] = useState<Product | null>(null),
    [toast, setToast] = useState(''),
    [mobile, setMobile] = useState(false),
    [formKind, setFormKind] = useState<Kind>('SALE'),
    [dashboardTab, setDashboardTab] = useState('listings'),
    [adminTab, setAdminTab] = useState('overview'),
    [message, setMessage] = useState(''),
    [reports, setReports] = useState<
      { id: string; text: string; target: string; status: string }[]
    >([]),
    [reviewTx, setReviewTx] = useState(''),
    [rating, setRating] = useState(5);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const notify = (text: string) => {
    setToast(text);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3400);
  };
  const addNotice = (text: string) => {
    setNotices((n) => [text, ...n]);
    setRead(false);
  };
  useEffect(() => {
    try {
      const raw = localStorage.getItem('bav-connect-proto-v1');
      if (raw) {
        const d = JSON.parse(raw);
        setTheme(d.theme || 'dark');
        setUser(d.user || '');
        setProducts(d.products || seed);
        setPosts(d.posts || postsSeed);
        setFavorites(d.favorites || []);
        setOffers(d.offers || [initialOffer]);
        setTxs(d.txs || []);
        setChats(d.chats || chatSeed);
        setNotices(d.notices || []);
        setDismissed(d.dismissed || []);
        setReports(d.reports || []);
        setRead(!!d.read);
      }
    } catch {
      // The demo starts from its fixtures when storage cannot be read.
    }
    setReady(true);
  }, []);
  useEffect(() => {
    function migrateHash() {
      if (location.pathname !== '/' || !location.hash) return;
      const target = demoPath(location.hash.slice(1));
      if (target) router.replace(target, { scroll: false });
    }
    migrateHash();
    window.addEventListener('hashchange', migrateHash);
    return () => window.removeEventListener('hashchange', migrateHash);
  }, [router]);
  useEffect(() => {
    setMobile(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(
          'bav-connect-proto-v1',
          JSON.stringify({
            theme,
            user,
            products,
            posts,
            favorites,
            offers,
            txs,
            chats,
            notices,
            dismissed,
            reports,
            read,
          }),
        );
      } catch {
        // The current demo session can continue in memory.
      }
    }
    document.documentElement.dataset.theme = theme;
  }, [
    ready,
    theme,
    user,
    products,
    posts,
    favorites,
    offers,
    txs,
    chats,
    notices,
    dismissed,
    reports,
    read,
  ]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModal(null);
        setMobile(false);
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  const go = (id: string) => {
    if (id === 'marketplace' || id === 'exchange') {
      setFilter(id === 'exchange' ? 'EXCHANGE' : 'ALL');
      setCategory('Tất cả');
      setQuery('');
    }
    const target = demoPath(id);
    if (target) navigateDemo(target);
    setMobile(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const search = (e: FormEvent) => {
    e.preventDefault();
    setFilter('ALL');
    setCategory('Tất cả');
    navigateDemo('/marketplace');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  const requireUser = (fn: () => void) => {
    if (!user) {
      setUser('Sinh viên demo');
      notify('Đã mở phiên sinh viên demo để trải nghiệm.');
    }
    fn();
  };
  const toggleFav = (id: string) => {
    setFavorites((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));
  };
  const detail = route.startsWith('product/')
    ? products.find((x) => x.id === route.split('/')[1])
    : undefined;
  const visible = useMemo(() => {
    let a = products.filter(
      (p) =>
        p.status === 'ACTIVE' &&
        (route === 'exchange' ? p.kind === 'EXCHANGE' : filter === 'ALL' || p.kind === filter) &&
        (category === 'Tất cả' || p.category === category) &&
        (!query ||
          (p.title + ' ' + p.description + ' ' + p.category)
            .toLocaleLowerCase('vi')
            .includes(query.toLocaleLowerCase('vi'))),
    );
    if (sort === 'low') a = [...a].sort((a, b) => a.price - b.price);
    if (sort === 'high') a = [...a].sort((a, b) => b.price - a.price);
    return a;
  }, [products, route, filter, category, query, sort]);
  const showProduct = (p: Product) => go('product/' + p.id);
  function openChat(name: string, initials: string, item: string) {
    requireUser(() => {
      const c = chats.find((c) => c.name === name);
      if (c) setActiveChat(c.id);
      else {
        const id = uid();
        setChats((old) => [{ id, name, initials, product: item, messages: [] }, ...old]);
        setActiveChat(id);
      }
      go('messages');
    });
  }
  function submitListing(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const cat = String(f.get('category'));
    const p: Product = {
      id: uid(),
      title: String(f.get('title')),
      kind: formKind,
      price: Number(f.get('price') || 0),
      category: cat,
      condition: formKind === 'WANTED' ? '' : String(f.get('condition')),
      owner: user || 'Bạn',
      initials: 'B',
      photo:
        cat === 'Công nghệ'
          ? 4
          : cat === 'Đồ sinh hoạt'
            ? 3
            : cat === 'Thể thao'
              ? 5
              : cat === 'Đồ học tập'
                ? 1
                : 0,
      description: String(f.get('description')),
      time: 'Vừa xong',
      status: 'PENDING',
      mine: true,
      want: String(f.get('want') || ''),
    };
    setProducts((old) => [p, ...old]);
    setModal(null);
    setDashboardTab('listings');
    go('dashboard');
    addNotice('Bài đăng mới đang chờ kiểm duyệt.');
    notify('Đã gửi bài đăng để duyệt (demo).');
  }
  function submitPost(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setPosts((old) => [
      {
        id: uid(),
        kind: String(f.get('kind')),
        title: String(f.get('title')),
        body: String(f.get('body')),
        owner: user || 'Bạn',
        initials: 'B',
        tags: String(f.get('tags') || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 4),
        time: 'Vừa xong',
        mine: true,
      },
      ...old,
    ]);
    setModal(null);
    go('community');
    notify('Đã đăng nhu cầu demo.');
  }
  function submitOffer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selected || selected.mine) return;
    if (offers.some((o) => o.productId === selected.id && !o.incoming && o.status === 'PENDING')) {
      notify('Bạn đã gửi một đề nghị đang chờ.');
      return;
    }
    const f = new FormData(e.currentTarget);
    setOffers((old) => [
      {
        id: uid(),
        productId: selected.id,
        amount: Number(f.get('amount') || 0),
        message: String(f.get('message')),
        status: 'PENDING',
        person: selected.owner,
        kind: selected.kind,
        item: products.find((p) => p.id === String(f.get('item') || ''))?.title || '',
        itemId: String(f.get('item') || ''),
      },
      ...old,
    ]);
    setModal(null);
    addNotice('Đã gửi đề nghị cho ' + selected.owner);
    notify('Gửi đề nghị thành công (demo).');
    setDashboardTab('offers');
    go('dashboard');
  }
  function acceptOffer(o: Offer) {
    const p = products.find((p) => p.id === o.productId);
    if (
      !p ||
      p.status !== 'ACTIVE' ||
      (o.itemId && !products.some((x) => x.id === o.itemId && x.status === 'ACTIVE'))
    ) {
      notify('Vật phẩm không còn khả dụng.');
      return;
    }
    const reserveIds = [p.id, ...(o.itemId ? [o.itemId] : [])];
    const itemIds = reserveIds.filter((id) => products.find((x) => x.id === id)?.kind !== 'WANTED');
    setOffers((old) =>
      old.map((x) =>
        x.id === o.id
          ? { ...x, status: 'ACCEPTED' }
          : (reserveIds.includes(x.productId) || (!!x.itemId && reserveIds.includes(x.itemId))) &&
              x.status === 'PENDING'
            ? { ...x, status: 'REJECTED' }
            : x,
      ),
    );
    setProducts((old) =>
      old.map((x) => (reserveIds.includes(x.id) ? { ...x, status: 'RESERVED' } : x)),
    );
    setTxs((old) => [
      { id: uid(), productId: p.id, itemIds, status: 'ACTIVE', mine: false, other: false },
      ...old,
    ]);
    setDashboardTab('transactions');
    addNotice('Đề nghị đã được chấp nhận. Vật phẩm được giữ chỗ.');
    notify('Đã tạo giao dịch demo.');
  }
  function confirmTx(t: Tx, side: 'mine' | 'other') {
    const updated = { ...t, [side]: true };
    const complete = updated.mine && updated.other;
    setTxs((old) =>
      old.map((x) =>
        x.id === t.id ? { ...updated, status: complete ? 'COMPLETED' : 'ACTIVE' } : x,
      ),
    );
    if (complete) {
      setProducts((old) =>
        old.map((p) =>
          p.id === t.productId || t.itemIds?.includes(p.id) ? { ...p, status: 'COMPLETED' } : p,
        ),
      );
      addNotice('Giao dịch đã hoàn thành!');
      notify('Cảm ơn bạn đã lan tỏa giá trị tái sử dụng.');
    } else notify('Đã ghi nhận xác nhận.');
  }
  const card = (p: Product) => (
    <Tilt key={p.id} className="product-card">
      <div className="product-image-wrap">
        <button
          className="image-click"
          onClick={() => showProduct(p)}
          aria-label={'Xem ' + p.title}
        >
          <ProductPhoto p={p} />
        </button>
        <span className={'kind-tag ' + p.kind}>{kindLabel(p.kind)}</span>
        <button
          aria-label={favorites.includes(p.id) ? 'Bỏ lưu' : 'Lưu vật phẩm'}
          className={'heart ' + (favorites.includes(p.id) ? 'saved' : '')}
          onClick={() => toggleFav(p.id)}
        >
          <Heart size={19} fill={favorites.includes(p.id) ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="card-content">
        <div className="product-category">
          {p.category} <span>·</span> {p.condition || 'Nhu cầu'}
        </div>
        <button className="product-name" onClick={() => showProduct(p)}>
          {p.title}
        </button>
        <div className={'product-price ' + (p.kind === 'GIVEAWAY' ? 'green' : '')}>
          {p.kind === 'SALE'
            ? price(p.price)
            : p.kind === 'GIVEAWAY'
              ? 'Miễn phí'
              : p.kind === 'WANTED'
                ? 'Tối đa ' + price(p.price)
                : 'Trao đổi'}
        </div>
        <div className="product-bottom">
          <Avatar initials={p.initials} />
          <span>
            {p.owner} <ShieldCheck size={13} className="verified" />
          </span>
          <small>{p.time}</small>
        </div>
      </div>
    </Tilt>
  );
  const categoryClick = (name: string) => {
    go('marketplace');
    setCategory(name);
  };
  const resetDemo = () => {
    if (
      !window.confirm(
        'Khôi phục dữ liệu minh họa? Các thay đổi demo trên trình duyệt này sẽ bị xóa.',
      )
    )
      return;
    setProducts(seed);
    setPosts(postsSeed);
    setFavorites([]);
    setOffers([initialOffer]);
    setTxs([]);
    setChats(chatSeed);
    setNotices(['Chào mừng bạn đến với BAV Connect!', 'Bạn có một đề nghị trao đổi từ Tuấn Anh.']);
    setDismissed([]);
    setReports([]);
    setRead(false);
    setDashboardTab('listings');
    notify('Đã đặt lại dữ liệu mô phỏng.');
  };
  const openNew = () =>
    requireUser(() => {
      setFormKind('SALE');
      setModal('listing');
    });
  const active = chats.find((c) => c.id === activeChat) || chats[0];
  const matches = useMemo(
    () => rankMatches(products).filter((m) => !dismissed.includes(m.id)),
    [products, dismissed],
  );
  const completed = txs.filter((t) => t.status === 'COMPLETED').length;
  const reused = txs
    .filter((t) => t.status === 'COMPLETED')
    .reduce((n, t) => n + (t.itemIds?.length || 1), 0);
  const overlay = (title: string, children: ReactNode) => (
    <div className="modal-backdrop" onClick={() => setModal(null)}>
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-title">
          <h2>{title}</h2>
          <button className="icon-button" aria-label="Đóng" onClick={() => setModal(null)}>
            <X />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
  return {
    route,
    theme,
    setTheme,
    user,
    setUser,
    products,
    setProducts,
    posts,
    setPosts,
    favorites,
    offers,
    setOffers,
    txs,
    setTxs,
    chats,
    setChats,
    setActiveChat,
    notices,
    read,
    setRead,
    setDismissed,
    query,
    setQuery,
    filter,
    setFilter,
    category,
    setCategory,
    sort,
    setSort,
    postFilter,
    setPostFilter,
    modal,
    setModal,
    selected,
    setSelected,
    toast,
    setToast,
    mobile,
    setMobile,
    formKind,
    setFormKind,
    dashboardTab,
    setDashboardTab,
    adminTab,
    setAdminTab,
    register,
    setRegister,
    message,
    setMessage,
    reports,
    setReports,
    reviewTx,
    setReviewTx,
    rating,
    setRating,
    notify,
    addNotice,
    go,
    search,
    requireUser,
    toggleFav,
    detail,
    visible,
    showProduct,
    openChat,
    submitListing,
    submitPost,
    submitOffer,
    acceptOffer,
    confirmTx,
    card,
    categoryClick,
    resetDemo,
    openNew,
    active,
    matches,
    completed,
    reused,
    overlay,
  };
}
export type DemoAppState = ReturnType<typeof useDemoApp>;
