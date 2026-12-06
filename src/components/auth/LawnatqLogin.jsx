import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { loginWithMfa } from "@/lib/authMfa";
import { MfaFlow } from "@/components/auth/MfaFlow";
import { MfaScreen } from "@/components/auth/MfaParts";
import { AuthShell } from "@/components/auth/AuthShell";
import { PasswordField } from "@/components/auth/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";
import { isValidEmail } from "@/lib/validation";
import { resolveHomePath } from "@/lib/roleHome";

export function LawnatqLogin() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState("parent");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mfaChallenge, setMfaChallenge] = useState(null);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!isValidEmail(email)) {
      setError(t("common.error"));
      return;
    }
    setBusy(true);
    try {
      const result = await loginWithMfa(email, password);
      if (result?.mfa_required) {
        setMfaChallenge(result);
        setBusy(false);
        return;
      }
      if (remember) window.localStorage.setItem("lawnatq_last_email", email);
      window.location.href = await resolveHomePath();
    } catch (err) {
      setError(err?.message || t("common.error"));
      setBusy(false);
    }
  }

  if (mfaChallenge) {
    return (
      <MfaScreen>
        <MfaFlow challenge={mfaChallenge} returnTo="/portal" />
      </MfaScreen>
    );
  }

  return (
    <AuthShell
      title={t("auth.loginTitle")}
      subtitle={t("brand.tagline")}
      footer={
        accountType === "admin" ? null : (
          <>
            {t("auth.noAccount")}{" "}
            <Link to="/register" search={{ type: accountType }} className="font-black text-grape hover:underline">
              {accountType === "specialist" ? t("spec.join") : t("auth.createAccount")}
            </Link>
          </>
        )
      }
    >
      <div className="mb-5 grid grid-cols-3 gap-2 rounded-full bg-muted p-1">
        {[
          { key: "parent", label: t("auth.parent") },
          { key: "specialist", label: t("auth.specialist") },
          { key: "admin", label: lang === "ar" ? "الإدارة" : "Admin" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setAccountType(tab.key)}
            className={`h-11 rounded-full text-sm font-black transition ${
              accountType === tab.key ? "bg-white text-grape shadow-sm" : "text-ink/55"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive">
          {error}
        </div>
      )}

      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="email" className="mb-1.5 block text-sm font-bold text-ink/70">
            {t("auth.email")}
          </Label>
          <Input
            id="email"
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="lq-input"
            autoComplete="email"
            required
          />
        </div>
        <div>
          <Label htmlFor="password" className="mb-1.5 block text-sm font-bold text-ink/70">
            {t("auth.password")}
          </Label>
          <PasswordField id="password" value={password} onChange={setPassword} autoComplete="current-password" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-sm font-bold text-ink/65">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-input accent-[#8A4FFF]"
            />
            {t("auth.remember")}
          </label>
          <Link to="/forgot-password" className="text-sm font-bold text-grape hover:underline">
            {t("auth.forgot")}
          </Link>
        </div>
        <Button type="submit" disabled={busy} className="h-12 w-full rounded-full text-base font-black">
          {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <LogIn className="me-2 h-4 w-4" />}
          {t("auth.signIn")}
        </Button>
      </form>

      <p className="mt-4 text-center text-xs font-bold text-ink/40">
        {accountType === "specialist"
          ? t("auth.specialistDesc")
          : accountType === "admin"
            ? lang === "ar"
              ? "دخول مخصص لحساب إدارة لونُطق الأساسي فقط."
              : "Reserved for the primary LAWNATQ admin account only."
            : t("auth.parentDesc")}
      </p>
      <button
        type="button"
        onClick={() => navigate({ to: "/" })}
        className="mt-2 block w-full text-center text-xs font-bold text-ink/45 hover:text-grape"
      >
        {t("kid.home")}
      </button>
    </AuthShell>
  );
}