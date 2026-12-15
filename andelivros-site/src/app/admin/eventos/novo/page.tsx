import { PageTitle } from "../../fields";
import { EventForm } from "../form";

export default function NovoEvento() {
  return (
    <div className="max-w-3xl">
      <PageTitle title="Novo evento" />
      <EventForm />
    </div>
  );
}
