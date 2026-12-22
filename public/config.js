// ============================================================
// ÚNICO ARQUIVO QUE VOCÊ EDITA. O resto (HTML/CSS/app.js) não precisa mexer.
// ============================================================
window.CONFIG = {
  NOTICIAS: {
    origem: "https://mybusiness.ia.br",
    destinos: {
      integracaoSicredi: {
        nome: "My Business",
        texto: "Falar com a My Business no WhatsApp",
        url: "https://wa.me/5582991797776?text=" + encodeURIComponent("Olá, My Business! Li o guia sobre a API do Sicredi e quero conversar sobre a integração com o sistema da minha empresa.")
      },
      editorial: { nome: "Redação", texto: "Ver outras notícias", url: "https://mybusiness.ia.br/noticias" },
      mypan: { nome: "MyPan", texto: "Pedir acesso antecipado ao MyPan", url: "https://www.mypan.com.br/acesso-antecipado" },
      clube: { nome: "MyPan Clube", texto: "Ver o cartão do MyPan Clube", url: "https://clube.mypan.com.br/#dia" },
      curso: { nome: "My Business", texto: "Começar o minicurso grátis", url: "https://mybusiness.ia.br/cursos/skills" },
      openrepo: { nome: "My Business", texto: "Explorar o OpenRepo", url: "https://mybusiness.ia.br/openrepo" }
    }
  },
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
  // - ativo (commit nos últimos 12 meses). Atualize VERIFICADO_EM ao revisar.
  // - usamos: true só pro que a gente usou de verdade; o resto aparece como "Curadoria".
  OPENREPO: {
    VERIFICADO_EM: "03/12/2026",
    // Módulo pago do curso que ensina a instalar e usar esses repos.
    // Sem checkoutUrl + price -> "Me avise" (grava o interesse). Com os dois -> botão de compra.
    MODULO_PAGO: {
      id: "modulo-repos",
      titulo: "Módulo pago: instale e use repos do GitHub",
      price: "",
      checkoutUrl: "",
    },
    REPOS: [
      // usamos: true = usado neste site (selo "Usamos"). Sem ele = curadoria: licença e atividade
      // conferidas no GitHub, mas ainda não testado por nós (selo "Curadoria").

      // IA no computador
      { nome: "Ollama", assunto: "IA no computador", link: "https://github.com/ollama/ollama", licenca: "MIT",
        funcao: "Roda modelos de IA abertos (Llama, Gemma, Qwen, DeepSeek e outros) no seu computador, sem mandar seus dados pra fora." },
      { nome: "llama.cpp", assunto: "IA no computador", link: "https://github.com/ggml-org/llama.cpp", licenca: "MIT",
        funcao: "O motor que faz modelos de linguagem rodarem rápido até em notebook comum. Vários apps de IA local usam ele por baixo." },
      { nome: "LocalAI", assunto: "IA no computador", link: "https://github.com/mudler/LocalAI", licenca: "MIT",
        funcao: "Roda modelos de texto, imagem e voz no seu próprio computador ou servidor, imitando a API da OpenAI. Não exige placa de vídeo." },

      // Imagem
      { nome: "ComfyUI", assunto: "Imagem", link: "https://github.com/Comfy-Org/ComfyUI", licenca: "GPL-3.0",
        funcao: "Gera imagens e vídeos com IA montando o passo a passo em blocos ligados por fios. É o mais usado pra geração no próprio computador." },
      { nome: "InvokeAI", assunto: "Imagem", link: "https://github.com/invoke-ai/InvokeAI", licenca: "Apache-2.0",
        funcao: "Estúdio de criação de imagens com IA, com tela de edição pensada pra quem cria: gerar, ajustar e refazer partes da imagem." },
      { nome: "Upscayl", assunto: "Imagem", link: "https://github.com/upscayl/upscayl", licenca: "AGPL-3.0",
        funcao: "App de computador que aumenta a resolução de fotos com IA. Bom pra salvar foto de produto pequena ou meio borrada." },
      { nome: "rembg", assunto: "Imagem", link: "https://github.com/danielgatis/rembg", licenca: "MIT",
        funcao: "Tira o fundo de fotos automaticamente. Útil pra deixar foto de produto em fundo branco ou transparente." },

      // Vídeo
      { nome: "MoneyPrinterTurbo", assunto: "Vídeo", link: "https://github.com/harry0703/MoneyPrinterTurbo", licenca: "MIT",
        funcao: "Gera vídeo curto a partir de um tema: escreve o roteiro, junta imagens de banco, narra e legenda, tudo automático." },
      { nome: "pyvideotrans", assunto: "Vídeo", link: "https://github.com/jianchang512/pyvideotrans", licenca: "GPL-3.0",
        funcao: "Traduz vídeos de um idioma pra outro, com legenda e dublagem. Serve pra levar um conteúdo pra outro público." },
      { nome: "Open-Sora", assunto: "Vídeo", link: "https://github.com/hpcaitech/Open-Sora", licenca: "Apache-2.0",
        funcao: "Modelo aberto que gera vídeo a partir de texto ou imagem. Pede computador com placa de vídeo forte." },

      // Voz e áudio
      { nome: "Whisper", assunto: "Voz e áudio", link: "https://github.com/openai/whisper", licenca: "MIT",
        funcao: "Transcreve áudio e vídeo em texto, em dezenas de idiomas, português incluso. Base de muita ferramenta de legenda." },
      { nome: "whisper.cpp", assunto: "Voz e áudio", link: "https://github.com/ggml-org/whisper.cpp", licenca: "MIT",
        funcao: "Versão leve do Whisper: transcreve rápido até sem placa de vídeo, inclusive em Mac." },

      // Documentos
      { nome: "AnythingLLM", assunto: "Documentos", link: "https://github.com/Mintplex-Labs/anything-llm", licenca: "MIT",
        funcao: "App de computador pra conversar com seus documentos (PDF, planilha, site) usando IA no seu computador ou na nuvem." },
      { nome: "MarkItDown", assunto: "Documentos", link: "https://github.com/microsoft/markitdown", licenca: "MIT",
        funcao: "Converte PDF, Word, Excel, PowerPoint e outros em texto limpo, pronto pra mandar pra IA ler." },
      { nome: "Docling", assunto: "Documentos", link: "https://github.com/docling-project/docling", licenca: "MIT",
        funcao: "Lê documentos difíceis (PDF com tabela, colunas e imagem) e transforma em texto organizado pra IA." },
      { nome: "RAGFlow", assunto: "Documentos", link: "https://github.com/infiniflow/ragflow", licenca: "Apache-2.0",
        funcao: "Faz a IA responder com base nos documentos da sua empresa e mostrar de onde tirou cada resposta." },

      // Web e agentes
      { nome: "Firecrawl", assunto: "Web e agentes", link: "https://github.com/firecrawl/firecrawl", licenca: "AGPL-3.0",
        funcao: "Transforma sites inteiros em texto limpo pra IA ler e pesquisar. É de código aberto: dá pra rodar de graça no seu computador, sem pagar o serviço deles. Respeite os termos de uso de cada site." },
      { nome: "Browser Use", assunto: "Web e agentes", link: "https://github.com/browser-use/browser-use", licenca: "MIT",
        funcao: "Deixa uma IA usar o navegador: clicar, pesquisar, preencher formulário. Confira antes de deixar ela comprar ou enviar algo." },
      { nome: "CrewAI", assunto: "Web e agentes", link: "https://github.com/crewAIInc/crewAI", licenca: "MIT",
        funcao: "Monta um time de agentes de IA, cada um com um papel (pesquisador, redator, revisor), trabalhando juntos numa tarefa." },

      // Pra programar
      { nome: "LangChain", assunto: "Pra programar", link: "https://github.com/langchain-ai/langchain", licenca: "MIT",
        funcao: "Kit pra programador construir apps e agentes de IA ligando modelos, ferramentas e dados da empresa." },
      { nome: "Transformers", assunto: "Pra programar", link: "https://github.com/huggingface/transformers", licenca: "Apache-2.0",
        funcao: "A biblioteca que carrega milhares de modelos de IA abertos (texto, imagem, áudio) com poucas linhas de código." },
      { nome: "Claude Cookbooks", assunto: "Pra programar", link: "https://github.com/anthropics/claude-cookbooks", licenca: "MIT",
        funcao: "Receitas oficiais da Anthropic com exemplos prontos de uso do Claude: ferramentas, documentos, agentes." },

      // Site (usados neste site)
      { nome: "Motion", assunto: "Site", link: "https://github.com/motiondivision/motion", licenca: "MIT", usamos: true,
        funcao: "Anima elementos de páginas web: entradas, transições, sequências. É o que move as cenas do nosso minicurso." },
      { nome: "Playwright", assunto: "Site", link: "https://github.com/microsoft/playwright", licenca: "Apache-2.0", usamos: true,
        funcao: "Abre o seu site num navegador de verdade e testa sozinho: cliques, formulários, celular e computador, com print da tela." },
      { nome: "Lighthouse", assunto: "Site", link: "https://github.com/GoogleChrome/lighthouse", licenca: "Apache-2.0", usamos: true,
        funcao: "Dá nota de velocidade, acessibilidade e boas práticas pra qualquer página, com a lista do que corrigir." },
      { nome: "Fontsource", assunto: "Site", link: "https://github.com/fontsource/fontsource", licenca: "MIT", usamos: true,
        funcao: "Fontes do Google prontas pra hospedar no seu próprio site, sem mandar o IP do visitante pro Google. As fontes em si são OFL." },
      { nome: "esbuild", assunto: "Site", link: "https://github.com/evanw/esbuild", licenca: "MIT", usamos: true,
        funcao: "Junta e compacta arquivos JavaScript em segundos. Usamos pra deixar a biblioteca de animação com 28 KB." },
      { nome: "Supabase", assunto: "Site", link: "https://github.com/supabase/supabase", licenca: "Apache-2.0", usamos: true,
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
