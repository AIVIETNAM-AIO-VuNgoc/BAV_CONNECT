"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { backendMessage, services } from "@/services/api";
import { BackendNotice } from "@/components/ui";
import { PasswordEye } from "./password-eye";

const visibilityDelayMs = 150;

export function AuthHeading({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <>
      <h1>{title}</h1>
      <p className="auth-sub">{children}</p>
    </>
  );
}

export function AuthField({
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
  inDialog = false,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder: string;
  autoComplete?: string;
  inDialog?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const [switching, setSwitching] = useState(false);
  const password = type === "password";
  useEffect(() => {
    if (!switching) return;
    const timer = window.setTimeout(() => {
      setVisible((value) => !value);
      setSwitching(false);
    }, visibilityDelayMs);
    return () => window.clearTimeout(timer);
  }, [switching]);

  return (
    <>
      <label
        className={inDialog ? undefined : "auth-label"}
        htmlFor={`auth-${name}`}
      >
        {label}
      </label>
      <div className={inDialog ? "password-field" : "auth-input-wrap"}>
        {!inDialog && (
          <span
            className={`auth-field-icon auth-field-${type === "email" ? "email" : password ? "lock" : "person"}`}
            aria-hidden="true"
          >
            {type === "email" ? "✉" : ""}
          </span>
        )}
        <input
          id={`auth-${name}`}
          name={name}
          type={password && visible ? "text" : type}
          minLength={password ? 8 : undefined}
          maxLength={name === "name" ? 70 : 160}
          autoComplete={autoComplete}
          required
          placeholder={placeholder}
        />
        {password && (
          <button
            className={
              inDialog ? "password-visibility" : "auth-password-toggle"
            }
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setSwitching(true)}
            aria-controls={`auth-${name}`}
            aria-disabled={switching}
            aria-busy={switching}
            aria-label={`${visible ? "Ẩn" : "Hiện"} ${label.toLocaleLowerCase("vi")}`}
            aria-pressed={visible}
          >
            <PasswordEye durationMs={visibilityDelayMs} />
          </button>
        )}
      </div>
    </>
  );
}

export function AuthForm({
  operation,
  submit,
  children,
}: {
  operation: string;
  submit: string;
  children: ReactNode;
}) {
  const changing = operation === "auth.changePassword";
  const [error, setError] = useState("");
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = data.get("password");
    const confirm = data.get("confirm");
    if (confirm !== null && next !== confirm) {
      setError("Mật khẩu xác nhận chưa khớp.");
      return;
    }
    if (data.get("current") !== null && data.get("current") === next) {
      setError("Mật khẩu mới phải khác mật khẩu hiện tại.");
      return;
    }
    const result = services.mutation(operation);
    if (result.status === "unavailable") setError(result.error.message);
  }
  return (
    <form
      id={changing ? "change-password-form" : undefined}
      onSubmit={handleSubmit}
    >
      {children}
      <p className={changing ? "field-error" : "auth-error"} role="alert">
        {error}
      </p>
      {changing ? (
        <div className="split-actions">
          <Link className="pixel-btn secondary" href="/profile" replace>
            Hủy
          </Link>
          <button className="pixel-btn" type="submit">
            {submit}
          </button>
        </div>
      ) : (
        <button className="auth-submit" type="submit">
          {submit}
        </button>
      )}
    </form>
  );
}

export function GoogleLink() {
  return (
    <>
      <div className="auth-divider">
        <span>Hoặc</span>
      </div>
      <Link className="auth-google" href="/google">
        <span className="auth-google-mark" aria-hidden="true">
          G
        </span>{" "}
        Tiếp tục với Google
      </Link>
    </>
  );
}
export function BackToLogin() {
  return (
    <p className="auth-switch">
      <Link href="/login" className="auth-link">
        Quay lại đăng nhập
      </Link>
    </p>
  );
}

