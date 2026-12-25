'use client';
import type { DemoAppState } from '@/hooks/use-demo-app';
import { ShieldCheck, Send } from 'lucide-react';
import { Avatar, PageHeading, Empty } from '@/components/ui/demo-ui';
import { now } from '@/lib/format';

export function MessagingScreen({ state }: { state: DemoAppState }) {
  const { route, chats, setChats, setActiveChat, message, setMessage, active } = state;
  return (
    <>
      {route === 'messages' && (
        <>
          <PageHeading
            title="Tin nhắn"
            sub="Thương lượng và hẹn gặp an toàn trong khuôn viên trường."
          />
          <div className="chat-layout">
            <aside className="chat-list">
              <h3>Cuộc trò chuyện</h3>
              {chats.map((c) => (
                <button
                  key={c.id}
                  className={active?.id === c.id ? 'chat-active' : ''}
                  onClick={() => setActiveChat(c.id)}
                >
                  <Avatar initials={c.initials} large />
                  <span>
                    <b>{c.name}</b>
                    <small>{c.messages.at(-1)?.text || 'Bắt đầu trò chuyện'}</small>
                  </span>
                </button>
              ))}
            </aside>
            {active && (
              <div className="chat-main">
                <div className="chat-header">
                  <Avatar initials={active.initials} large />
                  <div>
                    <b>
                      {active.name} <ShieldCheck size={15} className="verified" />
                    </b>
                    <small>Cuộc trò chuyện demo · {active.product}</small>
                  </div>
                </div>
                <div className="chat-body">
                  <div className="chat-date">Hôm nay</div>
                  {active.messages.map((m, i) => (
                    <div key={i} className={'bubble-row ' + (m.me ? 'out' : '')}>
                      <div className="bubble">
                        {m.text}
                        <small>{m.time}</small>
                      </div>
                    </div>
                  ))}
                  {!active.messages.length && (
                    <Empty title="Bắt đầu kết nối" sub="Gửi lời chào đến người dùng này." />
                  )}
                </div>
                <form
                  className="chat-input"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!message.trim()) return;
                    const msg = message.trim();
                    setChats((old) =>
                      old.map((c) =>
                        c.id === active.id
                          ? {
                              ...c,
                              messages: [...c.messages, { text: msg, me: true, time: now() }],
                            }
                          : c,
                      ),
                    );
                    setMessage('');
                  }}
                >
                  <input
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Nhập tin nhắn..."
                    aria-label="Tin nhắn"
                  />
                  <button className="primary" disabled={!message.trim()} type="submit">
                    <Send size={19} /> Gửi
                  </button>
                </form>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
