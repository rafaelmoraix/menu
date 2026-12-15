import { PageTitle } from "../../fields";
import { NewsForm } from "../form";

export default function NovaNoticia() {
  return (
    <div className="max-w-3xl">
      <PageTitle title="Nova notícia" />
      <NewsForm />
    </div>
  );
}
