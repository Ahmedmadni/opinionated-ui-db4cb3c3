import { z } from "zod";

export const CONTACT_EMAIL = "info@alostool.com.sa";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "الاسم مطلوب").max(80),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  phone: z.string().trim().min(8, "رقم الجوال مطلوب").max(20),
  email: z.string().trim().email("بريد إلكتروني غير صالح").max(255),
  service: z.string().refine(value => SERVICES.includes(value), "اختر الخدمة"),
  message: z.string().trim().min(10, "اكتب وصفاً للمشروع").max(1500),
});

export const SERVICES = [
  "الهدم",
  "الحفر والردم",
  "البنية التحتية",
  "أعمال الطرق",
  "تأجير المعدات",
  "استشارات هندسية",
];


// The browser only prepares a message. Nothing is transmitted by this helper.
export function prepareContactDraft(fields: unknown) {
  const result = contactSchema.safeParse(fields);
  if (!result.success) return { ok: false as const, error: result.error.issues[0].message };
  const { name, company, phone, email, service, message } = result.data;
  const subject = "استفسار عن مشروع - شركة الأسطول الآلي";
  const body = [
    "الاسم: " + name,
    "الشركة / الجهة: " + (company || "—"),
    "رقم الجوال: " + phone,
    "البريد الإلكتروني: " + email,
    "الخدمة المطلوبة: " + service,
    "",
    "وصف المشروع:",
    message,
  ].join("\r\n");
  const href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  return { ok: true as const, href, subject, body };
}
export type ContactDraft = Extract<ReturnType<typeof prepareContactDraft>, { ok: true }>;
