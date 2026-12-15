import { Icon } from "@/components/icon";
import { adminVideos } from "@/lib/admin";
import { formatDate } from "@/lib/format";
import { deleteVideo, saveVideo } from "../actions";
import { PageTitle, Text } from "../fields";
import { AdminForm, DeleteButton, SubmitButton } from "../ui";

export default async function AdminVideos() {
  const videos = await adminVideos();
  return (
    <>
      <PageTitle title="Vídeos" />
      <p className="-mt-3 mb-6 max-w-2xl text-muted">Os 3 vídeos mais recentes aparecem na página inicial. Cole o link do YouTube.</p>
      <div className="grid gap-6 lg:grid-cols-[.9fr_1.1fr]">
        <AdminForm action={saveVideo} className="card h-fit space-y-4 p-5 md:p-7" resetOnOk okText="Vídeo adicionado.">
          <Text label="Link do YouTube" name="youtube" required placeholder="https://www.youtube.com/watch?v=..." />
          <Text label="Título" name="title" required />
          <Text label="Etiqueta" name="label" placeholder="Ex.: Fenelivro 2026, Entrevista" />
          <SubmitButton><Icon name="plus" /> Adicionar vídeo</SubmitButton>
        </AdminForm>
        <div className="card divide-y divide-line overflow-hidden">
          {videos.map((v) => (
            <div key={v.id} className="flex items-center gap-4 p-4">
              {v.youtube_id ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`https://i.ytimg.com/vi/${v.youtube_id}/mqdefault.jpg`} alt="" className="h-14 w-24 rounded-lg object-cover" />
              ) : (
                <span className="grid h-14 w-24 place-items-center rounded-lg bg-paper"><Icon name="youtube" className="text-muted" /></span>
              )}
              <div className="flex-1">
                <b className="block text-sm">{v.title}</b>
                <span className="text-xs text-muted">{v.label} · {formatDate(v.published_at)}</span>
              </div>
              <form action={deleteVideo}><input type="hidden" name="id" value={v.id} /><DeleteButton label="" /></form>
            </div>
          ))}
          {videos.length === 0 && <p className="p-5 text-muted">Nenhum vídeo ainda.</p>}
        </div>
      </div>
    </>
  );
}
