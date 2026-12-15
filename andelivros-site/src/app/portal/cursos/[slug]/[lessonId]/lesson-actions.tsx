"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { Icon } from "@/components/icon";
import { setLessonDone } from "@/app/portal/actions";

function useToggle(lessonId: string, done: boolean) {
  const [pending, start] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(done);
  const toggle = (value = !optimistic, then?: () => void) =>
    start(async () => {
      setOptimistic(value);
      await setLessonDone(lessonId, value);
      then?.();
    });
  return { done: optimistic, pending, toggle };
}

export function DoneToggle({ lessonId, done }: { lessonId: string; done: boolean }) {
  const t = useToggle(lessonId, done);
  return (
    <button
      type="button"
      onClick={() => t.toggle()}
      disabled={t.pending}
      className={`btn ${t.done ? "bg-teal text-white" : "bg-teal-l text-teal-d"}`}
      aria-pressed={t.done}
    >
      <Icon name="check" strokeWidth={2.6} />
      {t.done ? "Aula concluída" : "Marcar como concluída"}
    </button>
  );
}

/** Barra fixa no celular: concluir a aula e ir para a próxima com o polegar. */
export function NextBar({ lessonId, done, nextHref }: { lessonId: string; done: boolean; nextHref: string | null }) {
  const router = useRouter();
  const t = useToggle(lessonId, done);
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2.5 border-t border-line bg-white px-4 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] md:hidden">
      <button
        type="button"
        onClick={() => t.toggle()}
        disabled={t.pending}
        aria-label={t.done ? "Desmarcar aula" : "Marcar aula como concluída"}
        aria-pressed={t.done}
        className={`grid size-[54px] shrink-0 place-items-center rounded-2xl ${t.done ? "bg-teal text-white" : "bg-teal-l text-teal-d"}`}
      >
        <Icon name="check" className="size-[22px]" strokeWidth={2.6} />
      </button>
      {nextHref ? (
        <button
          type="button"
          disabled={t.pending}
          onClick={() => (t.done ? router.push(nextHref) : t.toggle(true, () => router.push(nextHref)))}
          className="btn btn-orange h-[54px] flex-1 !rounded-2xl"
        >
          {t.done ? "Próxima aula" : "Concluir e avançar"} <Icon name="arrow" />
        </button>
      ) : t.done ? (
        <Link href="/portal/certificados" className="btn btn-dark h-[54px] flex-1 !rounded-2xl">
          <Icon name="award" /> Ver certificados
        </Link>
      ) : (
        <button
          type="button"
          disabled={t.pending}
          onClick={() => t.toggle(true, () => router.push("/portal/certificados"))}
          className="btn btn-orange h-[54px] flex-1 !rounded-2xl"
        >
          Concluir curso <Icon name="award" />
        </button>
      )}
    </div>
  );
}
