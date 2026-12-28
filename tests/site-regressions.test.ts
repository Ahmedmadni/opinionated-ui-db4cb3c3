import { describe, expect, test } from "bun:test";
import { CONTACT_EMAIL, prepareContactDraft } from "../src/lib/contact-draft";
import { renderSitemap } from "../src/lib/sitemap";

describe("Contact draft", () => {
  const valid = { name: "عميل تجريبي", company: "جهة تجريبية", phone: "0500000000", email: "test@example.test", service: "الهدم", message: "استفسار تجريبي عن مشروع & موقع؟" };
  test("invalid information cannot prepare a draft", () => {
    expect(prepareContactDraft({ ...valid, email: "not-email" }).ok).toBe(false);
    expect(prepareContactDraft({ ...valid, service: "" }).ok).toBe(false);
  });
  test("valid information generates an encoded message to the known company email", () => {
    const result = prepareContactDraft(valid);
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error(result.error);
    expect(result.href.startsWith("mailto:" + CONTACT_EMAIL + "?")).toBe(true);
    const url = new URL(result.href);
    expect(url.searchParams.get("body")).toContain(valid.message);
    expect(url.searchParams.get("body")).toContain(valid.email);
    expect(url.searchParams.get("subject")).toBe(result.subject);
  });
  test("form does not claim successful transmission or silently clear input", async () => {
    const source = await Bun.file("src/routes/contact.tsx").text();
    expect(source).not.toContain("toast.success");
    expect(source).not.toContain("setTimeout");
    expect(source).not.toContain(".reset()");
    expect(source).toContain("المسودة جاهزة ولم تُرسل");
    expect(source).toContain("href={draft.href}");
  });
});
describe("SEO", () => {
  test("Sitemap has absolute origin-specific page and detail URLs", () => {
    const result = renderSitemap("https://preview.example.test/sitemap.xml", ["diriyah-gate-148", "project & detail"]);
    expect(result).toContain("<loc>https://preview.example.test/</loc>");
    expect(result).toContain("<loc>https://preview.example.test/contact</loc>");
    expect(result).toContain("<loc>https://preview.example.test/projects/diriyah-gate-148</loc>");
    expect(result).toContain("<loc>https://preview.example.test/projects/project%20%26%20detail</loc>");
    expect(result).not.toContain("<loc>/");
    expect(renderSitemap("https://another.example.test/sitemap.xml", [])).toContain("https://another.example.test/services");
  });
  test("root metadata no longer advertises unrelated UI tool", async () => {
    const source = await Bun.file("src/routes/__root.tsx").text();
    expect(source).not.toContain("A web application that guides distinctive visual design");
    expect((source.match(/name: "description"/g) ?? []).length).toBe(1);
    expect((source.match(/property: "og:description"/g) ?? []).length).toBe(1);
    expect(source).toContain('name: "twitter:description"');
  });
});
