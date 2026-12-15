// Conteúdo de exemplo usado enquanto o Supabase não está configurado
// (ou para apresentar o projeto). Nada aqui vai para o banco automaticamente:
// o mesmo conteúdo existe em supabase/seed.sql.
import type { CourseWithModules, EventItem, News, Profile, Video } from "./types";

// Notícias reais publicadas no site antigo (andelivros.org.br).
export const demoNews: News[] = [
  {
    "id": "n1",
    "slug": "carnaval-reverencia-literatura-brasileira",
    "title": "O que acontece quando o maior espetáculo do mundo reverencia a literatura brasileira?",
    "excerpt": "Carnaval do Rio 2027 terá como tema a riqueza literária do nosso país",
    "body": "Carnaval do Rio 2027 terá como tema a riqueza literária do nosso país\n\nAs escolas de samba do Rio de Janeiro já escolheram os enredos para o Carnaval 2027, e a literatura estará presente em diferentes desfiles da Sapucaí. Obras, personagens e ideias de livros serão levados para a avenida em forma de sambas, fantasias e alegorias.\n\nA Unidos da Tijuca vai contar a história de A cabeça do santo, da escritora cearense Socorro Acioli. Já a Unidos de Vila Isabel terá como inspiração Torto arado, romance de Itamar Vieira Jr. A Beija-Flor de Nilópolis vai homenagear a escritora e pajé marajoara Zeneida Lima, enquanto a União de Maricá, estreante no Grupo Especial, apresentará a trajetória e as ideias de Darcy Ribeiro.\n\nUnidos da Tijuca leva A cabeça do santo para a Sapucaí\n\nDepois de homenagear Carolina Maria de Jesus no Carnaval 2026, a Unidos da Tijuca volta a buscar inspiração na literatura. O enredo de 2027 será baseado em A cabeça do santo, romance de Socorro Acioli publicado em 2014.\n\nA história acompanha Samuel, que chega à cidade de Candeia, no Ceará, para cumprir uma promessa feita pela mãe. Sem lugar para ficar, ele se abriga dentro da cabeça abandonada de uma grande estátua de Santo Antônio. No local, descobre que consegue ouvir as orações de mulheres que pedem ajuda ao santo para encontrar um amor.\n\nA ideia do livro surgiu de uma situação real: uma enorme estátua de Santo Antônio, em Caridade, no sertão cearense, que permanece sem a cabeça ligada ao restante do monumento.\n\nVila Isabel transforma Torto arado em desfile\n\nA Unidos de Vila Isabel vai levar para a avenida o universo de Torto arado, livro de Itamar Vieira Jr. lançado em 2019.\n\nO romance conta a história das irmãs Bibiana e Belonísia, filhas de trabalhadores de uma fazenda no sertão da Bahia. A obra aborda temas como desigualdade, trabalho, terra, ancestralidade e a cultura do Jarê, religião de matriz africana tradicional da região.\n\nO desfile terá como um dos principais temas a luta quilombola e a presença do Jarê, que será apresentado como elemento central do enredo.\n\nSucesso de vendas, Torto arado já ultrapassou 1 milhão de exemplares vendidos e recebeu importantes prêmios literários, como LeYa, Jabuti e Oceanos.\n\nBeija-Flor retoma história de Zeneida Lima\n\nA Beija-Flor de Nilópolis vai apresentar o enredo Zeneida: O sopro do pó de louro, dedicado à escritora, poeta, pajé e ambientalista marajoara Zeneida Lima, de 92 anos.\n\nA homenagem marca o reencontro da escola com a autora quase 30 anos depois. Em 1998, a Beija-Flor foi campeã do Carnaval com um desfile inspirado no livro O mundo místico dos Caruanas da Ilha do Marajó, de Zeneida.\n\nDesta vez, além dos saberes e tradições do Marajó, o desfile também vai contar a trajetória da escritora e seu trabalho na preservação da cultura e do meio ambiente da região.\n\nUnião de Maricá homenageia Darcy Ribeiro\n\nEstreante no Grupo Especial, a União de Maricá abrirá os desfiles de 2027 com Utopia Brasil: Darcy Ribeiro, homenagem ao antropólogo, educador, escritor e indigenista Darcy Ribeiro (1922-1997).\n\nDarcy foi um dos responsáveis pela criação do Sambódromo do Rio, inaugurado em 1984 e que leva oficialmente seu nome. Agora, sua trajetória será transformada em enredo no mesmo espaço que ajudou a criar.\n\nA relação com Maricá também faz parte da história. Foi no município que Darcy concluiu O povo brasileiro: a formação e o sentido do Brasil, obra publicada em 1995 e dedicada à formação histórica e cultural do país.\n\nO desfile vai apresentar diferentes momentos da vida e do pensamento de Darcy Ribeiro, destacando sua defesa de um Brasil mais justo, democrático e consciente de sua identidade.\n\nA União de Maricá será a primeira escola a desfilar no domingo, 7 de fevereiro, levando para a Sapucaí a história de um dos nomes mais importantes da cultura e do pensamento brasileiro.\n\nEnquanto o desfile não chega, a gente aproveita para descobrir ou revisitar essas obras.",
    "category": "Cultura",
    "cover_url": "/img/noticia-carnaval.webp",
    "published": true,
    "published_at": "2026-08-20T12:00:00Z"
  },
  {
    "id": "n2",
    "slug": "livro-vitrine-e-intimidade-japao",
    "title": "O livro como vitrine e o livro como intimidade: o que o Japão nos ensina sobre o ato de ler",
    "excerpt": "No ecossistema cultural contemporâneo, o livro há muito tempo deixou de ser apenas um suporte para histórias: tornou-se um símbolo de identidade estética e social. Nas redes sociais e nas passarelas, o movimento conhecido…",
    "body": "No ecossistema cultural contemporâneo, o livro há muito tempo deixou de ser apenas um suporte para histórias: tornou-se um símbolo de identidade estética e social. Nas redes sociais e nas passarelas, o movimento conhecido como bookcore transformou a literatura em um acessório de moda. De capas icônicas estampando bolsas de grifes internacionais a prateleiras impecavelmente organizadas para servir de fundo em vídeos, a leitura ganhou um apelo performático, em que ver e ser visto lendo muitas vezes se sobrepõe ao próprio conteúdo da página.\n\nNo entanto, do outro lado do globo, existe uma tradição centenária que caminha na direção oposta: o Bukku Kabā (ブックカバー), o hábito japonês de esconder a capa dos livros.\n\nQuem compra um livro ou mangá no Japão costuma ser questionado no caixa sobre o desejo de receber o Bukku Kabā. Sem custo adicional, o atendente dobra com precisão cirúrgica uma folha de papel, seja papel craft liso ou impresso com a identidade visual da livraria, ajustando ela perfeitamente às dimensões da obra.\n\nEssa prática não é recente. Ela remonta à Era Taishō (1912–1926), momento em que as livrarias japonesas começaram a embrulhar os exemplares para destacar sua marca. Com o tempo, contudo, o propósito funcional e social da capa de papel superou o simples marketing comercial.\n\nA principal razão para a longevidade do Bukku Kabā é a preservação da privacidade. No Japão, o transporte público é um dos espaços mais comuns para a leitura diária. Com a capa coberta, o leitor fica livre para ler o que desejar: de ensaios filosóficos densos a romances populares ou mangás, sem receio de olhares curiosos ou julgamentos alheios.\n\nO Bukku Kabā nos convida a refletir sobre a essência da leitura em um mundo cada vez mais voltado para a exposição digital. Proteger a capa de um livro é, em última análise, proteger o espaço de silêncio e reflexão que a literatura proporciona. Em uma época em que quase tudo é exposto, resgatar a intimidade da leitura pode ser um dos atos mais revolucionários do leitor moderno.",
    "category": "Cultura",
    "cover_url": "/img/noticia-japao.webp",
    "published": true,
    "published_at": "2026-08-19T12:00:00Z"
  },
  {
    "id": "n3",
    "slug": "habito-da-leitura-e-as-ias",
    "title": "Criar o hábito da leitura e adquirir novos exemplares pode ajudar a salvar os livros da destruição em massa pelas IA’s",
    "excerpt": "Uma declaração que parece saída de uma distopia ganhou destaque em meio às discussões sobre inteligência artificial. Documentos relacionados ao chamado Projeto Panamá indicariam que a Anthropic, empresa responsável pelo…",
    "body": "Uma declaração que parece saída de uma distopia ganhou destaque em meio às discussões sobre inteligência artificial. Documentos relacionados ao chamado Projeto Panamá indicariam que a Anthropic, empresa responsável pelo Claude, teria trabalhado na digitalização de livros em larga escala para treinar seus sistemas de IA.\n\nFoto: Filipe Caio/Cortesia\n\nSegundo as informações divulgadas, a empresa comprou milhões de livros, incluindo exemplares raros e antigos. O volume das aquisições chamou a atenção de livreiros, e os exemplares teriam sido escaneados antes de serem destruídos. A Anthropic também já enfrentou um processo judicial nos Estados Unidos relacionado ao uso de milhões de livros obtidos de sites piratas para o treinamento do Claude.\n\nO caso levanta um debate sobre quem controla e utiliza o conhecimento na era da inteligência artificial. A comparação com Fahrenheit 451, de Ray Bradbury, surge justamente pela ideia de uma sociedade que permite a destruição dos livros até perceber, tarde demais, o que está acontecendo.\n\nA sua curiosidade pode salvar os livros de um futuro cruel.",
    "category": "Leitura",
    "cover_url": "/img/noticia-ia.webp",
    "published": true,
    "published_at": "2026-08-14T12:00:00Z"
  },
  {
    "id": "n4",
    "slug": "seu-francisco-estuda-aos-80-anos",
    "title": "Conheça a história de Seu Francisco, que atravessa o Recife quase todos os dias para estudar aos 80 anos",
    "excerpt": "Em um mundo acelerado, onde muitas vezes a rotina da aposentadoria é associada ao descanso passivo, histórias como a de Seu Francisco, um idoso de 80 anos morador do Recife, emergem como um lembrete poderoso sobre o…",
    "body": "Em um mundo acelerado, onde muitas vezes a rotina da aposentadoria é associada ao descanso passivo, histórias como a de Seu Francisco, um idoso de 80 anos morador do Recife, emergem como um lembrete poderoso sobre o verdadeiro sentido da vida humana: a busca contínua pelo saber.\n\nSemanalmente, Seu Francisco atravessa a capital pernambucana rumo à Biblioteca Pública do Estado, localizada perto do Parque Treze de Maio. Com cadernos, livros sobre a mesa e um olhar atento, ele dedica horas do seu dia à leitura e ao estudo. Quando questionado sobre o motivo de tamanha dedicação, sua resposta é simples e profunda: ele vai em busca de “aprender mais”.\n\nFoto: Divulgação/Biblioteca Pública do Estado de Pernambuco\n\n“A vontade de adquirir conhecimento e transmitir para as pessoas é o que me motiva a estar aqui”, diz Seu Francisco.\n\nO Conceito de Lifelong Learning na PráticaA atitude de Seu Francisco sintetiza perfeitamente o conceito contemporâneo de lifelong learning (aprendizado ao longo de toda a vida). A educação não deve ser encarada como uma etapa com prazo de validade, restrita à infância, juventude ou vida acadêmica, mas sim como um processo permanente de desenvolvimento pessoal. Atravesar a cidade aos 80 anos para estudar demonstra que a curiosidade intelectual não envelhece. A mente humana mantém sua capacidade de plasticidade e aprendizado em qualquer fase da vida, desde que estimulada com propósito e paixão.\n\nO Valor dos Espaços Públicos de LeituraA história também lança luz sobre a relevância das bibliotecas públicas como territórios vivos de inclusão e cidadania. Mais do que depósitos de livros, esses locais são refúgios de acolhimento, convivência e transformação social, garantindo acesso democrático à informação para pessoas de todas as idades e origens.\n\nEssa trajetória diária de Seu Francisco pelas ruas do Recife nos ensina que a idade é apenas um número diante da vontade de crescer. Sua “sede de conhecimento” é uma lição sobre disposição, humildade e amor pela vida, mostrando que enquanto houver curiosidade, haverá caminho a ser percorrido.\n\nTexto feito em inspiração ao caso mostrado pela TV Globo Pernambuco, no programa Bom Dia PE.\n\nAssessoria de Imprensa da Associação do Nordeste de Editoras e Distribuidoras de Livros – Andelivrosimprensa@andelivros.org.br",
    "category": "Notícias",
    "cover_url": "/img/noticia-francisco.webp",
    "published": true,
    "published_at": "2026-08-07T12:00:00Z"
  },
  {
    "id": "n5",
    "slug": "figurinhas-e-livrarias",
    "title": "O fenômeno das figurinhas pode inspirar uma nova era para as livrarias?",
    "excerpt": "Em um mundo cada vez mais conectado às telas, poucos fenômenos recentes conseguiram reunir tantas pessoas em torno de uma experiência presencial quanto os álbuns de figurinhas da Copa do Mundo. Crianças, adolescentes, pais,…",
    "body": "Em um mundo cada vez mais conectado às telas, poucos fenômenos recentes conseguiram reunir tantas pessoas em torno de uma experiência presencial quanto os álbuns de figurinhas da Copa do Mundo. Crianças, adolescentes, pais, avós e amigos voltaram a ocupar praças, shoppings, escolas e livrarias para abrir pacotes, trocar figurinhas e compartilhar histórias. Mais do que completar uma coleção, milhares de brasileiros redescobriram o prazer do encontro.\n\nEspecialistas apontam que esse movimento favorece habilidades importantes para o desenvolvimento humano, como negociação, paciência, convivência, escuta e resolução de conflitos. Em um período marcado pelo aumento do isolamento social e pelo uso intenso de dispositivos eletrônicos, as rodas de troca se transformaram em espaços espontâneos de interação entre diferentes gerações.\n\nDiante desse cenário, surge uma pergunta inevitável: seria possível que as livrarias experimentassem um movimento semelhante?\n\nA resposta talvez não esteja em reproduzir exatamente o sucesso das figurinhas, mas em compreender aquilo que tornou esse fenômeno tão poderoso. Afinal, o álbum é apenas um ponto de partida. O verdadeiro atrativo está na experiência compartilhada. As pessoas saem de casa porque desejam encontrar outras pessoas.\n\nA literatura sempre foi capaz de provocar esse mesmo efeito.\n\nDesde os antigos cafés literários europeus até as rodas de leitura em bibliotecas comunitárias brasileiras, os livros funcionam como pontes entre pessoas. O escritor argentino Jorge Luis Borges dizia que “sempre imaginei que o paraíso fosse uma espécie de biblioteca”. A frase traduz uma ideia que permanece atual: os livros não são apenas objetos de consumo, mas espaços de encontro entre diferentes visões de mundo.\n\nHoje, no entanto, muitas livrarias enfrentam o desafio de competir com a rapidez das plataformas digitais. A venda de livros continua sendo importante, mas talvez seja necessário fortalecer outro papel igualmente valioso: o de transformar esses espaços em ambientes de convivência.\n\nClubes de leitura, encontros com autores, oficinas para crianças, contação de histórias, saraus, lançamentos independentes e atividades para famílias têm potencial para criar vínculos que vão além da compra de um exemplar. Assim como acontece com as figurinhas, o que faz alguém retornar não é apenas o produto, mas a memória afetiva construída naquele ambiente.\n\nO educador Paulo Freire lembrava que “a leitura do mundo precede a leitura da palavra”. Ler é, antes de tudo, estabelecer relações com o outro e com a realidade. Quando uma criança participa de uma roda de histórias ou quando um jovem descobre um autor que dialoga com suas experiências, cria-se um vínculo que dificilmente pode ser substituído por um algoritmo.\n\nEssa perspectiva ganha ainda mais relevância em uma região como o Nordeste, cuja tradição oral, literária e cultural sempre valorizou a partilha do conhecimento. Da poesia popular ao cordel, das feiras livres às bibliotecas comunitárias, a leitura faz parte da identidade de milhares de pessoas que encontraram na palavra uma forma de preservar memórias, fortalecer comunidades e ampliar oportunidades.\n\nÉ justamente nesse contexto que o trabalho desenvolvido pela Associação do Nordeste de Editoras e Distribuidoras de Livros (Andelivros) assume um papel social relevante. Muito além de representar o setor editorial, a entidade atua para aproximar livros e leitores, incentivando ações de formação de público, valorização das editoras nordestinas e fortalecimento do acesso à leitura em Pernambuco e nos demais estados da região.\n\nAo apoiar iniciativas voltadas à democratização do livro e incentivar o diálogo entre educadores, editoras, distribuidores, escritores e instituições culturais, a associação contribui para que o livro continue ocupando um lugar de destaque na construção da cidadania. Em um país onde o acesso à leitura ainda apresenta desigualdades significativas, fortalecer esse ecossistema significa ampliar oportunidades de educação, cultura e desenvolvimento humano.\n\nTalvez a grande lição deixada pela febre das figurinhas seja justamente essa: as pessoas continuam desejando experiências presenciais. Continuam buscando pertencimento. Continuam querendo compartilhar interesses em comum.\n\nAs livrarias podem ser protagonistas desse movimento. Não apenas como estabelecimentos comerciais, mas como espaços vivos, onde histórias começam antes mesmo da primeira página ser aberta.\n\nAfinal, ninguém troca figurinhas apenas para completar um álbum. Troca porque deseja conversar, negociar, rir, aprender e fazer parte de algo maior.\n\nCom os livros acontece exatamente o mesmo.\n\nCada obra emprestada, indicada ou discutida em grupo amplia horizontes, cria conexões e desperta novas perspectivas. Talvez o próximo grande movimento capaz de reunir famílias, crianças, jovens e adultos não dependa de uma novidade tecnológica ou de uma tendência passageira. Talvez ele já esteja esperando silenciosamente nas estantes de uma livraria, pronto para transformar leitores em comunidades.\n\nPorque, no fim das contas, colecionar figurinhas é guardar memórias. Ler livros é colecionar vidas.\n\nAssessoria de Imprensa da Associação do Nordeste de Editoras e Distribuidoras de Livros – Andelivrosimprensa@andelivros.org.br",
    "category": "Mercado",
    "cover_url": "/img/noticia-figurinhas.webp",
    "published": true,
    "published_at": "2026-07-12T12:00:00Z"
  }
];

