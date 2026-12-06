import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { AuthShell } from "@/components/auth/AuthShell";
import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordRules } from "@/components/auth/PasswordRules";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { isStrongPassword } from "@/lib/validation";

export const Route = createFileRoute("/forgot-password")({
  ssr: false,
  component: ForgotPasswordRoute,
});

function ForgotPasswordRoute() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await base44.auth.resetPasswordRequest(email.trim());
      setSent(true);
    } catch (err) {
      setError(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title={t("auth.resetTitle")} subtitle={t("auth.resetSub")}>
      {sent ? (
        <p className="rounded-2xl bg-mint/15 p-4 text-sm font-bold leading-relaxed text-ink/75">{t("auth.resetSent")}</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && <div className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive">{error}</div>}
          <input
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("auth.email")}
            className="lq-input"
            required
          />
          <Button type="submit" disabled={busy} className="h-12 w-full rounded-full font-black">
            {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
            {t("common.submit")}
          </Button>
        </form>
      )}
      <Link to="/login" className="mt-4 block text-center text-sm font-bold text-grape hover:underline">
        {t("auth.signIn")}
      </Link>
    </AuthShell>
  );
}