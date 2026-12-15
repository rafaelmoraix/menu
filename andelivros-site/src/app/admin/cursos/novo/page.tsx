import { PageTitle } from "../../fields";
import { CourseForm } from "../course-form";

export default function NovoCurso() {
  return (
    <div className="max-w-3xl">
      <PageTitle title="Novo curso" />
      <CourseForm />
    </div>
  );
}