export const demoEvents: EventItem[] = [
  {
    id: "e1",
    slug: "fenelivro-2026",
    title: "Fenelivro",
    kind: "Feira",
    description: "A Feira Nordestina do Livro reúne editoras, distribuidoras, autores e leitores de toda a região.",
    location: "Recife — PE",
    starts_at: "2026-11-20T13:00:00Z",
    ends_at: "2026-11-29T22:00:00Z",
    cover_url: "/img/estande.webp",
    published: true,
  },
  {
    id: "e2",
    slug: "fliagreste-2026",
    title: "Fliagreste",
    kind: "Festival",
    description: "Literatura, música e cultura popular no coração do Agreste pernambucano.",
    location: "Agreste — PE",
    starts_at: "2026-12-05T13:00:00Z",
    ends_at: "2026-12-07T22:00:00Z",
    cover_url: "/img/danca.webp",
    published: true,
  },
  {
    id: "e3",
    slug: "clipe-2027",
    title: "Clipe",
    kind: "Encontro",
    description: "Encontro de leitores, professores e profissionais do livro.",
    location: "Pernambuco",
    starts_at: "2027-01-20T13:00:00Z",
    ends_at: null,
    cover_url: "/img/clipe.webp",
    published: true,
  },
];

export const demoVideos: Video[] = [
  { id: "v1", title: "Os melhores momentos da maior feira de livros do Nordeste", label: "Fenelivro", youtube_id: "", published: true, published_at: "2026-01-10T12:00:00Z" },
  { id: "v2", title: "Literatura no coração do Agreste", label: "Fliagreste", youtube_id: "", published: true, published_at: "2025-12-10T12:00:00Z" },
  { id: "v3", title: "Autores nordestinos e o mercado do livro", label: "Entrevista", youtube_id: "", published: true, published_at: "2025-11-10T12:00:00Z" },
];

