'use client';
import type { DemoAppState } from '@/hooks/use-demo-app';
import { CircleHelp } from 'lucide-react';
import { Scene } from '@/components/campus-scene';

export function AuthScreen({ state }: { state: DemoAppState }) {
  const { route, setUser, register, setRegister, notify, go } = state;
  return (
    <>
      {route === 'login' && (
        <div className="auth-layout">
          <div className="auth-art">
            <div className="auth-scene">
              <Scene controls={false} />
            </div>
            <h2>
              Connect more.
              <br />
              Waste less.
            </h2>
            <p>Cùng tạo nên cộng đồng BAV kết nối và bền vững.</p>
          </div>
          <div className="auth-form">
            <span className="brand-mark">
              <span />
              <span />
              <span />
            </span>
            <h1>{register ? 'Tạo tài khoản' : 'Chào mừng trở lại'}</h1>
            <p>{register ? 'Tham gia cộng đồng BAV Connect.' : 'Đăng nhập vào BAV Connect.'}</p>
            <div className="notice-box">
              <CircleHelp size={18} /> Chế độ thử nghiệm: không nhập mật khẩu hoặc email thật. Tài
              khoản không được xác thực trên server.
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                setUser(String(f.get('name') || 'Sinh viên demo'));
                go('dashboard');
                notify('Đã đăng nhập demo.');
              }}
            >
              {register && (
                <label>
                  Tên hiển thị
                  <input name="name" required placeholder="Tên của bạn" />
                </label>
              )}
              <label>
                Email demo
                <input type="email" name="email" defaultValue="student@example.test" required />
              </label>
              <label>
                Mật khẩu demo
                <input
                  name="password"
                  type="password"
                  defaultValue="BavDemo123456"
                  required
                  minLength={6}
                />
              </label>
              <button className="primary full" type="submit">
                {register ? 'Đăng ký demo' : 'Đăng nhập demo'}
              </button>
            </form>
            <button
              className="secondary full"
              onClick={() => {
                setUser('Sinh viên demo');
                go('dashboard');
                notify('Đã vào tài khoản trải nghiệm.');
              }}
            >
              Trải nghiệm nhanh
            </button>
            <p className="auth-switch">
              {register ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}{' '}
              <button onClick={() => setRegister(!register)}>
                {register ? 'Đăng nhập' : 'Đăng ký'}
              </button>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
