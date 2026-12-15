import { Icon, type IconName } from "./icon";

const palette: Record<string, { bg: string; icon: IconName }> = {
  Leitura: { bg: "from-orange to-[#e2711d]", icon: "book" },
  Infância: { bg: "from-teal to-teal-d", icon: "bulb" },
  Cultura: { bg: "from-blue to-[#08406f]", icon: "feather" },
  Mercado: { bg: "from-[#7b4bd6] to-[#5a32a8]", icon: "users" },
  Escrita: { bg: "from-[#e0457b] to-[#b8325f]", icon: "feather" },
  Feira: { bg: "from-orange to-[#e2711d]", icon: "users" },
  Festival: { bg: "from-teal to-teal-d", icon: "feather" },
  Encontro: { bg: "from-blue to-[#08406f]", icon: "users" },
  Notícias: { bg: "from-navy to-blue", icon: "news" },
};

/**
 * Imagem de capa. Sem foto cadastrada, mostra uma ilustração nas cores da
 * Andelivros (azulejo + ícone) para o layout nunca ficar quebrado.
 */
export function Cover({
  src,
  alt = "",
  tone = "Notícias",
  className = "",
  iconSize = "size-12",
}: {
  src?: string | null;
  alt?: string;
  tone?: string;
  className?: string;
  iconSize?: string;
}) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={`size-full object-cover ${className}`} loading="lazy" />;
  }
  const p = palette[tone] ?? palette["Notícias"];
  return (
    <div className={`relative grid size-full place-items-center overflow-hidden bg-gradient-to-br ${p.bg} ${className}`} role={alt ? "img" : undefined} aria-label={alt || undefined}>
      <div className="azulejo absolute inset-0 opacity-[.14]" />
      <div className="relative grid size-[38%] max-h-28 max-w-28 min-h-12 min-w-12 place-items-center rounded-full bg-white/15 text-white">
        <Icon name={p.icon} className={iconSize} strokeWidth={1.5} />
      </div>
    </div>
  );
}
