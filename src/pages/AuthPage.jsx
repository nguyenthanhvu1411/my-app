import { useState, useEffect } from "react";
import useAuthStore from "../store/useAuthStore";
import toast from "react-hot-toast";

// ── tiny local helpers ────────────────────────────────────────
const Field = ({ label, error, children }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-xs font-semibold tracking-widest uppercase text-slate-400">
      {label}
    </label>
    {children}
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
);

const TextInput = ({ type = "text", placeholder, value, onChange, autoComplete }) => (
  <input
    type={type}
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    autoComplete={autoComplete}
    className="
      w-full bg-slate-900/60 border border-slate-700/60 rounded-xl
      px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600
      focus:outline-none focus:border-cyan-500/70 focus:ring-1 focus:ring-cyan-500/30
      transition-all duration-200
    "
  />
);

const SubmitBtn = ({ loading, children }) => (
  <button
    type="submit"
    disabled={loading}
    className="
      w-full relative overflow-hidden rounded-xl py-3.5 text-sm font-bold tracking-wide
      bg-gradient-to-r from-cyan-500 to-blue-600
      text-white shadow-lg shadow-cyan-500/25
      hover:shadow-cyan-500/40 hover:scale-[1.01]
      active:scale-[0.99]
      disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100
      transition-all duration-200
    "
  >
    {loading ? (
      <span className="flex items-center justify-center gap-2">
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
        Đang xử lý...
      </span>
    ) : children}
  </button>
);

// ══════════════════════════════════════════════════════════════
// LOGIN FORM
// ══════════════════════════════════════════════════════════════
function LoginForm({ onSwitch, onSuccess }) {
  const { login, isLoading } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!email) e.email = "Vui lòng nhập email";
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = "Email không hợp lệ";
    if (!password) e.password = "Vui lòng nhập mật khẩu";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;

    const result = await login(email, password);
    if (result.success) {
      toast.success("Chào mừng trở lại! 👋");
      onSuccess?.();
    } else {
      toast.error(result.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      <Field label="Email" error={errors.email}>
        <TextInput
          type="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
      </Field>

      <Field label="Mật khẩu" error={errors.password}>
        <TextInput
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />
      </Field>

      <SubmitBtn loading={isLoading}>Đăng nhập</SubmitBtn>

      <p className="text-center text-xs text-slate-500">
        Chưa có tài khoản?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
        >
          Đăng ký ngay
        </button>
      </p>
    </form>
  );
}

