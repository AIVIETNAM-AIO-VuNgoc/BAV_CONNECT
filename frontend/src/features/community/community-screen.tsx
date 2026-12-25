'use client';
import type { DemoAppState } from '@/hooks/use-demo-app';
import { MessageCircle, Plus, Users, ShieldCheck, Check } from 'lucide-react';
import { postLabels } from '@/lib/demo-constants';
import { Avatar, PageHeading, Empty } from '@/components/ui/demo-ui';

export function CommunityScreen({ state }: { state: DemoAppState }) {
  const {
    route,
    posts,
    setPosts,
    postFilter,
    setPostFilter,
    setModal,
    notify,
    requireUser,
    openChat,
  } = state;
  return (
    <>
      {route === 'community' && (
        <>
          <PageHeading
            title="Cộng đồng BAV"
            sub="Kết nối bạn học, đồng đội và những nhu cầu khác trong trường."
          >
            <button className="primary" onClick={() => requireUser(() => setModal('post'))}>
              <Plus size={19} /> Đăng nhu cầu
            </button>
          </PageHeading>
          <div className="community-intro">
            <div className="community-graphic">
              <Users size={52} />
              <span>
                <MessageCircle size={28} />
              </span>
            </div>
            <div>
              <h2>Không chỉ là mua bán.</h2>
              <p>Hãy kết nối, học hỏi và tìm thấy những người cùng mục tiêu với bạn.</p>
            </div>
          </div>
          <div className="filter-chips wrap">
            <button
              className={postFilter === 'ALL' ? 'active' : ''}
              onClick={() => setPostFilter('ALL')}
            >
              Tất cả
            </button>
            {Object.entries(postLabels).map(([k, v]) => (
              <button
                key={k}
                className={postFilter === k ? 'active' : ''}
                onClick={() => setPostFilter(k)}
              >
                {v}
              </button>
            ))}
          </div>
          <div className="community-grid top-gap">
            {posts
              .filter((p) => postFilter === 'ALL' || p.kind === postFilter)
              .map((p) => (
                <article className="post-card" key={p.id}>
                  <div className="post-author">
                    <Avatar initials={p.initials} large />
                    <div>
                      <b>
                        {p.owner} <ShieldCheck size={14} className="verified" />
                      </b>
                      <small>{p.time}</small>
                    </div>
                    <span className="post-kind">{postLabels[p.kind]}</span>
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                  <div className="tags">
                    {p.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                  <div className="post-actions">
                    <button
                      className="primary"
                      disabled={p.mine || p.joined}
                      onClick={() =>
                        requireUser(() => {
                          setPosts((old) =>
                            old.map((x) => (x.id === p.id ? { ...x, joined: true } : x)),
                          );
                          notify('Đã gửi yêu cầu kết nối (demo).');
                        })
                      }
                    >
                      {p.joined ? (
                        <>
                          <Check size={17} /> Đã gửi yêu cầu
                        </>
                      ) : (
                        'Gửi yêu cầu kết nối'
                      )}
                    </button>
                    <button
                      className="secondary"
                      disabled={p.mine}
                      onClick={() => openChat(p.owner, p.initials, p.title)}
                    >
                      <MessageCircle size={18} /> Nhắn tin
                    </button>
                  </div>
                </article>
              ))}
          </div>
          {!posts.some((p) => postFilter === 'ALL' || p.kind === postFilter) && (
            <Empty title="Chưa có nhu cầu" sub="Hãy là người đầu tiên đăng một nhu cầu kết nối." />
          )}
        </>
      )}
    </>
  );
}
