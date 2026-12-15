import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Logo } from "@/components/logo";
import { courseMinutes, formatHours, getCourses } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { getStudentState, requireViewer } from "@/lib/portal";
import { site } from "@/lib/site";
import { PrintButton } from "./print-button";

export const metadata: Metadata = { title: "Certificado" };

export default async function CertificadoImpressao({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [{ profile }, { enrollments }, courses] = await Promise.all([requireViewer(), getStudentState(), getCourses()]);
  const enrollment = enrollments.find((e) => e.certificate_code === code && e.completed_at);
  const course = enrollment && courses.find((c) => c.id === enrollment.course_id);
  if (!enrollment || !course) notFound();
  const verifyUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/certificado?codigo=${code}`;

  return (
    <div className="min-h-dvh bg-paper p-4 print:bg-white print:p-0">
      <style>{`@page { size: A4 landscape; margin: 0 } @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact } }`}</style>
      <div className="mx-auto mb-4 flex max-w-[1100px] justify-end print:hidden">
        <PrintButton />
      </div>
      <article className="relative mx-auto aspect-[297/210] w-full max-w-[1100px] overflow-hidden bg-white shadow-xl print:max-w-none print:shadow-none">
        <div className="absolute inset-0 flex">
          <div className="w-[3%] bg-orange" /><div className="w-[1.5%] bg-teal" /><div className="w-[1%] bg-blue" />
        </div>
        <div className="absolute inset-y-0 right-0 left-[5.5%] flex flex-col px-[7%] py-[5%]">
          <div className="flex items-start justify-between">
            <Logo />
            <span className="text-[1.1vw] font-extrabold tracking-[.25em] text-teal-d print:text-[11px]">PORTAL DE CURSOS</span>
          </div>
          <div className="my-auto">
            <p className="serif text-[4.4vw] leading-none font-semibold text-ink print:text-[46px]">Certificado</p>
            <p className="mt-[2.5%] text-[1.4vw] text-muted print:text-[15px]">Certificamos que</p>
            <p className="serif mt-[1%] text-[3.2vw] leading-tight font-semibold text-orange-d italic print:text-[34px]">{profile.full_name}</p>
            <p className="mt-[2%] max-w-[85%] text-[1.4vw] leading-relaxed text-[#3b3934] print:text-[15px]">
              concluiu o curso <b>{course.title}</b>, oferecido gratuitamente pela {site.name} — {site.fullName}, com carga
              horária de {formatHours(courseMinutes(course))}, em {formatDate(enrollment.completed_at!)}.
            </p>
          </div>
          <div className="flex items-end justify-between gap-6 text-[1vw] text-muted print:text-[10px]">
            <div>
              <div className="mb-1 w-[18vw] border-t border-ink print:w-[200px]" />
              <b className="text-ink">{course.instructor_name}</b><br />Professor(a) responsável
            </div>
            <div className="text-right">
              Código de validação: <b className="font-mono text-ink">{code}</b><br />
              Valide em {verifyUrl || "/certificado"}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