export function LoginForm() {
  return (
    <>
      <AuthHeading title="Chào mừng trở lại!">
        Đăng nhập để kết nối cùng sinh viên BAV.
      </AuthHeading>
      <AuthForm operation="auth.login" submit="Đăng nhập">
        <AuthField
          label="Email"
          name="email"
          type="email"
          placeholder="Nhập email của bạn"
          autoComplete="email"
        />
        <AuthField
          label="Mật khẩu"
          name="password"
          type="password"
          placeholder="Nhập mật khẩu"
          autoComplete="current-password"
        />
        <div className="auth-options">
          <label className="auth-check">
            <input type="checkbox" name="remember" /> Ghi nhớ đăng nhập
          </label>
          <Link className="auth-link" href="/forgot-password">
            Quên mật khẩu?
          </Link>
        </div>
      </AuthForm>
      <GoogleLink />
      <p className="auth-switch">
        Chưa có tài khoản?{" "}
        <Link className="auth-link" href="/register">
          Đăng ký
        </Link>
      </p>
    </>
  );
}

export function RegisterForm() {
  return (
    <>
      <AuthHeading title="Tạo tài khoản">
        Bắt đầu hành trình kết nối tại BAV.
      </AuthHeading>
      <AuthForm operation="auth.register" submit="Đăng ký">
        <AuthField
          label="Họ và tên"
          name="name"
          placeholder="Nhập họ và tên"
          autoComplete="name"
        />
        <AuthField
          label="Email"
          name="email"
          type="email"
          placeholder="Nhập email của bạn"
          autoComplete="email"
        />
        <AuthField
          label="Mật khẩu"
          name="password"
          type="password"
          placeholder="Tối thiểu 8 ký tự"
          autoComplete="new-password"
        />
        <AuthField
          label="Xác nhận mật khẩu"
          name="confirm"
          type="password"
          placeholder="Nhập lại mật khẩu"
          autoComplete="new-password"
        />
        <label className="auth-check auth-terms">
          <input required type="checkbox" name="terms" /> Tôi đồng ý với{" "}
          <Link href="/terms" className="auth-link" target="_blank">
            điều khoản sử dụng
          </Link>
        </label>
      </AuthForm>
      <GoogleLink />
      <p className="auth-switch">
        Đã có tài khoản?{" "}
        <Link href="/login" className="auth-link">
          Đăng nhập
        </Link>
      </p>
    </>
  );
}

export function ForgotPasswordForm() {
  return (
    <>
      <AuthHeading title="Quên mật khẩu?">
        Nhập email để yêu cầu mã đặt lại mật khẩu.
      </AuthHeading>
      <AuthForm operation="auth.forgotPassword" submit="Gửi mã xác minh">
        <AuthField
          label="Email"
          name="email"
          type="email"
          placeholder="Nhập email của bạn"
          autoComplete="email"
        />
      </AuthForm>
      <BackToLogin />
    </>
  );
}
export function ResetPasswordForm() {
  return (
    <>
      <AuthHeading title="Đặt lại mật khẩu">
        Tạo mật khẩu mới cho tài khoản.
      </AuthHeading>
      <AuthForm operation="auth.resetPassword" submit="Đặt lại mật khẩu">
        <AuthField
          label="Mật khẩu mới"
          name="password"
          type="password"
          placeholder="Tối thiểu 8 ký tự"
          autoComplete="new-password"
        />
        <AuthField
          label="Xác nhận mật khẩu"
          name="confirm"
          type="password"
          placeholder="Nhập lại mật khẩu"
          autoComplete="new-password"
        />
      </AuthForm>
      <BackToLogin />
    </>
  );
}
export function ChangePasswordForm() {
  return (
    <>
      <div className="password-demo-account">
        <img
          className="person-avatar avatar-pixel contact-avatar"
          src="/assets/avatars/pixel-1.png"
          alt=""
        />
        <div>
          <b>Khách</b>
          <small>Chưa đăng nhập</small>
        </div>
      </div>
      <p className="password-demo-note">
        API chưa kết nối. Bạn chưa thể đổi mật khẩu. Không nhập mật khẩu thật.
      </p>
      <AuthForm operation="auth.changePassword" submit="Lưu mật khẩu mới">
        <AuthField
          inDialog
          label="Mật khẩu hiện tại"
          name="current"
          type="password"
          placeholder="Nhập mật khẩu hiện tại"
          autoComplete="current-password"
        />
        <AuthField
          inDialog
          label="Mật khẩu mới"
          name="password"
          type="password"
          placeholder="Tối thiểu 8 ký tự"
          autoComplete="new-password"
        />
        <AuthField
          inDialog
          label="Xác nhận mật khẩu mới"
          name="confirm"
          type="password"
          placeholder="Nhập lại mật khẩu mới"
          autoComplete="new-password"
        />
      </AuthForm>
    </>
  );
}

