import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Loader2, ShieldCheck, Stethoscope, UserRound, Users } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { submitSpecialistApplication } from "@/lib/server-fns";
import { submitTeamApplication } from "@/lib/team-fns";
import { AuthShell } from "@/components/auth/AuthShell";
import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordRules } from "@/components/auth/PasswordRules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/lib/i18n";
import { SPECIALIST_FIELDS } from "@/lib/specialistFields";
import { TEAM_AREAS } from "@/lib/teamFields";
import { isStrongPassword, isValidEmail } from "@/lib/validation";

const EMPTY = {
  full_name: "",
  email: "",
  phone: "",
  password: "",
  confirm: "",
  specialty: "",
  qualification: "",
  workplace: "",
  years_experience: "",
  bio: "",
  area: "",
  skills: "",
  motivation: "",
  portfolio_url: "",
  terms: false,
};

export function LawnatqRegister({ returnTo = "/portal", initialType = null }) {
  const { t, lang, isRTL } = useI18n();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;
  const [type, setType] = useState(initialType);
  const [step, setStep] = useState(initialType ? "form" : "type");
  const [form, setForm] = useState(EMPTY);
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (event) => {
    const value = event?.target ? event.target.value : event;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  function validate() {
    const name = form.full_name.trim();
    if (name.length < 2 || /[\d٠-٩]/.test(name)) return t("auth.invalidName");
    if (!isValidEmail(form.email.trim())) return t("auth.invalidEmail");
    if (form.phone && !/^\d{7,15}$/.test(form.phone)) return t("auth.invalidPhone");
    if (!isStrongPassword(form.password)) return t("auth.weakPassword");
    if (form.password !== form.confirm) return t("auth.passwordMismatch");
    if (!form.terms) return t("auth.needTerms");
    if (type === "specialist" && (!form.specialty || !form.qualification)) {
      return lang === "ar" ? "يرجى إكمال التخصص والمؤهل العلمي." : "Please complete specialty and qualification.";
    }
    if (type === "team") {
      if (!form.area) {
        return lang === "ar" ? "يرجى اختيار مجال المساهمة." : "Please choose a contribution area.";
      }
      if (form.motivation.trim().length < 10) {
        return lang === "ar"
          ? "يرجى كتابة سبب الانضمام (١٠ أحرف على الأقل)."
          : "Please write why you want to join (at least 10 characters).";
      }
    }
    return "";
  }

  async function createAccount(event) {
    event.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setBusy(true);
    try {
      await base44.auth.register({ email: form.email.trim(), password: form.password });
      setStep("otp");
    } catch (err) {
      setError(err?.message || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  async function verifyCode(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await base44.auth.verifyOtp({ email: form.email.trim(), otpCode: otp });
      if (result?.mfa_required) {
        setError(lang === "ar" ? "يلزم التحقق بخطوتين، يرجى تسجيل الدخول." : "Two-factor authentication is required, please sign in.");
        setBusy(false);
        return;
      }
      if (result?.access_token) base44.auth.setToken(result.access_token);

      if (type === "parent") {
        await base44.entities.ParentProfile.create({
          full_name: form.full_name,
          email: form.email.trim(),
          phone: form.phone,
          language: lang,
          terms_accepted: true,
        });
        const start = new Date();
        const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
        await base44.entities.Subscription.create({
          parent_id: (await base44.auth.me()).id,
          plan: "trial",
          status: "active",
          start_date: start.toISOString(),
          end_date: end.toISOString(),
          amount: 0,
          simulated: true,
        });
        await base44.entities.UserSettings.create({
          user_id: (await base44.auth.me()).id,
          language: lang,
        });
        window.location.href = "/parent";
      } else if (type === "team") {
        const teamResult = await submitTeamApplication({
          data: {
            full_name: form.full_name,
            phone: form.phone,
            area: form.area,
            skills: form.skills,
            motivation: form.motivation,
            portfolio_url: form.portfolio_url,
          },
        });
        if (!teamResult?.ok && teamResult?.reason !== "already_applied") {
          setError(t("common.error"));
          setBusy(false);
          return;
        }
        setStep("team_pending");
        setBusy(false);
      } else {
        const result = await submitSpecialistApplication({
          data: {
            full_name: form.full_name,
            phone: form.phone,
            specialty: form.specialty,
            qualification: form.qualification,
            workplace: form.workplace,
            years_experience: Number(form.years_experience) || 0,
            bio: form.bio,
            documents,
          },
        });
        if (!result?.ok && result?.reason !== "already_applied") {
          setError(t("common.error"));
          setBusy(false);
          return;
        }
        setStep("pending");
        setBusy(false);
      }
    } catch (err) {
      setError(err?.message || t("common.error"));
      setBusy(false);
    }
  }

  async function resend() {
    try {
      await base44.auth.resendOtp(form.email.trim());
      toast.success(t("auth.codeSent"));
    } catch (err) {
      setError(err?.message || t("common.error"));
    }
  }

  if (step === "pending") {
    return (
      <AuthShell title={t("auth.pendingTitle")} subtitle={t("auth.pendingText")}>
        <div className="rounded-2xl bg-sun/15 p-4 text-sm font-bold leading-relaxed text-ink/75">{t("spec.pendingNotice")}</div>
        <Link to="/login" className="mt-5 block">
          <Button className="h-12 w-full rounded-full font-black">{t("auth.signIn")}</Button>
        </Link>
      </AuthShell>
    );
  }

  if (step === "team_pending") {
    return (
      <AuthShell title={t("auth.teamPendingTitle")} subtitle={t("auth.teamPendingText")}>
        <div className="rounded-2xl bg-sun/15 p-4 text-sm font-bold leading-relaxed text-ink/75">
          {lang === "ar"
            ? "يمكنك متابعة حالة طلبك من مساحة الفريق بعد تسجيل الدخول."
            : "You can follow your request status from the team space after signing in."}
        </div>
        <Link to="/login" className="mt-5 block">
          <Button className="h-12 w-full rounded-full font-black">{t("auth.signIn")}</Button>
        </Link>
      </AuthShell>
    );
  }

  if (step === "otp") {
    return (
      <AuthShell title={t("auth.otpTitle")} subtitle={`${t("auth.otpSub")} ${form.email}`}>
        {error && <div className="mb-4 rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive">{error}</div>}
        <form onSubmit={verifyCode} className="space-y-5">
          <div className="flex justify-center" dir="ltr">
            <InputOTP maxLength={6} value={otp} onChange={setOtp}>
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <InputOTPSlot key={index} index={index} className="h-12 w-11 text-lg" />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          <Button type="submit" disabled={busy || otp.length < 4} className="h-12 w-full rounded-full font-black">
            {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <Check className="me-2 h-4 w-4" />}
            {t("auth.verify")}
          </Button>
          <Button type="button" variant="ghost" className="w-full rounded-full font-bold" onClick={resend}>
            {t("auth.resend")}
          </Button>
        </form>
      </AuthShell>
    );
  }

  if (step === "type") {
    return (
      <AuthShell
        title={t("auth.registerTitle")}
        subtitle={t("auth.accountType")}
        footer={
          <>
            {t("auth.haveAccount")}{" "}
            <Link to="/login" className="font-black text-grape hover:underline">
              {t("auth.signIn")}
            </Link>
          </>
        }
      >
        <div className="grid gap-3">
          {[
            { key: "parent", icon: UserRound, title: t("auth.parent"), desc: t("auth.parentDesc"), tone: "from-[#F3E9FF] to-[#FFF0F4]" },
            { key: "specialist", icon: Stethoscope, title: t("auth.specialist"), desc: t("auth.specialistDesc"), tone: "from-[#EAF6FF] to-[#EAFBF6]" },
            { key: "team", icon: Users, title: t("auth.team"), desc: t("auth.teamDesc"), tone: "from-[#EAFBF6] to-[#FFF7E6]" },
          ].map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => {
                setType(option.key);
                setStep("form");
              }}
              className={`group flex items-center gap-4 rounded-3xl border border-border bg-gradient-to-br ${option.tone} p-5 text-start transition hover:-translate-y-0.5 hover:shadow-lg`}
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-grape shadow-sm">
                <option.icon className="h-6 w-6" />
              </span>
              <span className="flex-1">
                <span className="block text-lg font-black text-ink">{option.title}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-ink/60">{option.desc}</span>
              </span>
              <Arrow className="h-5 w-5 text-grape" />
            </button>
          ))}
        </div>
      </AuthShell>
    );
  }

  const isSpecialist = type === "specialist";
  const isTeam = type === "team";

  return (
    <AuthShell
      wide
      title={isSpecialist ? t("auth.specialist") : isTeam ? t("auth.team") : t("auth.parent")}
      subtitle={t("auth.registerTitle")}
      footer={
        <>
          {t("auth.haveAccount")}{" "}
          <Link to="/login" className="font-black text-grape hover:underline">
            {t("auth.signIn")}
          </Link>
        </>
      }
    >
      <button
        type="button"
        onClick={() => {
          setStep("type");
          setError("");
        }}
        className="mb-4 inline-flex items-center gap-1 text-xs font-bold text-ink/50 hover:text-grape"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t("auth.accountType")}
      </button>

      {error && <div className="mb-4 rounded-2xl bg-destructive/10 px-4 py-3 text-sm font-bold text-destructive">{error}</div>}

      <form onSubmit={createAccount} className="space-y-4">
        <Field label={t("auth.fullName")}>
          <Input
            value={form.full_name}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, full_name: event.target.value.replace(/[0-9٠-٩]/g, "") }))
            }
            className="lq-input"
            maxLength={80}
            autoComplete="name"
            required
          />
        </Field>
        <Field label={t("auth.email")}>
          <Input
            type="email"
            value={form.email}
            onChange={set("email")}
            dir="ltr"
            className="lq-input"
            autoComplete="email"
            required
          />
        </Field>
        <Field label={`${t("auth.phone")} · ${t("common.optional")}`}>
          <Input
            value={form.phone}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, phone: event.target.value.replace(/\D/g, "").slice(0, 15) }))
            }
            dir="ltr"
            inputMode="numeric"
            className="lq-input"
            autoComplete="tel"
          />
        </Field>

        {isTeam && (
          <>
            <Field label={t("auth.teamArea")}>
              <Select
                value={form.area}
                onValueChange={(value) => setForm((prev) => ({ ...prev, area: value }))}
              >
                <SelectTrigger className="lq-input">
                  <SelectValue placeholder={t("auth.teamArea")} />
                </SelectTrigger>
                <SelectContent>
                  {TEAM_AREAS.map((area) => (
                    <SelectItem key={area.key} value={area.key}>
                      {lang === "ar" ? area.ar : area.en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label={`${t("auth.teamSkills")} · ${t("common.optional")}`}>
              <Textarea value={form.skills} onChange={set("skills")} rows={2} className="rounded-2xl" />
            </Field>
            <Field label={t("auth.teamMotivation")}>
              <Textarea value={form.motivation} onChange={set("motivation")} rows={3} className="rounded-2xl" required />
            </Field>
            <Field label={t("auth.teamPortfolio")}>
              <Input value={form.portfolio_url} onChange={set("portfolio_url")} dir="ltr" className="lq-input" />
            </Field>
          </>
        )}

        {isSpecialist && (
          <>
            <Field label={t("auth.specialty")}>
              <Select
                value={form.specialty}
                onValueChange={(value) => setForm((prev) => ({ ...prev, specialty: value }))}
              >
                <SelectTrigger className="lq-input">
                  <SelectValue placeholder={t("auth.specialty")} />
                </SelectTrigger>
                <SelectContent>
                  {SPECIALIST_FIELDS.map((field) => (
                    <SelectItem key={field.key} value={lang === "ar" ? field.ar : field.en}>
                      {lang === "ar" ? field.ar : field.en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label={t("auth.qualification")}>
              <Input value={form.qualification} onChange={set("qualification")} className="lq-input" required />
            </Field>
            <Field label={t("auth.workplace")}>
              <Input value={form.workplace} onChange={set("workplace")} className="lq-input" />
            </Field>
            <Field label={t("auth.experience")}>
              <Input
                type="number"
                min="0"
                max="60"
                value={form.years_experience}
                onChange={set("years_experience")}
                className="lq-input"
              />
            </Field>
            <Field label={t("auth.bio")}>
              <Textarea value={form.bio} onChange={set("bio")} rows={3} className="rounded-2xl" />
            </Field>
            <Field label={t("auth.documents")} hint={t("auth.documentsHint")}>
              <Input
                type="file"
                accept="image/*,application/pdf"
                multiple
                onChange={async (event) => {
                  const files = Array.from(event.target.files || []);
                  if (!files.length) return;
                  setUploading(true);
                  try {
                    const uris = [];
                    for (const file of files.slice(0, 3)) {
                      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
                      uris.push(file_uri);
                    }
                    setDocuments((prev) => [...prev, ...uris]);
                    toast.success(t("common.saved"));
                  } catch (err) {
                    setError(err?.message || t("common.error"));
                  } finally {
                    setUploading(false);
                  }
                }}
                className="lq-input py-2.5"
              />
              {documents.length > 0 && <p className="mt-1 text-xs font-bold text-mint">{documents.length} ✓</p>}
            </Field>
          </>
        )}

        <Field label={t("auth.password")}>
          <PasswordField value={form.password} onChange={(v) => setForm((p) => ({ ...p, password: v }))} />
        </Field>
        <Field label={t("auth.confirmPassword")}>
          <PasswordField value={form.confirm} onChange={(v) => setForm((p) => ({ ...p, confirm: v }))} />
        </Field>
        <PasswordRules value={form.password} />

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-muted/60 p-3">
          <input
            type="checkbox"
            checked={form.terms}
            onChange={(e) => setForm((p) => ({ ...p, terms: e.target.checked }))}
            className="mt-1 h-4 w-4 shrink-0 rounded border-input accent-[#8A4FFF]"
          />
          <span className="text-xs font-bold leading-relaxed text-ink/65">
            {isSpecialist ? t("auth.termsSpecialist") : isTeam ? t("auth.termsTeam") : t("auth.terms")}{" "}
            <Link to="/terms" className="text-grape underline">
              {t("footer.terms")}
            </Link>
            {" · "}
            <Link to="/privacy" className="text-grape underline">
              {t("footer.privacy")}
            </Link>
          </span>
        </label>

        <Button type="submit" disabled={busy || uploading} className="h-12 w-full rounded-full text-base font-black">
          {busy ? <Loader2 className="me-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="me-2 h-4 w-4" />}
          {t("auth.createAccount")}
        </Button>
      </form>
    </AuthShell>
  );
}

function Field({ label, hint, children }) {
  return (
    <div>
      <Label className="mb-1.5 block text-sm font-bold text-ink/70">{label}</Label>
      {children}
      {hint && <p className="mt-1 text-[11px] font-bold text-ink/40">{hint}</p>}
    </div>
  );
}