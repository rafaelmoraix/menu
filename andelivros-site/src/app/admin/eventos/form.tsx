import type { EventItem } from "@/lib/types";
import { saveEvent } from "../actions";
import { Area, Check, CoverInput, Select, Text, toInputDate } from "../fields";
import { AdminForm, SubmitButton } from "../ui";

export function EventForm({ event }: { event?: EventItem | null }) {
  return (
    <AdminForm action={saveEvent} className="card space-y-4 p-5 md:p-7">
      <input type="hidden" name="id" value={event?.id ?? ""} />
      <Text label="Nome do evento" name="title" defaultValue={event?.title} required placeholder="Ex.: Fenelivro" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Tipo" name="kind" defaultValue={event?.kind ?? "Feira"} options={["Feira", "Festival", "Encontro", "Lançamento", "Curso", "Evento"]} />
        <Text label="Local" name="location" defaultValue={event?.location} placeholder="Ex.: Recife — PE" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Text label="Começa em" name="starts_at" type="date" defaultValue={toInputDate(event?.starts_at)} required />
        <Text label="Termina em" name="ends_at" type="date" defaultValue={toInputDate(event?.ends_at)} hint="Opcional, para eventos de vários dias." />
      </div>
      <Area label="Descrição" name="description" defaultValue={event?.description} rows={5} />
      <CoverInput current={event?.cover_url} />
      <Check label="Publicar no site" name="published" defaultChecked={event?.published ?? true} />
      <SubmitButton>Salvar evento</SubmitButton>
    </AdminForm>
  );
}
