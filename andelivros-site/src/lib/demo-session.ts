export const DEMO_COOKIE = "andelivros_demo";
export const DEMO_PROGRESS_COOKIE = "andelivros_demo_progresso";

/** Só aceita caminhos internos, para o "volta" do login não virar um redirecionamento aberto. */
export function safeNext(path: string | null | undefined, fallback = "/portal") {
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) return fallback;
  return path;
}
