/**
 * Configuração central do perfil GitHub de Túlio Celeri.
 * Edite este arquivo e execute `node scripts/build-profile.mjs` para regenerar todos os SVGs (dark e light).
 */

export const PROFILE = {
  username: "TulioCeleri",
  name: "Túlio Celeri",
  fullName: "Túlio Augusto Celeri",
  eyebrow: "ENGENHEIRO DE SOFTWARE  ·  ENGENHEIRO DE IA",
  statusText: "DISPONÍVEL PARA OPORTUNIDADES",
  coordinates: "15°47'S · 47°52'W  |  BRASÍLIA, DF  |  UnB · FCTE",
  taglineLines: [
    "Construindo sistemas web full-stack, agentes de IA e pipelines",
    "de dados — da arquitetura de software à entrega em produção.",
  ],
  pillars: [
    { label: "Full-Stack Web", accent: "primary" },
    { label: "Agentes & LLMs", accent: "secondary" },
    { label: "Engenharia de Dados", accent: "primary" },
  ],

  links: {
    github: "https://github.com/TulioCeleri",
    repos: "https://github.com/TulioCeleri?tab=repositories",
    linkedin: "https://www.linkedin.com/in/tulio-celeri/",
    email: "mailto:celeritulio@gmail.com",
  },

  about: {
    label: "PERFIL // SOBRE MIM",
    lines: [
      "Sou Túlio Augusto Celeri, natural de Brasília e estudante de Engenharia de Software",
      "na Universidade de Brasília (UnB). Atuo na interseção entre desenvolvimento Full-Stack",
      "e Engenharia de IA — combinando TypeScript, React/Next.js e Python para construir",
      "aplicações web modernas, agentes com LLMs/RAG e pipelines de análise de dados.",
    ],
    specs: [
      { key: "BASE", value: "Brasília, DF · Brasil" },
      { key: "FORMAÇÃO", value: "Eng. de Software · UnB" },
      { key: "ATUAÇÃO", value: "Full-Stack & Eng. de IA" },
      { key: "FOCO ATUAL", value: "LLMs, RAG & Web Apps" },
    ],
  },

  kpis: [
    {
      id: "contributions",
      index: "01",
      dynamic: "contributions",
      label: "Contribuições / 365d",
      sublabel: "Atividade contínua no GitHub",
      accent: "secondary",
    },
    {
      id: "repos",
      index: "02",
      dynamic: "repos",
      label: "Repositórios Públicos",
      sublabel: "Web, IA, Dados & Sistemas",
      accent: "primary",
    },
    {
      id: "education",
      index: "03",
      value: "UnB · FCTE",
      label: "Engenharia de Software",
      sublabel: "Universidade de Brasília",
      accent: "primary",
    },
    {
      id: "focus",
      index: "04",
      value: "IA + Web",
      label: "Foco de Atuação",
      sublabel: "LLMs, RAG, Next.js & Python",
      accent: "secondary",
    },
  ],

  featuredProjects: [
    {
      id: "rede-lilas",
      title: "Rede Lilás",
      category: "IA · IMPACTO SOCIAL",
      accent: "secondary",
      url: "https://github.com/RedeLilas/Challenge2_QualidadeDeVida",
      description:
        "Apoio a mulheres em situação de risco no DF com busca semântica via embeddings locais (multilingual-e5-base), LLM local via Ollama e API FastAPI focada em privacidade.",
      tags: ["Python", "FastAPI", "Embeddings", "Ollama"],
    },
    {
      id: "grade-horaria",
      title: "Montador de Grade FCTE",
      category: "AGENTES · GEMINI",
      accent: "primary",
      url: "https://github.com/TulioCeleri/Chatbot-Montador-Grade-Horaria",
      description:
        "Chatbot com Google Gemini e coleta de turmas públicas do SIGAA/UnB que monta grades horárias sem conflitos respeitando dias livres e preferências do estudante.",
      tags: ["Python", "Gemini API", "Flask", "Scraping"],
    },
    {
      id: "unbhub",
      title: "UnBHUB",
      category: "FULL-STACK WEB",
      accent: "primary",
      url: "https://unbhub.vercel.app",
      description:
        "Plataforma web colaborativa projetada para centralizar recursos e simplificar a organização da rotina acadêmica dos estudantes da FCTE/UnB.",
      tags: ["TypeScript", "React", "Next.js", "Vercel"],
    },
    {
      id: "obrasgov-etl",
      title: "Pipeline ETL · ObrasGov.br",
      category: "ENG. DE DADOS",
      accent: "secondary",
      url: "https://github.com/TulioCeleri/engenharia-analise-de-dados",
      description:
        "Pipeline completo de extração da API pública federal (DF), normalização com Pandas, persistência em banco relacional SQL e análise exploratória visual.",
      tags: ["Python", "Pandas", "SQL", "Jupyter"],
    },
  ],

  secondaryProjects: [
    {
      id: "agentes-rag",
      title: "Agentes de IA & RAG",
      category: "LLMs · RAG",
      accent: "secondary",
      url: "https://github.com/TulioCeleri/Imersao-Agentes-IA-Alura",
      description:
        "Fluxo de agentes autônomos e recuperação de contexto sobre documentos PDF com Google Gemini.",
      tags: ["Python", "RAG", "Gemini"],
    },
    {
      id: "tppe-tdd",
      title: "Deduplicação com TDD",
      category: "QUALIDADE · TDD",
      accent: "primary",
      url: "https://github.com/TulioCeleri/trabalhoPratico-TPPE-2026.1",
      description:
        "Motor de comparação e deduplicação de autores desenvolvido no ciclo estrito Red–Green–Refactor.",
      tags: ["Python", "TDD", "Pytest"],
    },
    {
      id: "guia-ihc",
      title: "Guia Acessibilidade IHC",
      category: "UX · DOCS",
      accent: "primary",
      url: "https://tulioceleri.github.io/Guia-de-Acessibilidade-IHC/",
      description:
        "Portal publicado em MkDocs reunindo boas práticas e diretrizes de acessibilidade digital e IHC.",
      tags: ["MkDocs", "IHC", "A11y"],
    },
  ],

  stackCategories: [
    {
      code: "01",
      title: "IA & ENGENHARIA DE DADOS",
      accent: "secondary",
      items: [
        "Python",
        "Google Gemini",
        "LLMs & Agentes",
        "RAG & Embeddings",
        "Ollama",
        "Pandas",
        "Jupyter",
      ],
    },
    {
      code: "02",
      title: "FRONTEND & INTERFACES",
      accent: "primary",
      items: [
        "TypeScript",
        "JavaScript",
        "React",
        "Next.js",
        "Tailwind CSS",
        "HTML5",
        "CSS3",
      ],
    },
    {
      code: "03",
      title: "BACKEND & SISTEMAS",
      accent: "primary",
      items: [
        "FastAPI",
        "Flask",
        "SQL",
        "C",
        "APIs REST",
        "Web Scraping",
      ],
    },
    {
      code: "04",
      title: "ENGENHARIA & QUALIDADE",
      accent: "secondary",
      items: [
        "Git & GitHub",
        "TDD & Pytest",
        "GitHub Actions",
        "MkDocs",
        "Linux",
        "Acessibilidade",
      ],
    },
  ],

  timeline: [
    {
      period: "2022 – ATUAL",
      title: "UnB · Eng. de Software",
      detail:
        "Graduação na FCTE/UnB com base sólida em Estruturas de Dados, Sistemas Operacionais e Banco de Dados.",
      accent: "primary",
      current: false,
    },
    {
      period: "2024",
      title: "Web & Comunidade",
      detail:
        "Construção colaborativa do UnBHUB (TypeScript/React) e publicação do Guia de Acessibilidade IHC.",
      accent: "primary",
      current: false,
    },
    {
      period: "2025",
      title: "Dados & IA Clássica",
      detail:
        "Pipelines ETL sobre dados públicos (ObrasGov.br), Métodos Clássicos de IA e primeiros Agentes RAG.",
      accent: "secondary",
      current: false,
    },
    {
      period: "2026",
      title: "Engenharia de IA",
      detail:
        "Soluções com LLMs locais e API (Rede Lilás, Chatbot SIGAA/Gemini) e engenharia guiada por TDD.",
      accent: "secondary",
      current: true,
    },
  ],

  footer: {
    headline: "Vamos construir algo relevante juntos?",
    subtext:
      "Aberto a oportunidades em Engenharia de Software, Full-Stack e Engenharia de IA — além de colaborações em projetos de impacto.",
    stamp: "TÚLIO CELERI  //  BRASÍLIA · UnB",
  },
};
