import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2, Mail, Lock, User, Phone } from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { Modal } from "./Modal";
import { loginFn, signupFn } from "@/lib/auth.functions";

type AuthUser = { id: number; email: string; fullName?: string };

export function AuthModals({
  mode,
  onClose,
  onAuthed,
  onSwap,
}: {
  mode: "login" | "signup" | null;
  onClose: () => void;
  onAuthed: (token: string, user: AuthUser) => void;
  onSwap: (m: "login" | "signup") => void;
}) {
  return (
    <>
      <Modal open={mode === "login"} onClose={onClose} title="Welcome back">
        <LoginForm onAuthed={onAuthed} onSwap={() => onSwap("signup")} />
      </Modal>
      <Modal open={mode === "signup"} onClose={onClose} title="Create your account">
        <SignupForm onAuthed={onAuthed} onSwap={() => onSwap("login")} />
      </Modal>
    </>
  );
}

function Field({
  icon, ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { icon: React.ReactNode }) {
  return (
    <div className="glass flex items-center gap-2 rounded-xl px-3 py-2.5 focus-within:border-primary/60">
      <span className="text-muted-foreground">{icon}</span>
      <input
        {...props}
        className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

function LoginForm({ onAuthed, onSwap }: { onAuthed: (t: string, u: AuthUser) => void; onSwap: () => void }) {
  const login = useServerFn(loginFn);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return toast.error("Please fill in all fields");
    setBusy(true);
    try {
      const res = await login({ data: { email, password } });
      if (!res.ok) return toast.error(res.error);
      toast.success("Logged in");
      if (!remember) sessionStorage.setItem("yj_session", "1");
      onAuthed(res.token, res.user);
    } catch {
      toast.error("Login failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.form onSubmit={submit} className="flex flex-col gap-3"
      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <Field icon={<Mail className="h-4 w-4" />} type="email" placeholder="Email"
        value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      <div className="glass flex items-center gap-2 rounded-xl px-3 py-2.5">
        <Lock className="h-4 w-4 text-muted-foreground" />
        <input
          type={show ? "text" : "password"} placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} autoComplete="current-password"
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <button type="button" onClick={() => setShow(!show)} className="text-muted-foreground">
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          Remember me
        </label>
        <button type="button" onClick={() => toast("Password reset link will be emailed (demo).")}
          className="hover:text-foreground">Forgot password?</button>
      </div>
      <button disabled={busy} className="btn-primary mt-2 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Log in
      </button>
      <p className="text-center text-xs text-muted-foreground">
        Don't have an account?{" "}
        <button type="button" className="text-foreground underline-offset-2 hover:underline" onClick={onSwap}>
          Sign up
        </button>
      </p>
    </motion.form>
  );
}

function SignupForm({ onAuthed, onSwap }: { onAuthed: (t: string, u: AuthUser) => void; onSwap: () => void }) {
  const signup = useServerFn(signupFn);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phoneNumber || !password) return toast.error("Please fill all fields");
    if (password.length < 8) return toast.error("Password must be at least 8 characters");
    if (password !== confirm) return toast.error("Passwords do not match");
    setBusy(true);
    try {
      const res = await signup({ data: { fullName, email, phoneNumber, password } });
      if (!res.ok) return toast.error(res.error);
      toast.success("Welcome to YoursJob!");
      onAuthed(res.token, res.user);
    } catch {
      toast.error("Signup failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.form onSubmit={submit} className="flex flex-col gap-3"
      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
      <Field icon={<User className="h-4 w-4" />} placeholder="Full name" value={fullName}
        onChange={(e) => setFullName(e.target.value)} />
      <Field icon={<Mail className="h-4 w-4" />} type="email" placeholder="Email" value={email}
        onChange={(e) => setEmail(e.target.value)} />
      <Field icon={<Phone className="h-4 w-4" />} placeholder="Phone number" value={phoneNumber}
        onChange={(e) => setPhoneNumber(e.target.value)} />
      <div className="glass flex items-center gap-2 rounded-xl px-3 py-2.5">
        <Lock className="h-4 w-4 text-muted-foreground" />
        <input
          type={show ? "text" : "password"} placeholder="Password (min 8 chars)" value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <button type="button" onClick={() => setShow(!show)} className="text-muted-foreground">
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      <Field icon={<Lock className="h-4 w-4" />} type={show ? "text" : "password"}
        placeholder="Confirm password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      <button disabled={busy} className="btn-primary mt-2 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium">
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} Create account
      </button>
      <p className="text-center text-xs text-muted-foreground">
        Already have an account?{" "}
        <button type="button" className="text-foreground underline-offset-2 hover:underline" onClick={onSwap}>
          Log in
        </button>
      </p>
    </motion.form>
  );
}
