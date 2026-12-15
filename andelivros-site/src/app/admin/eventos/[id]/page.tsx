import { notFound } from "next/navigation";
import { adminEventById } from "@/lib/admin";
import { deleteEvent } from "../../actions";
import { PageTitle } from "../../fields";
import { DeleteButton } from "../../ui";
import { EventForm } from "../form";

export default async function EditarEvento({ params }: { params: Promise<{ id: string }> }) {
  const event = await adminEventById((await params).id);
  if (!event) notFound();
  return (
    <div className="max-w-3xl">
      <PageTitle title="Editar evento">
        <form action={deleteEvent}><input type="hidden" name="id" value={event.id} /><DeleteButton /></form>
      </PageTitle>
      <EventForm event={event} />
    </div>
  );
}
