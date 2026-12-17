export const site = {
  name: "Andelivros",
  fullName: "Associação do Nordeste de Distribuidoras e Editoras de Livros",
  email: "andelivros@andelivros.org.br",
  emailTransparencia: "transparencia@andelivros.org.br",
  phone: "(81) 98253-2229",
  whatsapp: "5581982532229",
  address: ["Rua Visconde de Goiana, 209", "Boa Vista, Recife – PE", "CEP 50070-405"],
  cnpj: "01.062.929/0001-08",
  inscricaoEstadual: "0606506-64",
  horario: "Segunda a sexta-feira, das 8h às 12h e das 14h às 17h",
  social: {
    instagram: "https://www.instagram.com/andelivros/",
    facebook: "https://www.facebook.com/andelivros/",
    youtube: "https://www.youtube.com/@andelivros",
  },
  campaign: "#onordestelê",
};

export type NavItem = { href: string; label: string; children?: { href: string; label: string }[] };

// Menu principal (com submenus). Cursos fica dentro de "Atuação", sem destaque.
export const nav: NavItem[] = [
  { href: "/", label: "Início" },
  {
    href: "/institucional",
    label: "Institucional",
    children: [
      { href: "/institucional#quem-somos", label: "Quem somos" },
      { href: "/institucional#historia", label: "História" },
      { href: "/institucional#missao", label: "Missão" },
      { href: "/institucional#estrutura", label: "Estrutura organizacional" },
      { href: "/institucional#competencias", label: "Competências" },
      { href: "/institucional#dirigentes", label: "Dirigentes" },
      { href: "/institucional#comissoes", label: "Comissões" },
      { href: "/transparencia/estatuto-e-atas", label: "Estatuto e atas" },
    ],
  },
  {
    href: "/eventos",
    label: "Atuação",
    children: [
      { href: "/eventos", label: "Eventos e feiras" },
      { href: "/cursos", label: "Cursos de formação" },
    ],
  },
  {
    href: "/noticias",
    label: "Comunicação",
    children: [
      { href: "/noticias", label: "Notícias" },
      { href: "/videos", label: "Vídeos" },
    ],
  },
  {
    href: "/transparencia",
    label: "Transparência",
    children: [
      { href: "/transparencia/dados-da-entidade", label: "Dados da entidade" },
      { href: "/transparencia/estrutura-e-dirigentes", label: "Estrutura e dirigentes" },
      { href: "/transparencia/estatuto-e-atas", label: "Estatuto e atas" },
      { href: "/transparencia/parcerias-com-o-poder-publico", label: "Parcerias com o poder público" },
      { href: "/transparencia/despesas-com-recursos-publicos", label: "Despesas com recursos públicos" },
      { href: "/transparencia/prestacao-de-contas-e-demonstrativos", label: "Prestação de contas" },
      { href: "/transparencia/regulamento-de-compras", label: "Regulamento de compras" },
      { href: "/transparencia/legislacao-aplicavel", label: "Legislação aplicável" },
      { href: "/transparencia", label: "Todas as seções" },
    ],
  },
  { href: "/acesso-a-informacao", label: "Acesso à Informação (e-SIC)" },
  { href: "/perguntas-frequentes", label: "Perguntas Frequentes" },
  { href: "/contato", label: "Contato" },
];

export const whatsappLink = (text = "Olá! Vim pelo site da Andelivros.") =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
