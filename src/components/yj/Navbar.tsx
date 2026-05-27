import { motion } from "framer-motion";
import { Sparkles, Menu, X } from "lucide-react";
import { useState } from "react";

type Props = {
  isAuthed: boolean;
  userName?: string;
  onLogin: () => void;
  onSignup: () => void;
  onLogout: () => void;
  onNavigate: (id: string) => void;
};

export function Navbar({ isAuthed, userName, onLogin, onSignup, onLogout, onNavigate }: Props) {
  const [open, setOpen] = useState(false);
  const links = [
    { id: "home", label: "Home" },
    { id: "features", label: "Features" },
    { id: "about", label: "About" },
  ];
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-40"
    >
      <div className="mx-auto mt-3 max-w-7xl px-4">
        <div className="glass-strong glow-ring flex items-center justify-between rounded-2xl px-4 py-3">
          <button onClick={() => onNavigate("home")} className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg btn-primary">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              Yours<span className="text-gradient">Job</span>
            </span>
          </button>

          <nav className="hidden items-center gap-6 md:flex">
            {links.map((l) => (
              <button
                key={l.id}
                onClick={() => onNavigate(l.id)}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {l.label}
              </button>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            {isAuthed ? (
              <>
                <span className="text-sm text-muted-foreground">Hi, {userName?.split(" ")[0]}</span>
                <button onClick={onLogout} className="btn-ghost-glass rounded-xl px-4 py-2 text-sm">
                  Logout
                </button>
              </>
            ) : (
              <>
                <button onClick={onLogin} className="btn-ghost-glass rounded-xl px-4 py-2 text-sm">
                  Login
                </button>
                <button onClick={onSignup} className="btn-primary rounded-xl px-4 py-2 text-sm font-medium">
                  Sign Up
                </button>
              </>
            )}
          </div>

          <button onClick={() => setOpen(!open)} className="md:hidden text-foreground">
            {open ? <X /> : <Menu />}
          </button>
        </div>

        {open && (
          <div className="glass mt-2 rounded-2xl p-4 md:hidden">
            <div className="flex flex-col gap-3">
              {links.map((l) => (
                <button
                  key={l.id}
                  onClick={() => {
                    setOpen(false);
                    onNavigate(l.id);
                  }}
                  className="text-left text-sm text-muted-foreground"
                >
                  {l.label}
                </button>
              ))}
              <div className="mt-2 flex gap-2">
                {isAuthed ? (
                  <button onClick={onLogout} className="btn-ghost-glass flex-1 rounded-xl px-4 py-2 text-sm">
                    Logout
                  </button>
                ) : (
                  <>
                    <button onClick={onLogin} className="btn-ghost-glass flex-1 rounded-xl px-4 py-2 text-sm">
                      Login
                    </button>
                    <button onClick={onSignup} className="btn-primary flex-1 rounded-xl px-4 py-2 text-sm">
                      Sign Up
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.header>
  );
}
