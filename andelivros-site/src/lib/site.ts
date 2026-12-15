export const site = {
  name: "Andelivros",
  fullName: "Associação do Nordeste das Distribuidoras e Editoras de Livros",
  email: "contato@andelivros.org.br",
  phone: "(81) 9 9691.9032",
  whatsapp: "5581996919032",
  address: ["Rua Bispo Cardoso Ayres, 147", "Soledade, Recife — PE", "CEP 50050-130"],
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
      { href: "/institucional#diretoria", label: "Diretoria" },
      { href: "/institucional#comissoes", label: "Comissões" },
      { href: "/institucional#documentos", label: "Estatuto e documentos" },
      { href: "/institucional#associados", label: "Associados" },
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
      { href: "/transparencia#prestacao-de-contas", label: "Prestação de contas" },
      { href: "/transparencia#execucao-financeira", label: "Execução financeira" },
      { href: "/transparencia#contratos", label: "Contratos e convênios" },
      { href: "/transparencia#relatorios", label: "Relatórios de atividades" },
      { href: "/transparencia#acesso-a-informacao", label: "Acesso à informação" },
    ],
  },
  { href: "/contato", label: "Contato" },
];

export const whatsappLink = (text = "Olá! Vim pelo site da Andelivros.") =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
