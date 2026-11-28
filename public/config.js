// ============================================================
// ÚNICO ARQUIVO QUE VOCÊ EDITA. O resto (HTML/CSS/app.js) não precisa mexer.
// ============================================================
window.CONFIG = {
  // Newsletter: grava no seu Supabase (projeto mypan2, tabela mypan.mybusiness_subscribers).
  // A chave abaixo é a PUBLICÁVEL (feita pra ficar no site). NUNCA coloque aqui
  // a chave secreta nem a de administrador do Supabase: o check.sh bloqueia.
  SUPABASE_URL: "https://csozsmftrmaqpygoarsl.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_EegEGqEJlc8SyoBLH7FJxA_SdJ3EpWM",

  INSTAGRAM_URL: "https://instagram.com/mybusiness.news",

  // Responsável pelos dados (aparece na página de privacidade — é PÚBLICO).
  // Email vazio = check.sh bloqueia o deploy.
  CONTACT_NAME: "Luis Arthur Bertho",
  CONTACT_EMAIL: "contato@mypan.com.br",

  // Login do minicurso /cursos/skills (projeto Supabase "mybusiness", NÃO o mypan2).
  // ENABLED: false = curso aberto, com o texto de cursos/aulas.js.
  // Só ligar quando existir: projeto criado + SMTP (Resend) + URL de retorno no Auth +
  // conteúdo no banco (tabela course_content) + domínio do projeto na CSP do vercel.json.
  // A chave aqui é a PUBLICÁVEL do projeto novo (sb_publishable_...). Nunca a secreta.
  COURSE_AUTH: {
    ENABLED: false,
    SUPABASE_URL: "",
    PUBLISHABLE_KEY: "",
    COURSE: "skills",
  },

  // OpenRepo (/openrepo): wiki de repositórios grátis do GitHub que a gente usa ou testou.
  // Regras pra entrar (o check.sh confere as 3 primeiras):
  // - nome, assunto, link (https://github.com/dono/repo), funcao e licenca preenchidos;
  // - licenca ABERTA (MIT, Apache-2.0, BSD, GPL, LGPL, AGPL, MPL-2.0, ISC, Unlicense, CC0).
  //   Repo público SEM licença não é grátis: todos os direitos são do autor. Não entra.
  // - ativo (commit nos últimos 12 meses) e testado por nós. Atualize VERIFICADO_EM ao revisar.
  OPENREPO: {
    VERIFICADO_EM: "28/11/2026",
    // Módulo pago do curso que ensina a instalar e usar esses repos.
    // Sem checkoutUrl + price -> "Me avise" (grava o interesse). Com os dois -> botão de compra.
    MODULO_PAGO: {
      id: "modulo-repos",
      titulo: "Módulo pago: instale e use repos do GitHub",
      price: "",
      checkoutUrl: "",
    },
    REPOS: [
      { nome: "Motion", assunto: "Animação", link: "https://github.com/motiondivision/motion", licenca: "MIT",
        funcao: "Anima elementos de páginas web: entradas, transições, sequências. É o que move as cenas do nosso minicurso." },
      { nome: "Playwright", assunto: "Testes", link: "https://github.com/microsoft/playwright", licenca: "Apache-2.0",
        funcao: "Abre o seu site num navegador de verdade e testa sozinho: cliques, formulários, celular e computador, com print da tela." },
      { nome: "Lighthouse", assunto: "Velocidade", link: "https://github.com/GoogleChrome/lighthouse", licenca: "Apache-2.0",
        funcao: "Dá nota de velocidade, acessibilidade e boas práticas pra qualquer página, com a lista do que corrigir." },
      { nome: "Fontsource", assunto: "Fontes", link: "https://github.com/fontsource/fontsource", licenca: "MIT",
        funcao: "Fontes do Google prontas pra hospedar no seu próprio site, sem mandar o IP do visitante pro Google. As fontes em si são OFL." },
      { nome: "esbuild", assunto: "Código", link: "https://github.com/evanw/esbuild", licenca: "MIT",
        funcao: "Junta e compacta arquivos JavaScript em segundos. Usamos pra deixar a biblioteca de animação com 28 KB." },
      { nome: "Supabase", assunto: "Banco e login", link: "https://github.com/supabase/supabase", licenca: "Apache-2.0",
        funcao: "Banco de dados com login por email e API pronta. Dá pra usar na nuvem deles ou instalar no seu servidor." },
    ],
  },

  // false = esconde a vitrine (enquanto os produtos abaixo são só exemplos).
  SHOW_SHOWCASE: false,

  // Minicurso (home): aulas que são da versão PAGA. Aparecem com cadeado e "Me avise"
  // (interesse "aulas-pagas") enquanto não houver preço/checkout. Títulos e durações vêm
  // de /cursos/aulas.js (mesma fonte do curso).
  PAID_LESSONS: [4, 5],

  CATEGORIES: [
    { id: "skills", label: "Skills de IA" },
    { id: "cursos", label: "Mini-cursos" },
  ],

  // Produtos. Regras:
  // - Sem checkoutUrl  -> mostra "Em breve" + "Me avise" (assina a newsletter
  //                       e grava o id do produto em "interesses").
  // - Com checkoutUrl  -> mostra preço + botão "Comprar" (Stripe Payment Link).
  // - NUNCA coloque aqui link direto do arquivo pago (Drive, .zip):
  //   o arquivo é entregue depois do pagamento, nunca pelo site.
  // - cover: imagem opcional (ex.: "img/x.webp"). Sem ela, a capa usa as cores da marca.
  //
  // ATENÇÃO: os 3 itens abaixo são EXEMPLOS. Troque pelos reais.
  PRODUCTS: [
    {
      id: "resumir-reunioes",
      category: "skills",
      title: "Resumo de reunião em 1 minuto",
      desc: "Cola a transcrição ou o áudio transcrito e recebe decisões, responsáveis e próximos passos, prontos pra mandar no WhatsApp.",
      fit: "donos e gestores que saem de reunião sem saber quem ficou com o quê",
      prompt: "Resume essa reunião em decisões, responsáveis e prazos: <cole a transcrição>",
      format: "",
      price: "",
      checkoutUrl: "",
      cover: "",
    },
    {
      id: "roteiros-posts",
      category: "skills",
      title: "Roteiro e post a partir de um tema",
      desc: "Do tema solto ao roteiro de Reels e à legenda, no tom da sua marca. Acaba a tela em branco.",
      fit: "quem posta pro próprio negócio e trava na hora de escrever",
      prompt: "Faz um roteiro de Reels de 30s e a legenda sobre <tema>, no tom da minha marca",
      format: "",
      price: "",
      checkoutUrl: "",
      cover: "",
    },
    {
      id: "ia-negocio-30min",
      category: "cursos",
      title: "IA pro seu negócio em 30 minutos",
      desc: "O básico que funciona: o que pedir, como pedir e onde a IA economiza horas na sua semana.",
      fit: "quem nunca usou IA no trabalho e quer começar certo",
      prompt: "",
      format: "4 aulas curtas · 30 min no total · assiste no celular",
      price: "",
      checkoutUrl: "",
      cover: "",
    },
  ],
};
