import { useI18n } from "@/lib/i18n";

const CONTENT = {
  terms: {
    ar: {
      title: "شروط الاستخدام",
      intro:
        "باستخدامك منصة لونُطق فإنك توافق على هذه الشروط. لونُطق مساحة للتعبير والإبداع للأطفال، وليست أداة تشخيص أو علاج طبي أو نفسي.",
      sections: [
        ["طبيعة المنصة", "تقدّم لونُطق أنشطة رسم وقصص للتعبير الحر. لا تقدّم المنصة أي تشخيص أو تقييم نفسي، ولا تُغني عن استشارة مختص مؤهل عند الحاجة."],
        ["الحساب والمسؤولية", "حساب ولي الأمر مسؤول عن إنشاء ملفات الأطفال وإدارة رمز PIN الخاص بمنطقة الطفل. يجب الحفاظ على سرية كلمة المرور وعدم مشاركتها."],
        ["حساب المختص", "يُراجع حساب المختص ويُعتمد قبل ظهوره في الدليل، ولا يطّلع على بيانات أي طفل إلا بعد موافقة ولي الأمر ومشاركة تقرير محدد، ويمكن لولي الأمر إلغاء المشاركة في أي وقت."],
        ["الاشتراكات", "التجربة المجانية ٧ أيام دون خصم تلقائي. الاشتراك الشهري ٢٩٫٩٩ ريال، والسنوي ٢٩٩٫٩٩ ريال. الدفع في هذه المرحلة محاكاة داخلية ولا يتم تحصيل أي مبلغ حقيقي."],
        ["الاستخدام المقبول", "يُمنع استخدام المنصة لإيذاء أي طفل أو نشر محتوى غير لائق أو محاولة الوصول إلى بيانات مستخدم آخر."],
        ["تعديل الشروط", "قد نحدّث هذه الشروط، ويُعد استمرار استخدامك للمنصة موافقة على النسخة المحدثة."],
      ],
    },
    en: {
      title: "Terms of Use",
      intro:
        "By using LAWNATQ you agree to these terms. LAWNATQ is a space for children's expression and creativity; it is not a diagnostic, medical or psychological treatment tool.",
      sections: [
        ["What the platform is", "LAWNATQ offers drawing and story activities for free expression. It provides no diagnosis or psychological assessment and does not replace consulting a qualified specialist when needed."],
        ["Accounts and responsibility", "The parent account is responsible for creating children's profiles and managing the child-area PIN. Keep your password confidential and never share it."],
        ["Specialist accounts", "Specialist accounts are reviewed and approved before appearing in the directory. A specialist sees a child's data only after the parent consents and shares a specific report, and the parent may revoke that sharing at any time."],
        ["Subscriptions", "The free trial lasts 7 days with no automatic charge. Monthly is 29.99 SAR and yearly is 299.99 SAR. Payment at this stage is an in-app simulation; no real amount is charged."],
        ["Acceptable use", "Using the platform to harm any child, publish inappropriate content, or attempt to access another user's data is prohibited."],
        ["Changes", "We may update these terms; continuing to use the platform means you accept the updated version."],
      ],
    },
  },
  privacy: {
    ar: {
      title: "سياسة الخصوصية",
      intro:
        "خصوصية بيانات الأطفال أولوية في لونُطق. نجمع أقل قدر ممكن من المعلومات، ونحميها بصلاحيات على مستوى الخادم وقاعدة البيانات.",
      sections: [
        ["البيانات التي نجمعها", "بيانات حساب ولي الأمر (الاسم، البريد، الجوال)، وبيانات ملف الطفل (الاسم أو الاسم المستعار، العمر، اللغة، الصورة الرمزية)، والرسومات والقصص واختيارات المشاعر وسجل الأنشطة."],
        ["كيف نستخدمها", "لعرض الأنشطة داخل المنصة، وحفظ أعمال الطفل في مكتبته، وتوفير ملاحظات وصفية لولي الأمر. لا نستخدم بيانات الطفل لأي تشخيص أو تصنيف."],
        ["من يراها", "يرى ولي الأمر بيانات أطفاله فقط. لا يرى المختص أي بيانات إلا بعد موافقة ولي الأمر وتحديد نطاق المشاركة، ويمكن إلغاء المشاركة في أي وقت. لا تُعرض بيانات الطفل في صفحات عامة."],
        ["الملفات والصور", "تُحفظ الرسومات والصور في مساحة تخزين آمنة، وتُخزَّن مراجعها في قاعدة البيانات."],
        ["حقوقك", "يمكنك طلب حذف الحساب وبيانات الأطفال من صفحة الإعدادات والخصوصية في لوحة ولي الأمر."],
        ["التواصل", "لأي سؤال حول الخصوصية راسلنا على lonotq@gmail.com."],
      ],
    },
    en: {
      title: "Privacy Policy",
      intro:
        "Children's data privacy is a priority at LAWNATQ. We collect as little information as possible and protect it with server-side and database-level permissions.",
      sections: [
        ["What we collect", "Parent account details (name, email, phone), child profile details (name or nickname, age, language, avatar), drawings, stories, mood choices and the activity log."],
        ["How we use it", "To show activities inside the platform, save the child's work in their library, and give parents descriptive notes. We never use a child's data for diagnosis or classification."],
        ["Who can see it", "A parent sees only their own children's data. A specialist sees nothing until the parent consents and chooses the scope, and sharing can be revoked at any time. A child's data is never shown on public pages."],
        ["Files and images", "Drawings and images are stored in secure storage, and their references are saved in the database."],
        ["Your rights", "You can request deletion of your account and children's data from Settings & privacy in the parent dashboard."],
        ["Contact", "For any privacy question email lonotq@gmail.com."],
      ],
    },
  },
};

export function LegalPage({ kind }) {
  const { lang } = useI18n();
  const data = CONTENT[kind][lang] ?? CONTENT[kind].ar;
  return (
    <div className="lq-section py-10">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-black text-ink sm:text-4xl">{data.title}</h1>
        <p className="mt-3 text-base leading-loose text-ink/65">{data.intro}</p>
        <div className="mt-6 space-y-3">
          {data.sections.map(([heading, body]) => (
            <section key={heading} className="lq-card p-6">
              <h2 className="mb-2 text-lg font-black text-ink">{heading}</h2>
              <p className="text-sm leading-loose text-ink/65">{body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}