// ══════════════════════════════════════════════════════════════
// REGISTER FORM
// ══════════════════════════════════════════════════════════════
function RegisterForm({ onSwitch }) {
  const { register, isLoading } = useAuthStore();
  const [form, setForm] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = "Vui lòng nhập họ tên";
    if (!form.username.trim()) e.username = "Vui lòng nhập username";
    else if (form.username.length > 50) e.username = "Tối đa 50 ký tự";
    if (!form.email) e.email = "Vui lòng nhập email";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Email không hợp lệ";
    if (!form.password) e.password = "Vui lòng nhập mật khẩu";
    else if (form.password.length < 8) e.password = "Tối thiểu 8 ký tự";
    if (form.password !== form.confirmPassword) e.confirmPassword = "Mật khẩu không khớp";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;

    const result = await register({
      fullName: form.fullName.trim(),
      username: form.username.trim(),
      email: form.email.trim(),
      password: form.password,
    });

    if (result.success) {
      toast.success("Đăng ký thành công! Hãy đăng nhập.");
      onSwitch(); // redirect to login tab
    } else {
      toast.error(result.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Họ tên" error={errors.fullName}>
          <TextInput
            placeholder="Nguyễn Văn A"
            value={form.fullName}
            onChange={set("fullName")}
            autoComplete="name"
          />
        </Field>
        <Field label="Username" error={errors.username}>
          <TextInput
            placeholder="nguyenvana"
            value={form.username}
            onChange={set("username")}
            autoComplete="username"
          />
        </Field>
      </div>

      <Field label="Email" error={errors.email}>
        <TextInput
          type="email"
          placeholder="you@company.com"
          value={form.email}
          onChange={set("email")}
          autoComplete="email"
        />
      </Field>

      <Field label="Mật khẩu" error={errors.password}>
        <TextInput
          type="password"
          placeholder="Tối thiểu 8 ký tự"
          value={form.password}
          onChange={set("password")}
          autoComplete="new-password"
        />
      </Field>

      <Field label="Xác nhận mật khẩu" error={errors.confirmPassword}>
        <TextInput
          type="password"
          placeholder="Nhập lại mật khẩu"
          value={form.confirmPassword}
          onChange={set("confirmPassword")}
          autoComplete="new-password"
        />
      </Field>

      <SubmitBtn loading={isLoading}>Tạo tài khoản</SubmitBtn>

      <p className="text-center text-xs text-slate-500">
        Đã có tài khoản?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors"
        >
          Đăng nhập
        </button>
      </p>
    </form>
  );
}

// ══════════════════════════════════════════════════════════════
// MAIN AUTH PAGE
// ══════════════════════════════════════════════════════════════
export default function AuthPage({ onLoginSuccess }) {
  const [mode, setMode] = useState("login"); // "login" | "register"

  // Animated background dots
  const dots = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: 1 + Math.random() * 2,
    delay: Math.random() * 4,
  }));

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: "radial-gradient(ellipse at 60% 30%, #0f2027 0%, #0a0f1a 60%, #050810 100%)",
        fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
      }}
    >
      {/* Ambient glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 70% 20%, rgba(6,182,212,0.07) 0%, transparent 70%), radial-gradient(ellipse 50% 40% at 20% 80%, rgba(59,130,246,0.06) 0%, transparent 70%)",
        }}
      />

      {/* Grid pattern */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Card */}
      <div
        className="relative w-full max-w-md"
        style={{ animation: "fadeUp 0.5s ease both" }}
      >
        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to   { opacity: 1; transform: translateY(0); }
          }
          @keyframes pulse-slow {
            0%, 100% { opacity: 0.4; }
            50%       { opacity: 1; }
          }
        `}</style>

        {/* Glass card */}
        <div
          className="relative rounded-3xl p-8 overflow-hidden"
          style={{
            background: "rgba(15, 23, 42, 0.85)",
            border: "1px solid rgba(99,179,237,0.12)",
            boxShadow:
              "0 0 0 1px rgba(255,255,255,0.03) inset, 0 32px 80px rgba(0,0,0,0.6), 0 0 60px rgba(6,182,212,0.05)",
            backdropFilter: "blur(24px)",
          }}
        >
          {/* Top accent line */}
          <div
            className="absolute top-0 left-8 right-8 h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(6,182,212,0.6), rgba(59,130,246,0.6), transparent)",
            }}
          />

          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
              style={{
                background: "linear-gradient(135deg, #06b6d4, #3b82f6)",
                boxShadow: "0 8px 24px rgba(6,182,212,0.35)",
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
            </div>
            <h1
              className="text-xl font-black tracking-tight text-white"
              style={{ letterSpacing: "-0.02em" }}
            >
              WMS CORE
            </h1>
            <p className="text-xs text-slate-500 mt-1 tracking-widest uppercase">
              Warehouse Management System
            </p>
          </div>

          {/* Tab switcher */}
          <div
            className="flex rounded-xl p-1 mb-7"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
          >
            {["login", "register"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMode(tab)}
                className="flex-1 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-200"
                style={
                  mode === tab
                    ? {
                        background: "linear-gradient(135deg, #0891b2, #2563eb)",
                        color: "#fff",
                        boxShadow: "0 4px 12px rgba(6,182,212,0.25)",
                      }
                    : { color: "#64748b" }
                }
              >
                {tab === "login" ? "Đăng nhập" : "Đăng ký"}
              </button>
            ))}
          </div>

          {/* Forms */}
          <div
            key={mode}
            style={{ animation: "fadeUp 0.3s ease both" }}
          >
            {mode === "login" ? (
              <LoginForm
                onSwitch={() => setMode("register")}
                onSuccess={onLoginSuccess}
              />
            ) : (
              <RegisterForm onSwitch={() => setMode("login")} />
            )}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-600 mt-5">
          © {new Date().getFullYear()} WMS Core · Dữ liệu được mã hóa và bảo mật
        </p>
      </div>
    </div>
  );
}