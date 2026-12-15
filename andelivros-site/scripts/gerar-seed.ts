// Gera supabase/seed.sql a partir dos dados de demonstração (src/lib/demo.ts).
// Uso: npx tsx scripts/gerar-seed.ts
import { writeFileSync } from "node:fs";
import { demoNews, demoEvents, demoVideos, demoCourses } from "../src/lib/demo";

const q = (v: unknown): string =>
  v === null || v === undefined ? "null"
  : typeof v === "number" || typeof v === "boolean" ? String(v)
  : `'${String(v).replace(/'/g, "''")}'`;


const out: string[] = [
  "-- Conteúdo inicial (as mesmas notícias, eventos e cursos da demonstração).",
  "-- Gerado por scripts/gerar-seed.ts. Pode rodar mais de uma vez: ignora o que já existe.",
  "",
];

for (const n of demoNews)
  out.push(`insert into public.news (slug, title, excerpt, body, category, cover_url, published, published_at) values (${[n.slug, n.title, n.excerpt, n.body, n.category, n.cover_url, true, n.published_at].map(q).join(", ")}) on conflict (slug) do nothing;`);
out.push("");
for (const e of demoEvents)
  out.push(`insert into public.events (slug, title, kind, description, location, starts_at, ends_at, cover_url, published) values (${[e.slug, e.title, e.kind, e.description, e.location, e.starts_at, e.ends_at, e.cover_url, true].map(q).join(", ")}) on conflict (slug) do nothing;`);
out.push("");
out.push("do $$ begin if not exists (select 1 from public.videos) then");
for (const v of demoVideos)
  out.push(`  insert into public.videos (title, label, youtube_id, published, published_at) values (${[v.title, v.label, v.youtube_id, true, v.published_at].map(q).join(", ")});`);
out.push("end if; end $$;", "");

for (const c of demoCourses) {
  out.push(`do $$ declare c uuid; m uuid; l uuid; begin`);
  out.push(`  if exists (select 1 from public.courses where slug = ${q(c.slug)}) then return; end if;`);
  out.push(`  insert into public.courses (slug, title, category, summary, description, cover_url, instructor_name, instructor_bio, published, position) values (${[c.slug, c.title, c.category, c.summary, c.description, c.cover_url, c.instructor_name, c.instructor_bio, true, c.position].map(q).join(", ")}) returning id into c;`);
  for (const mod of c.modules) {
    out.push(`  insert into public.modules (course_id, title, position) values (c, ${q(mod.title)}, ${mod.position}) returning id into m;`);
    for (const l of mod.lessons) {
      out.push(`  insert into public.lessons (module_id, title, description, youtube_id, duration_min, position) values (m, ${[l.title, l.description, l.youtube_id, l.duration_min, l.position].map(q).join(", ")}) returning id into l;`);
      for (const mat of l.lesson_materials ?? [])
        out.push(`  insert into public.lesson_materials (lesson_id, title, url, size_label) values (l, ${[mat.title, mat.url, mat.size_label].map(q).join(", ")});`);
    }
  }
  out.push("end $$;", "");
}
writeFileSync("supabase/seed.sql", out.join("\n"));
console.log("seed.sql ok");
