import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { AuthShell } from "@/components/auth/AuthShell";
import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordRules } from "@/components/auth/PasswordRules";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { isStrongPassword } from "@/lib/validation";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  component: ResetPasswordRoute,
});

function ResetPasswordRoute() {
  const { t } = useI18n();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get("token") || "");
  }, []);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!isStrongPassword(password)) {
      setError(t("auth.weakPassword"));
      return;
    }
    setBusy(true);
    try {
      await base44.auth.resetPassword({ resetToken: token, newPassword: password });
      window.location.href = "/login";
    } catch (err) {
      setError(err?.message || t("common.error"));
      setBusy(false);
    }
  }

  return (
    <AuthShell title={t("auth.resetTitle")} subtitle={t("auth.newPassword")}>
      <form onSubmit={submit} className="space-y-4">
        {error && <div className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive">{error}</div>}
        {!token && (
          <div className="rounded-2xl bg-sun/15 px-4 py-3 text-sm font-bold text-ink/70">
            {t("auth.resetSub")}
          </div>
        )}
        <PasswordField value={password} onChange={setPassword} placeholder={t("auth.newPassword")} />
        <PasswordRules value={password} />
        <Button type="submit" disabled={busy || !token} className="h-12 w-full rounded-full font-black">
          {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
          {t("common.save")}
        </Button>
      </form>
    </AuthShell>
  );
}