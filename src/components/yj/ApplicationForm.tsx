import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { CloudUpload, FileText, Loader2, Trash2, ChevronDown, Search } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { submitApplicationFn } from "@/lib/applications.functions";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ROLES = [
  "Software Engineer",
  "Full Stack Developer",
  "AI/ML Engineer",
  "Data Analyst",
  "DevOps Engineer",
  "Cloud Engineer",
  "Cybersecurity Analyst",
  "Product Manager",
  "UI/UX Designer",
];

const ACCEPT = [".pdf", ".doc", ".docx"];
const MAX_BYTES = 5 * 1024 * 1024;

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}

export function ApplicationForm({
  token,
  defaults,
}: {
  token: string;
  defaults: { fullName?: string; email?: string; phoneNumber?: string };
}) {
  const submit = useServerFn(submitApplicationFn);
  const [fullName, setFullName] = useState(defaults.fullName ?? "");
  const [email, setEmail] = useState(defaults.email ?? "");
  const [phone, setPhone] = useState(defaults.phoneNumber ?? "");
  const [role, setRole] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [drag, setDrag] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingDropRef = useRef<File | null>(null);
  const pickerFrameRef = useRef<number | null>(null);
  const pickerTimerRef = useRef<number | null>(null);
  const pickerOpeningRef = useRef(false);

  useEffect(() => {
    if (defaults.fullName && !fullName) setFullName(defaults.fullName);
    if (defaults.email && !email) setEmail(defaults.email);
    if (defaults.phoneNumber && !phone) setPhone(defaults.phoneNumber);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaults.fullName, defaults.email, defaults.phoneNumber]);

  useEffect(() => {
    return () => {
      if (pickerFrameRef.current !== null) cancelAnimationFrame(pickerFrameRef.current);
      if (pickerTimerRef.current !== null) window.clearTimeout(pickerTimerRef.current);
    };
  }, []);

  const clearDialogSideEffects = () => {
    if (typeof document !== "undefined") {
      document.body.style.pointerEvents = "";
    }
  };

  const openFilePickerAfterDialogClose = () => {
    if (pickerOpeningRef.current) return;
    pickerOpeningRef.current = true;

    if (pickerFrameRef.current !== null) cancelAnimationFrame(pickerFrameRef.current);
    if (pickerTimerRef.current !== null) window.clearTimeout(pickerTimerRef.current);

    pickerFrameRef.current = requestAnimationFrame(() => {
      pickerFrameRef.current = null;
      pickerTimerRef.current = window.setTimeout(() => {
        pickerTimerRef.current = null;
        pickerOpeningRef.current = false;
        clearDialogSideEffects();
        inputRef.current?.click();
      }, 0);
    });
  };

  const onFile = (f: File | null) => {
    if (!f) return;
    const okExt = ACCEPT.some((e) => f.name.toLowerCase().endsWith(e));
    if (!okExt) return toast.error("Only PDF, DOC, or DOCX are accepted");
    if (f.size > MAX_BYTES) return toast.error("File must be under 5 MB");
    setFile(f);
    toast.success(`Selected ${f.name}`);
  };

  const requestUpload = () => {
    pendingDropRef.current = null;
    setVerifyOpen(true);
  };

  const handleUnderstand = () => {
    const pendingDrop = pendingDropRef.current;
    pendingDropRef.current = null;
    setVerifyOpen(false);

    if (pendingDrop) {
      requestAnimationFrame(() => {
        clearDialogSideEffects();
        onFile(pendingDrop);
      });
      return;
    }

    openFilePickerAfterDialogClose();
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDrag(false);
    const f = e.dataTransfer.files?.[0];
    if (!f) return;
    if (!file) {
      // Drop also requires verification first — stash and show dialog
      setVerifyOpen(true);
      // Use the dropped file once they confirm
      pendingDropRef.current = f;
      return;
    }
    onFile(f);
  };
  const cancelVerification = () => {
    pendingDropRef.current = null;
    pickerOpeningRef.current = false;
    setVerifyOpen(false);
    clearDialogSideEffects();
  };

  const handleDialogOpenChange = (open: boolean) => {
    setVerifyOpen(open);
    if (!open) {
      pendingDropRef.current = null;
      clearDialogSideEffects();
    }
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return toast.error("Full name is required");
    if (!email.trim()) return toast.error("Email is required");
    if (!phone.trim()) return toast.error("Phone number is required");
    if (!role.trim()) return toast.error("Please select or enter a targeted role");
    if (!file) return toast.error("Please upload your resume");
    setBusy(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await submit({
        data: {
          token,
          fullName: fullName.trim(),
          email: email.trim(),
          phoneNumber: phone.trim(),
          targetedRole: role.trim(),
          resumeName: file.name,
          resumeMime: file.type || "application/octet-stream",
          resumeDataUrl: dataUrl,
        },
      });
      if (!res.ok) {
        toast.error(res.error ?? "Submission failed");
        return;
      }
      toast.success("Application submitted. We'll be in touch on WhatsApp.");
      setFile(null);
      setRole("");
    } catch {
      toast.error("Submission failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <motion.form
        onSubmit={onSubmit}
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="glass-strong glow-ring rounded-3xl p-6 md:p-8"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Full Name">
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </Field>
          <Field label="Email Address">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Phone Number">
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555 123 4567" />
          </Field>
          <Field label="Targeted Role">
            <RoleAutocomplete value={role} onChange={setRole} options={ROLES} />
            <p className="mt-1.5 text-xs text-muted-foreground">
              Can't find your role? Type your custom role.
            </p>
          </Field>

          <div className="md:col-span-2">
            <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">Resume</Label>
            <div
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={onDrop}
              onClick={requestUpload}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); requestUpload(); } }}
              className={`glass cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${
                drag ? "border-primary bg-primary/10" : "border-primary/20 hover:border-primary/40"
              }`}
            >
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <FileText className="h-5 w-5 text-primary" />
                  <span className="text-sm">{file.name}</span>
                  <span className="text-xs text-muted-foreground">
                    ({(file.size / 1024).toFixed(0)} KB)
                  </span>
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                    className="text-muted-foreground hover:text-foreground"
                    aria-label="Remove"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <CloudUpload className="h-8 w-8 text-primary" />
                  <p className="text-sm">Click or drag your resume here to upload</p>
                  <p className="text-xs text-muted-foreground">PDF, DOC, DOCX · up to 5 MB</p>
                </div>
              )}
              <input
                ref={inputRef}
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={(e) => {
                  onFile(e.target.files?.[0] ?? null);
                  // reset so selecting the same file twice still triggers change
                  e.target.value = "";
                }}
              />
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={busy} className="btn-primary rounded-xl px-6">
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit Application
          </Button>
        </div>
      </motion.form>

      <Dialog open={verifyOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="glass-strong border-primary/20 sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Profile Verification Notice</DialogTitle>
            <DialogDescription className="pt-2 leading-relaxed">
              To maintain hiring quality and transparency, our team may review your resume and experience details
              during the verification process. Please ensure the information provided is accurate and genuine.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <DialogClose asChild>
              <Button variant="outline" onClick={cancelVerification}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              className="btn-primary"
              onClick={handleUnderstand}
            >
              I Understand
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function RoleAutocomplete({
  value, onChange, options,
}: { value: string; onChange: (v: string) => void; options: string[] }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.toLowerCase().includes(q));
  }, [value, options]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div ref={wrapRef} className="relative">
      <div className="glass flex items-center gap-2 rounded-md border border-input px-3 py-1 h-9">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={value}
          onChange={(e) => { onChange(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search or type a custom role"
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="text-muted-foreground hover:text-foreground"
          aria-label="Toggle role list"
        >
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="glass-strong absolute z-20 mt-1.5 max-h-60 w-full overflow-auto rounded-xl p-1 text-sm shadow-xl"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-xs text-muted-foreground">
                No match. We'll use "{value}" as your role.
              </li>
            ) : (
              filtered.map((opt) => (
                <li key={opt}>
                  <button
                    type="button"
                    onClick={() => { onChange(opt); setOpen(false); }}
                    className="w-full rounded-lg px-3 py-2 text-left hover:bg-primary/10"
                  >
                    {opt}
                  </button>
                </li>
              ))
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
