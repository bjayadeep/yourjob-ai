import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck, Users, Zap, Sparkles, ArrowRight, CheckCircle2,
  MessageCircle, BadgeCheck, Bell, Target,
} from "lucide-react";
import { Navbar } from "@/components/yj/Navbar";
import { AuthModals } from "@/components/yj/AuthModals";
import { ApplicationForm } from "@/components/yj/ApplicationForm";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "YoursJob — Get Verified for Your Dream Job" },
      {
        name: "description",
        content:
          "Get your dream job delivered to WhatsApp. AI-curated, verified opportunities matched to your skills and goals.",
      },
      { property: "og:title", content: "YoursJob — Get Verified for Your Dream Job" },
      {
        property: "og:description",
        content: "AI-curated, verified opportunities delivered to your WhatsApp.",
      },
    ],
  }),
  component: Page,
});

type AuthUser = { id: number; email: string; fullName?: string; phoneNumber?: string };

function Page() {
  const [authMode, setAuthMode] = useState<"login" | "signup" | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const t = localStorage.getItem("yj_token");
    const u = localStorage.getItem("yj_user");
    if (t && u) {
      try {
        setToken(t);
        setUser(JSON.parse(u));
      } catch { /* ignore */ }
    }
  }, []);

  const handleAuthed = (tok: string, u: AuthUser) => {
    setToken(tok);
    setUser(u);
    localStorage.setItem("yj_token", tok);
    localStorage.setItem("yj_user", JSON.stringify(u));
    setAuthMode(null);
    setTimeout(() => scrollTo("apply"), 80);
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("yj_token");
    localStorage.removeItem("yj_user");
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const isAuthed = !!token && !!user;

  return (
    <div className="min-h-screen">
      <Navbar
        isAuthed={isAuthed}
        userName={user?.fullName ?? user?.email}
        onLogin={() => setAuthMode("login")}
        onSignup={() => setAuthMode("signup")}
        onLogout={handleLogout}
        onNavigate={scrollTo}
      />

      <Hero
        onApply={() => (isAuthed ? scrollTo("apply") : setAuthMode("signup"))}
        onLearn={() => scrollTo("features")}
      />

      <Features />

      <section id="apply" className="mx-auto max-w-5xl px-4 py-20">
        <SectionHeader
          eyebrow="Application"
          title={isAuthed ? "Submit your profile" : "Sign in to submit your profile"}
        />
        {isAuthed && token ? (
          <ApplicationForm
            token={token}
            defaults={{
              fullName: user?.fullName,
              email: user?.email,
              phoneNumber: user?.phoneNumber,
            }}
          />
        ) : (
          <div className="glass-strong glow-ring flex flex-col items-center gap-4 rounded-3xl p-10 text-center">
            <p className="text-muted-foreground">Create your account in seconds to apply.</p>
            <button onClick={() => setAuthMode("signup")} className="btn-primary rounded-xl px-5 py-2.5 text-sm font-medium">
              Get started
            </button>
          </div>
        )}
      </section>

      <About />
      <Footer />

      <AuthModals
        mode={authMode}
        onClose={() => setAuthMode(null)}
        onAuthed={handleAuthed}
        onSwap={(m) => setAuthMode(m)}
      />
    </div>
  );
}