function lessons(moduleId: string, items: [string, number][]) {
  return items.map(([title, duration_min], i) => ({
    id: `${moduleId}-l${i + 1}`,
    module_id: moduleId,
    title,
    description:
      "Nesta aula você vai ver, na prática, como aplicar o conteúdo com a sua turma ou no seu dia a dia de leitor.",
    youtube_id: null,
    duration_min,
    position: i + 1,
    lesson_materials: i === 0 ? [{ id: `${moduleId}-m1`, title: "Roteiro da aula (PDF)", url: "#", size_label: "1,2 MB" }] : [],
  }));
}

export const demoCourses: CourseWithModules[] = [
  {
    id: "c1",
    slug: "mediacao-de-leitura-na-escola",
    title: "Mediação de leitura na escola",
    category: "Leitura",
    summary: "Como formar leitores em sala de aula: rodas de leitura, leitura em voz alta e projetos.",
    description:
      "Um curso prático para professores e mediadores que querem transformar a relação dos alunos com os livros.",
    cover_url: "/img/estudantes.webp",
    instructor_name: "Prof. Ricardo Lima",
    instructor_bio: "Mediador de leitura há 15 anos em escolas públicas.",
    published: true,
    position: 1,
    modules: [
      { id: "c1m1", course_id: "c1", title: "O que é mediação de leitura", position: 1, lessons: lessons("c1m1", [["Boas-vindas ao curso", 6], ["O papel do mediador", 14], ["Leitor, livro e contexto", 12], ["Mitos sobre a leitura", 10]]) },
      { id: "c1m2", course_id: "c1", title: "Práticas em sala de aula", position: 2, lessons: lessons("c1m2", [["Escolhendo o livro certo", 14], ["Leitura em voz alta", 18], ["O cantinho da leitura", 11], ["Rodas de leitura: como conduzir", 20], ["Leitura e oralidade", 16]]) },
      { id: "c1m3", course_id: "c1", title: "Projetos de leitura", position: 3, lessons: lessons("c1m3", [["Planejando um projeto", 22], ["Envolvendo as famílias", 15], ["Avaliando os resultados", 13]]) },
    ],
  },
  {
    id: "c2",
    slug: "leitores-na-primeira-infancia",
    title: "Formação de leitores na primeira infância",
    category: "Infância",
    summary: "Livros, histórias e brincadeiras para despertar o gosto pela leitura desde cedo.",
    description: "Para educadores, pais e mães que querem ler mais e melhor com as crianças pequenas.",
    cover_url: "/img/leitora.webp",
    instructor_name: "Profa. Ana Beatriz",
    instructor_bio: "Pedagoga e contadora de histórias.",
    published: true,
    position: 2,
    modules: [
      { id: "c2m1", course_id: "c2", title: "Por que ler para bebês", position: 1, lessons: lessons("c2m1", [["A leitura antes das letras", 12], ["Livros para cada idade", 15], ["Ler em família", 10]]) },
      { id: "c2m2", course_id: "c2", title: "Na prática", position: 2, lessons: lessons("c2m2", [["Contação de histórias", 18], ["Brincar com os livros", 14], ["Montando um acervo", 12]]) },
    ],
  },
  {
    id: "c3",
    slug: "literatura-de-cordel",
    title: "Literatura de cordel: história e prática",
    category: "Cultura",
    summary: "Da feira para a sala de aula: a história, a métrica e a xilogravura do cordel.",
    description: "Conheça a tradição do cordel nordestino e aprenda a usar o gênero com seus alunos.",
    cover_url: "/img/maracatu.webp",
    instructor_name: "Profa. Dalva Moura",
    instructor_bio: "Pesquisadora de cultura popular nordestina.",
    published: true,
    position: 3,
    modules: [
      { id: "c3m1", course_id: "c3", title: "Origens do cordel", position: 1, lessons: lessons("c3m1", [["Do romanceiro à feira", 16], ["Grandes cordelistas", 18], ["A xilogravura", 14]]) },
      { id: "c3m2", course_id: "c3", title: "Escrevendo cordel", position: 2, lessons: lessons("c3m2", [["Métrica e rima", 20], ["Sextilhas e setilhas", 18], ["Do papel à feira", 12]]) },
    ],
  },
  {
    id: "c4",
    slug: "gestao-de-livrarias-e-editoras",
    title: "Gestão de livrarias e pequenas editoras",
    category: "Mercado",
    summary: "Estoque, vendas, eventos e redes sociais para quem vive do livro.",
    description: "Ferramentas práticas para livreiros, editores e distribuidores da região.",
    cover_url: "/img/estante.webp",
    instructor_name: "Equipe Andelivros",
    instructor_bio: "Profissionais associados à Andelivros.",
    published: true,
    position: 4,
    modules: [
      { id: "c4m1", course_id: "c4", title: "O negócio do livro", position: 1, lessons: lessons("c4m1", [["A cadeia do livro", 15], ["Estoque e consignação", 18], ["Precificação", 16]]) },
      { id: "c4m2", course_id: "c4", title: "Vendas e comunidade", position: 2, lessons: lessons("c4m2", [["Eventos na livraria", 14], ["Redes sociais", 17], ["Feiras e parcerias", 13]]) },
    ],
  },
];

export const demoProfile: Profile = {
  id: "demo-user",
  full_name: "Maria Souza",
  city: "Caruaru",
  role: "admin",
  email: "maria.souza@exemplo.com",
};

// Progresso inicial da aluna de demonstração.
export const demoInitialProgress = [
  "c1m1-l1", "c1m1-l2", "c1m1-l3", "c1m1-l4",
  "c1m2-l1", "c1m2-l2", "c1m2-l3",
  "c2m1-l1", "c2m1-l2",
  "c3m1-l1",
];