export function VerifyEmailForm() {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [message, setMessage] = useState("");
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  function fill(index: number, value: string) {
    const numbers = value.replace(/\D/g, "").slice(0, 6 - index);
    setDigits((current) => {
      const updated = [...current];
      if (!numbers) updated[index] = "";
      for (let offset = 0; offset < numbers.length; offset++)
        updated[index + offset] = numbers[offset];
      return updated;
    });
    if (numbers) inputs.current[Math.min(index + numbers.length, 5)]?.focus();
  }
  return (
    <>
      <AuthHeading title="Xác minh email">
        Nhập mã xác minh để tiếp tục.
      </AuthHeading>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setMessage(
            digits.every(Boolean)
              ? backendMessage
              : "Vui lòng nhập đủ 6 chữ số.",
          );
        }}
      >
        <div className="otp-inputs">
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(node) => {
                inputs.current[index] = node;
              }}
              aria-label={`Chữ số ${index + 1}`}
              value={digit}
              inputMode="numeric"
              pattern="[0-9]"
              maxLength={1}
              required
              autoComplete={index === 0 ? "one-time-code" : "off"}
              onChange={(event) => fill(index, event.target.value)}
              onFocus={(event) => event.currentTarget.select()}
              onPaste={(event) => {
                const text = event.clipboardData
                  .getData("text")
                  .replace(/\D/g, "");
                if (text) {
                  event.preventDefault();
                  fill(text.length >= 6 ? 0 : index, text);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Backspace" && !digit)
                  inputs.current[Math.max(0, index - 1)]?.focus();
                if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  inputs.current[Math.max(0, index - 1)]?.focus();
                }
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  inputs.current[Math.min(5, index + 1)]?.focus();
                }
              }}
            />
          ))}
        </div>
        <p className="auth-error" role="alert">
          {message}
        </p>
        <button type="submit" className="auth-submit">
          Xác minh
        </button>
      </form>
      <p className="auth-switch">
        <button
          type="button"
          className="auth-link"
          onClick={() => setMessage(backendMessage)}
        >
          Gửi lại mã
        </button>{" "}
        ·{" "}
        <Link href="/login" className="auth-link">
          Quay lại đăng nhập
        </Link>
      </p>
    </>
  );
}

export function GoogleAuth() {
  return (
    <>
      <AuthHeading title="Tiếp tục với Google">
        Kết nối tài khoản Google của bạn.
      </AuthHeading>
      <BackendNotice />
      <BackToLogin />
    </>
  );
}
export function CampusAccess() {
  return (
    <>
      <AuthHeading title="Vào Campus">
        Đăng nhập để kết nối cùng sinh viên BAV.
      </AuthHeading>
      <BackendNotice />
      <Link className="auth-submit" href="/login">
        Đăng nhập
      </Link>
      <Link className="auth-link" href="/register">
        Tạo tài khoản
      </Link>
    </>
  );
}