function Hero({ onApply, onLearn }: { onApply: () => void; onLearn: () => void }) {
  return (
    <section id="home" className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <motion.div
          className="absolute -top-32 left-1/4 h-[28rem] w-[28rem] rounded-full"
          style={{ background: "radial-gradient(closest-side, oklch(0.6 0.25 295 / 55%), transparent)" }}
          animate={{ y: [0, 30, 0], x: [0, 20, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute right-0 top-40 h-[22rem] w-[22rem] rounded-full"
          style={{ background: "radial-gradient(closest-side, oklch(0.55 0.22 250 / 50%), transparent)" }}
          animate={{ y: [0, -25, 0], x: [0, -15, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-24 pt-20 text-center md:pt-28">
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="glass mx-auto mb-6 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs"
        >
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          AI-powered candidate verification
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="text-balance text-5xl font-semibold tracking-tight md:text-7xl"
        >
          <span className="text-gradient">Get Verified</span>
          <br /> for Your Dream Job
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="mx-auto mt-5 max-w-2xl text-balance text-base text-muted-foreground md:text-lg"
        >
          Get your dream job delivered to WhatsApp. AI-curated, verified opportunities matched to your skills and goals.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <button onClick={onApply} className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium">
            Apply Now <ArrowRight className="h-4 w-4" />
          </button>
          <button onClick={onLearn} className="btn-ghost-glass rounded-xl px-5 py-3 text-sm">
            Learn More
          </button>
        </motion.div>
      </div>
    </section>
  );
}

function SectionHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold md:text-4xl">{title}</h2>
      {subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

function Features() {
  const items = [
    {
      icon: ShieldCheck,
      title: "Resume Verification",
      desc: "Every profile is checked against experience signals to ensure authenticity.",
    },
    {
      icon: Users,
      title: "Smart Candidate Updates",
      desc: "Stay informed with real-time WhatsApp updates about your profile verification.",
    },
    {
      icon: Zap,
      title: "Fast Application Review",
      desc: "AI triage surfaces strong matches in hours, not weeks.",
    },
  ];
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-20">
      <SectionHeader eyebrow="Features" title="Built for serious candidates" />
      <div className="grid gap-5 md:grid-cols-3">
        {items.map((it, i) => (
          <motion.div
            key={it.title}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ y: -4 }}
            className="glass-strong glow-ring rounded-3xl p-6 transition-shadow hover:shadow-[0_0_60px_-15px_oklch(0.7_0.22_295/55%)]"
          >
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl btn-primary">
              <it.icon className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-semibold">{it.title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{it.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function About() {
  const bullets = [
    "AI-curated job opportunity updates",
    "WhatsApp-based application notifications",
    "Smart profile verification workflow",
    "Privacy-first handling of candidate information",
    "Faster and simpler candidate experience",
  ];
  const statusItems = [
    { icon: MessageCircle, label: "WhatsApp updates enabled" },
    { icon: BadgeCheck, label: "Profile verification in progress" },
    { icon: Target, label: "Role preferences matched" },
    { icon: Bell, label: "Opportunity alerts active" },
  ];
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-20">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">About</p>
          <h2 className="mt-2 text-3xl font-semibold md:text-4xl">
            Verified opportunities. Smarter job discovery.
          </h2>
          <p className="mt-3 text-muted-foreground">
            YoursJob helps candidates discover AI-curated and verified job opportunities delivered directly through
            WhatsApp. We simplify the application experience by helping serious candidates stay informed with smart
            profile verification updates and relevant opportunities matched to their skills and goals.
          </p>
          <ul className="mt-5 space-y-2">
            {bullets.map((b) => (
              <li key={b} className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-primary" /> {b}
              </li>
            ))}
          </ul>
        </div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          className="glass-strong glow-ring relative rounded-3xl p-6 md:p-8"
        >
          <div className="animate-float space-y-3">
            <div className="flex items-center justify-between">
              <span className="glass inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_10px_oklch(0.7_0.22_295)]" />
                Profile Active
              </span>
              <span className="text-xs text-muted-foreground">Live</span>
            </div>

            <div className="glass rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-lg btn-primary">
                  <Sparkles className="h-4 w-4" />
                </div>
                <p className="text-sm font-medium">
                  AI-curated opportunities matched to your skills
                </p>
              </div>
            </div>

            <div className="glass rounded-2xl p-4">
              <ul className="space-y-2.5">
                {statusItems.map((s) => (
                  <li key={s.label} className="flex items-center gap-2.5 text-sm">
                    <s.icon className="h-4 w-4 text-primary" />
                    <span>{s.label}</span>
                    <CheckCircle2 className="ml-auto h-4 w-4 text-primary/80" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="mx-auto max-w-7xl px-4 pb-10 pt-6">
      <div className="glass-strong flex flex-col items-center justify-between gap-4 rounded-2xl px-6 py-5 md:flex-row">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-md btn-primary">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span className="text-sm font-semibold">
            Yours<span className="text-gradient">Job</span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-xs text-muted-foreground">
          <a href="#" className="hover:text-foreground">Privacy Policy</a>
          <a href="#" className="hover:text-foreground">Terms & Conditions</a>
        </div>
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} YoursJob. All rights reserved.
      </p>
    </footer>
  );
}
