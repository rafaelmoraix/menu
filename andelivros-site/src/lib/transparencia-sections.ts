// Seções da área de Transparência, na ordem em que aparecem.
// kind: "docs" = lista de documentos; "partnerships" = quadro-resumo + páginas por parceria;
// as demais são páginas próprias.
export type SectionKind = "entity" | "structure" | "docs" | "partnerships" | "legislation" | "open-data" | "lai";

export type TransparencySection = {
  slug: string;
  title: string;
  description: string;
  kind: SectionKind;
  /** Para seções de parceria: qual informação o quadro-resumo destaca. */
  focus?: "dados" | "despesas" | "contas";
};

export const transparencySections: TransparencySection[] = [
  { slug: "dados-da-entidade", title: "Dados da entidade", kind: "entity", description: "Razão social, CNPJ, inscrição estadual, endereço, contatos, horário e atendimento presencial." },
  { slug: "estrutura-e-dirigentes", title: "Estrutura e dirigentes", kind: "structure", description: "Estrutura organizacional, organograma, competências dos órgãos e dirigentes." },
  { slug: "estatuto-e-atas", title: "Estatuto e atas", kind: "docs", description: "Estatuto social, atas, termos de posse e certidões de registro." },
  { slug: "natureza-juridica-e-qualificacao", title: "Natureza jurídica e qualificação", kind: "docs", description: "Natureza jurídica da associação e sua qualificação como organização da sociedade civil." },
  { slug: "titulos-e-certificacoes", title: "Títulos e certificações", kind: "docs", description: "Títulos, certificações e qualificações concedidos à associação." },
  { slug: "parcerias-com-o-poder-publico", title: "Parcerias com o poder público", kind: "partnerships", focus: "dados", description: "Termos de fomento, convênios e demais parcerias com a administração pública." },
  { slug: "despesas-com-recursos-publicos", title: "Despesas com recursos públicos", kind: "partnerships", focus: "despesas", description: "Pagamentos realizados com recursos de cada parceria." },
  { slug: "prestacao-de-contas-e-demonstrativos", title: "Prestação de contas e demonstrativos", kind: "partnerships", focus: "contas", description: "Prestações de contas, relatórios de cumprimento do objeto e demonstrativos." },
  { slug: "remuneracao-da-equipe", title: "Remuneração da equipe", kind: "docs", description: "Equipe de trabalho remunerada com recursos das parcerias." },
  { slug: "regulamento-de-compras", title: "Regulamento de compras", kind: "docs", description: "Regulamento de compras e contratação de serviços." },
  { slug: "relatorios-de-atividades", title: "Relatórios de atividades", kind: "docs", description: "Relatórios anuais e de projetos." },
  { slug: "normas-e-politicas-internas", title: "Normas e políticas internas", kind: "docs", description: "Regimento interno, políticas e normas da associação." },
  { slug: "legislacao-aplicavel", title: "Legislação aplicável", kind: "legislation", description: "Leis, decretos e regulamentos que se aplicam à associação." },
  { slug: "dados-abertos", title: "Dados abertos", kind: "open-data", description: "Quadros em formato aberto (CSV, XLSX e JSON), com nota explicativa dos campos." },
  { slug: "acesso-a-informacao", title: "Acesso à informação", kind: "lai", description: "Formulário para pedir informações à associação (e-SIC)." },
];

export const findSection = (slug: string) => transparencySections.find((s) => s.slug === slug);

export const legislation = [
  { norma: "Constituição Federal, art. 5º, XVII a XXI", descricao: "Liberdade de associação.", url: "https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm" },
  { norma: "Código Civil, arts. 44 e 53 a 61", descricao: "Pessoas jurídicas de direito privado e associações.", url: "https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm" },
  { norma: "Lei nº 12.527/2011 (Lei de Acesso à Informação), art. 2º", descricao: "Aplicação às entidades privadas sem fins lucrativos que recebem recursos públicos.", url: "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm" },
  { norma: "Lei estadual nº 14.804/2012, art. 2º", descricao: "Lei de Acesso à Informação do Estado de Pernambuco.", url: "https://legis.alepe.pe.gov.br/texto.aspx?tiponorma=1&numero=14804&complemento=0&ano=2012&tipo=&url=" },
  { norma: "Decreto estadual nº 38.787/2012, arts. 3º, § 1º, 36 e 37", descricao: "Regulamenta a Lei estadual nº 14.804/2012.", url: "https://legis.alepe.pe.gov.br/texto.aspx?tiponorma=6&numero=38787&complemento=0&ano=2012&tipo=&url=" },
  { norma: "Decreto federal nº 7.724/2012", descricao: "Regulamenta a Lei nº 12.527/2011.", url: "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/decreto/d7724.htm" },
  { norma: "Lei nº 13.019/2014 (Marco Regulatório das Organizações da Sociedade Civil)", descricao: "Regime jurídico das parcerias com a administração pública.", url: "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l13019.htm" },
];
