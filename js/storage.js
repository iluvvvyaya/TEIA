const DB = {
  KEYS: {
    users: 'teia_users',
    session: 'teia_session',
    courses: 'teia_courses',
    talents: 'teia_talents',
    proposals: 'teia_proposals',
    posts: 'teia_posts',
    seedDone: 'teia_seed_done'
  },

  read(key, fallback = []) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      console.warn('erro lendo ' + key, err);
      return fallback;
    }
  },

  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn('erro salvando ' + key, err);
      return false;
    }
  },

  uid(prefix = 'id') {
    return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  },

  hashSenha(senha) {
    let hash = 0;
    for (let i = 0; i < senha.length; i++) {
      hash = ((hash << 5) - hash) + senha.charCodeAt(i);
      hash |= 0;
    }
    return 'h' + Math.abs(hash);
  },

  ensureSeed() {
    if (localStorage.getItem(this.KEYS.seedDone)) return;
    this.seedUsers();
    this.seedCourses();
    this.seedTalents();
    this.seedPosts();
    localStorage.setItem(this.KEYS.seedDone, '1');
  },

  seedUsers() {
    var senha = this.hashSenha('teia123');
    const users = [
      {
        id: 'u_marina',                    // ← NÃO MEXA (é referenciado em outros lugares)
        nome: 'Moisés Silva',              // ← troque para o nome que quiser
        usuario: 'moises',                 // ← troque (aparece como @moises)
        email: 'moises@teia.com',          // ← troque (é o e-mail de login)
        senhaHash: senha,                  // ← NÃO MEXA (já usa 'teia123')
        faixa: '26-40',                    // ← pode manter ou trocar
        tipo: 'ambos',                     // ← pode manter
        interesses: ['Fotografia', 'Comunicação', 'Escrita'],  // ← pode manter
        bio: 'Fotógrafo documental e educador. Acredito que toda história começa com um olhar atento.',
        avatar: '',
        criadoEm: '2025-01-10T10:00:00.000Z',
        cursosInscritos: []
      },
      {
        id: 'u_joao',
        nome: 'João Almeida',
        usuario: 'joao',
        email: 'joao@teia.com',
        senhaHash: senha,
        faixa: '18-25',
        tipo: 'educador',
        interesses: ['Programação', 'Design', 'Música'],
        bio: 'Desenvolvedor e professor de lógica. Gosto de ensinar programação com analogias do dia a dia.',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
        criadoEm: '2025-02-02T10:00:00.000Z',
        cursosInscritos: []
      },
      {
        id: 'u_lia',
        nome: 'Lia Ferraz',
        usuario: 'lia',
        email: 'lia@teia.com',
        senhaHash: senha,
        faixa: '18-25',
        tipo: 'ambos',
        interesses: ['Desenho', 'Artesanato', 'Artes visuais'],
        bio: 'Ilustradora e ceramista. Ofereço aulas de desenho de observação e modelagem em argila.',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        criadoEm: '2025-02-15T10:00:00.000Z',
        cursosInscritos: []
      },
      {
        id: 'u_rafa',
        nome: 'Rafael Nunes',
        usuario: 'rafa',
        email: 'rafa@teia.com',
        senhaHash: senha,
        faixa: '26-40',
        tipo: 'educador',
        interesses: ['Música', 'Comunicação', 'Idiomas'],
        bio: 'Músico e professor de violão. Acredito que a música aproxima pessoas de qualquer idade.',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        criadoEm: '2025-03-01T10:00:00.000Z',
        cursosInscritos: []
      },
      {
        id: 'u_ana',
        nome: 'Ana Beatriz',
        usuario: 'anabia',
        email: 'ana@teia.com',
        senhaHash: senha,
        faixa: '26-40',
        tipo: 'ambos',
        interesses: ['Idiomas', 'Culinária', 'Escrita'],
        bio: 'Professora de idiomas e cozinheira amadora. Ensino espanhol e culinária vegetariana.',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80',
        criadoEm: '2025-03-12T10:00:00.000Z',
        cursosInscritos: []
      },
      {
        id: 'u_caio',
        nome: 'Caio M.',
        usuario: 'caio_m',
        email: 'caio@teia.com',
        senhaHash: senha,
        faixa: '26-40',
        tipo: 'educador',
        interesses: ['Design', 'Escrita'],
        bio: 'designer e escritor. dou aula de tipografia e escrita.',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
        criadoEm: '2025-03-20T10:00:00.000Z',
        cursosInscritos: []
      }
    ];
    this.write(this.KEYS.users, users);
  },

  seedCourses() {
    const courses = [
      {
        id: 'c_foto_rua',
        titulo: 'Fotografia de Rua: o Olhar Cotidiano',
        descricaoCurta: 'Aprenda a fotografar a vida urbana com sensibilidade e técnica.',
        descricaoCompleta: 'Um percurso pela fotografia de rua, da observação à composição. Vamos discutir ética do olhar, escolha de equipamentos, luz natural e edição básica. As aulas combinam teoria curta com saídas práticas no seu bairro.',
        categoria: 'Fotografia',
        nivel: 'Iniciante',
        modalidade: 'Online',
        duracao: '8 horas',
        modulos: 6,
        conteudoModulos: [
          'O olhar antes da câmera',
          'Equipamento mínimo e configurações',
          'Luz natural e sombras na cidade',
          'Composição e enquadramento',
          'Ética e abordagem das pessoas',
          'Edição e seleção final'
        ],
        materiais: 'Câmera ou celular com câmera. Caderno para anotações.',
        atividades: 'Saídas fotográficas semanais e uma série final de 6 imagens.',
        imagem: 'https://images.unsplash.com/photo-1519638399535-1b036603ac77?auto=format&fit=crop&w=900&q=80',
        tipo: 'troca',
        preco: 0,
        troca: 'Aulas de fotografia em troca de aulas de edição de vídeo ou escrita.',
        educadorId: 'u_marina',
        certificado: true,
        criadoEm: '2025-04-01T10:00:00.000Z'
      },
      {
        id: 'c_luz_retrato',
        titulo: 'Luz Natural em Retratos',
        descricaoCurta: 'Domine a luz natural para retratos expressivos e humanos.',
        descricaoCompleta: 'Curso focado em retratos feitos apenas com luz natural. Aprenda a ler a luz do ambiente, criar profundidade e dirigir pessoas com gentileza. Indicado para quem já tem noções básicas de fotografia.',
        categoria: 'Fotografia',
        nivel: 'Intermediário',
        modalidade: 'Online',
        duracao: '6 horas',
        modulos: 4,
        conteudoModulos: [
          'Leitura da luz',
          'Janelas, varandas e sombras',
          'Direção de retratados',
          'Edição suave e natural'
        ],
        materiais: 'Câmera com lente fixa (ou celular) e um caderno de referências.',
        atividades: 'Um ensaio final com 8 retratos.',
        imagem: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=900&q=80',
        tipo: 'pago',
        preco: 89,
        troca: '',
        educadorId: 'u_marina',
        certificado: true,
        criadoEm: '2025-04-05T10:00:00.000Z'
      },
      {
        id: 'c_logica_prog',
        titulo: 'Lógica de Programação do Zero',
        descricaoCurta: 'Pensamento computacional sem medo, direto ao ponto.',
        descricaoCompleta: 'Curso introdutório de lógica para quem nunca programou. Usamos exemplos do dia a dia para ensinar variáveis, condicionais, laços e funções. É a base para qualquer linguagem.',
        categoria: 'Programação',
        nivel: 'Iniciante',
        modalidade: 'Online',
        duracao: '20 horas',
        modulos: 10,
        conteudoModulos: [
          'O que é pensar como programador',
          'Variáveis e tipos de dados',
          'Operadores e expressões',
          'Condicionais',
          'Laços de repetição',
          'Funções',
          'Vetores e listas',
          'Objetos e dicionários',
          'Resolução de problemas',
          'Projeto final'
        ],
        materiais: 'Computador com acesso à internet. Nenhuma instalação obrigatória.',
        atividades: 'Exercícios curtos a cada módulo e um projeto final simples.',
        imagem: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=900&q=80',
        tipo: 'gratuito',
        preco: 0,
        troca: '',
        educadorId: 'u_joao',
        certificado: true,
        criadoEm: '2025-04-10T10:00:00.000Z'
      },
      {
        id: 'c_html_css',
        titulo: 'HTML, CSS e o Primeiro Site',
        descricaoCurta: 'Construa seu primeiro site com boas práticas desde o início.',
        descricaoCompleta: 'Curso prático de HTML5 e CSS3 para iniciantes. Vamos da estrutura semântica ao layout responsivo, passando por acessibilidade e organização de arquivos. Ideal para quem quer entrar no desenvolvimento web.',
        categoria: 'Programação',
        nivel: 'Iniciante',
        modalidade: 'Online',
        duracao: '15 horas',
        modulos: 8,
        conteudoModulos: [
          'Estrutura de um documento HTML',
          'Tags semânticas',
          'Formulários e validação nativa',
          'Introdução ao CSS',
          'Box model e layout',
          'Flexbox e grid',
          'Responsividade',
          'Publicando seu primeiro site'
        ],
        materiais: 'Computador com editor de código (VS Code) e navegador.',
        atividades: 'Um site pessoal completo como projeto final.',
        imagem: 'https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&w=900&q=80',
        tipo: 'troca',
        preco: 0,
        troca: 'Aulas em troca de revisão de textos ou aulas de espanhol.',
        educadorId: 'u_joao',
        certificado: true,
        criadoEm: '2025-04-12T10:00:00.000Z'
      },
      {
        id: 'c_desenho_obs',
        titulo: 'Desenho de Observação',
        descricaoCurta: 'Aprenda a ver o mundo como um desenhista.',
        descricaoCompleta: 'Aulas de desenho a partir da observação direta de objetos, pessoas e espaços. Trabalharemos proporção, luz, sombra e linha. Não é necessário saber desenhar antes.',
        categoria: 'Desenho',
        nivel: 'Iniciante',
        modalidade: 'Presencial',
        duracao: '10 horas',
        modulos: 5,
        conteudoModulos: [
          'Materiais e primeiros traços',
          'Proporção e perspectiva simples',
          'Luz e sombra',
          'Desenho de pessoas',
          'Composição final'
        ],
        materiais: 'Lápis, papel e borracha. Materiais adicionais serão combinados.',
        atividades: 'Desenhos semanais e um caderno de esboços.',
        imagem: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80',
        tipo: 'troca',
        preco: 0,
        troca: 'Aulas de desenho em troca de aulas de idiomas ou música.',
        educadorId: 'u_lia',
        certificado: true,
        criadoEm: '2025-04-15T10:00:00.000Z'
      },
      {
        id: 'c_aquarela',
        titulo: 'Aquarela Botânica',
        descricaoCurta: 'Pintura delicada de plantas e flores com aquarela.',
        descricaoCompleta: 'Curso para quem já tem alguma familiaridade com aquarela e quer se aprofundar em ilustração botânica. Vamos estudar formas, cores e transparências.',
        categoria: 'Desenho',
        nivel: 'Intermediário',
        modalidade: 'Presencial',
        duracao: '8 horas',
        modulos: 4,
        conteudoModulos: [
          'Materiais e transparências',
          'Estudo de formas naturais',
          'Mistura de cores',
          'Ilustração final'
        ],
        materiais: 'Aquarelas, pincéis e papel apropriado.',
        atividades: 'Uma ilustração final emoldurada.',
        imagem: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=80',
        tipo: 'pago',
        preco: 120,
        troca: '',
        educadorId: 'u_lia',
        certificado: true,
        criadoEm: '2025-04-18T10:00:00.000Z'
      },
      {
        id: 'c_violao',
        titulo: 'Violão para Iniciantes',
        descricaoCurta: 'Primeiros acordes, ritmos e canções que você ama.',
        descricaoCompleta: 'Curso introdutório de violão com foco em prática. Aprenderemos acordes básicos, ritmos e músicas simples em pouco tempo. Turmas pequenas para acompanhamento individual.',
        categoria: 'Música',
        nivel: 'Iniciante',
        modalidade: 'Presencial',
        duracao: '12 horas',
        modulos: 6,
        conteudoModulos: [
          'Postura e afinação',
          'Primeiros acordes',
          'Ritmos básicos',
          'Trocas de acorde',
          'Músicas fáceis',
          'Repertório pessoal'
        ],
        materiais: 'Violão próprio (ou combinamos empréstimo).',
        atividades: 'Apresentação final de uma música.',
        imagem: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=900&q=80',
        tipo: 'troca',
        preco: 0,
        troca: 'Aulas de violão em troca de aulas de edição de áudio ou línguas.',
        educadorId: 'u_rafa',
        certificado: true,
        criadoEm: '2025-04-20T10:00:00.000Z'
      },
      {
        id: 'c_harmonia',
        titulo: 'Harmonia e Percepção Musical',
        descricaoCurta: 'Entenda a estrutura da música de forma clara.',
        descricaoCompleta: 'Curso teórico e prático sobre harmonia funcional e percepção musical. Voltado a músicos que já tocam um instrumento e querem aprofundar o entendimento.',
        categoria: 'Música',
        nivel: 'Avançado',
        modalidade: 'Online',
        duracao: '16 horas',
        modulos: 8,
        conteudoModulos: [
          'Intervalos e escalas',
          'Tonalidade e funções',
          'Acordes e cifras',
          'Cadências',
          'Percepção de intervalos',
          'Percepção de acordes',
          'Análise de canções',
          'Composição final'
        ],
        materiais: 'Um instrumento harmônico à mão. Caderno pautado.',
        atividades: 'Análises semanais e uma composição final.',
        imagem: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=80',
        tipo: 'pago',
        preco: 150,
        troca: '',
        educadorId: 'u_rafa',
        certificado: true,
        criadoEm: '2025-04-22T10:00:00.000Z'
      },
      {
        id: 'c_espanhol',
        titulo: 'Espanhol para Viagem',
        descricaoCurta: 'Frases, situações e cultura para viajar com confiança.',
        descricaoCompleta: 'Curso gratuito de espanhol voltado a viagens: aeroporto, hotel, restaurantes, compras e situações do dia a dia. Aulas leves com áudios e exercícios práticos.',
        categoria: 'Idiomas',
        nivel: 'Iniciante',
        modalidade: 'Online',
        duracao: '10 horas',
        modulos: 5,
        conteudoModulos: [
          'Saudações e apresentações',
          'No aeroporto e no hotel',
          'Restaurantes e compras',
          'Pedindo informações',
          'Cultura e expressões'
        ],
        materiais: 'Fone de ouvido e caderno.',
        atividades: 'Diálogos simulados a cada módulo.',
        imagem: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80',
        tipo: 'gratuito',
        preco: 0,
        troca: '',
        educadorId: 'u_ana',
        certificado: true,
        criadoEm: '2025-04-24T10:00:00.000Z'
      },
      {
        id: 'c_ingles_conv',
        titulo: 'Inglês — Conversação em Grupo',
        descricaoCurta: 'Encontros semanais para praticar conversação em inglês.',
        descricaoCompleta: 'Curso de conversação em grupo, com temas do cotidiano. Foco em fluência, confiança e vocabulário útil. Nível intermediário recomendado.',
        categoria: 'Idiomas',
        nivel: 'Intermediário',
        modalidade: 'Online',
        duracao: '12 horas',
        modulos: 6,
        conteudoModulos: [
          'Small talk',
          'Trabalho e estudos',
          'Viagens e cultura',
          'Debates leves',
          'Apresentações curtas',
          'Feedback e revisão'
        ],
        materiais: 'Fone com microfone.',
        atividades: 'Práticas semanais em duplas e grupos.',
        imagem: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=900&q=80',
        tipo: 'pago',
        preco: 95,
        troca: '',
        educadorId: 'u_ana',
        certificado: true,
        criadoEm: '2025-04-26T10:00:00.000Z'
      },
      {
        id: 'c_escrita',
        titulo: 'Escrita Criativa: Contos Curtos',
        descricaoCurta: 'Do primeiro parágrafo ao conto completo.',
        descricaoCompleta: 'Curso para quem quer escrever contos. Vamos trabalhar voz narrativa, personagem, conflito e final. Cada aula tem leitura e exercício prático.',
        categoria: 'Escrita',
        nivel: 'Iniciante',
        modalidade: 'Online',
        duracao: '8 horas',
        modulos: 4,
        conteudoModulos: [
          'O que faz um conto funcionar',
          'Personagem e conflito',
          'Ritmo e cena',
          'Final e revisão'
        ],
        materiais: 'Caderno ou editor de texto.',
        atividades: 'Um conto curto publicado no final do curso.',
        imagem: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=900&q=80',
        tipo: 'troca',
        preco: 0,
        troca: 'Aulas de escrita em troca de aulas de fotografia ou desenho.',
        educadorId: 'u_caio',
        certificado: true,
        criadoEm: '2025-04-28T10:00:00.000Z'
      },
      {
        id: 'c_design_editorial',
        titulo: 'Design Editorial e Tipografia',
        descricaoCurta: 'Componha páginas com personalidade e clareza.',
        descricaoCompleta: 'Curso para quem quer aprender a diagramar livros, revistas e projetos digitais. Trabalharemos grelhas, hierarquia tipográfica, ritmo e legibilidade.',
        categoria: 'Design',
        nivel: 'Intermediário',
        modalidade: 'Online',
        duracao: '14 horas',
        modulos: 7,
        conteudoModulos: [
          'Tipografia essencial',
          'Hierarquia visual',
          'Grelhas e layout',
          'Cor e contraste',
          'Imagens e texto',
          'Diagramação digital',
          'Projeto final'
        ],
        materiais: 'Computador com software de design (Figma, InDesign, Affinity ou similar).',
        atividades: 'Um projeto de diagramação completo.',
        imagem: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=900&q=80',
        tipo: 'pago',
        preco: 180,
        troca: '',
        educadorId: 'u_caio',
        certificado: true,
        criadoEm: '2025-04-30T10:00:00.000Z'
      },
      {
        id: 'c_cnv',
        titulo: 'Comunicação Não Violenta',
        descricaoCurta: 'Ferramentas práticas para conversas mais honestas.',
        descricaoCompleta: 'Curso introdutório sobre comunicação não violenta, focado em autoconhecimento, escuta ativa e expressão de necessidades. Aulas curtas e exercícios entre encontros.',
        categoria: 'Comunicação',
        nivel: 'Iniciante',
        modalidade: 'Online',
        duracao: '6 horas',
        modulos: 3,
        conteudoModulos: [
          'Observação sem julgamento',
          'Sentimentos e necessidades',
          'Pedidos claros e escuta'
        ],
        materiais: 'Caderno para exercícios.',
        atividades: 'Diário de práticas semanais.',
        imagem: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=900&q=80',
        tipo: 'gratuito',
        preco: 0,
        troca: '',
        educadorId: 'u_marina',
        certificado: true,
        criadoEm: '2025-05-02T10:00:00.000Z'
      },
      {
        id: 'c_ceramica',
        titulo: 'Cerâmica e Modelagem Manual',
        descricaoCurta: 'Crie peças utilitárias com as próprias mãos.',
        descricaoCompleta: 'Curso presencial de modelagem manual em argila. Vamos aprender técnicas básicas, acabamento e queima. Cada aluno cria suas próprias peças.',
        categoria: 'Artesanato',
        nivel: 'Iniciante',
        modalidade: 'Presencial',
        duracao: '10 horas',
        modulos: 5,
        conteudoModulos: [
          'Conhecendo a argila',
          'Modelagem por placas',
          'Modelagem por rolinhos',
          'Acabamento e textura',
          'Queima e esmaltação'
        ],
        materiais: 'Materiais inclusos no curso.',
        atividades: 'Produção de 3 peças ao longo do curso.',
        imagem: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=900&q=80',
        tipo: 'troca',
        preco: 0,
        troca: 'Aulas de cerâmica em troca de aulas de desenho ou fotografia.',
        educadorId: 'u_lia',
        certificado: true,
        criadoEm: '2025-05-05T10:00:00.000Z'
      },
      {
        id: 'c_culinaria',
        titulo: 'Culinária Vegetariana do Dia a Dia',
        descricaoCurta: 'Receitas práticas para uma rotina mais leve.',
        descricaoCompleta: 'Curso presencial de culinária vegetariana voltada ao cotidiano. Pratos simples, ingredientes acessíveis e técnicas úteis para o dia a dia.',
        categoria: 'Culinária',
        nivel: 'Iniciante',
        modalidade: 'Presencial',
        duracao: '8 horas',
        modulos: 4,
        conteudoModulos: [
          'Despensa vegetariana',
          'Proteínas vegetais',
          'Pratos principais',
          'Doces e lanches'
        ],
        materiais: 'Ingredientes inclusos. Aventais fornecidos.',
        atividades: 'Preparo de um menu completo na última aula.',
        imagem: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=900&q=80',
        tipo: 'pago',
        preco: 70,
        troca: '',
        educadorId: 'u_ana',
        certificado: true,
        criadoEm: '2025-05-08T10:00:00.000Z'
      }
    ];
    this.write(this.KEYS.courses, courses);
  },

  seedTalents() {
    const talents = [
      {
        id: 't_1',
        userId: 'u_marina',
        nome: 'Fotografia documental',
        categoria: 'Fotografia',
        descricao: 'Ensino fotografia de rua e documental, com foco em narrativa visual e ética do olhar.',
        nivel: 'Avançado',
        experiencia: '12 anos fotografando e 5 anos ensinando.',
        modalidade: 'Online',
        disponibilidade: 'Terças e quintas à noite',
        oferece: 'Aulas de fotografia e edição básica',
        busca: 'Aulas de edição de vídeo ou escrita criativa',
        criadoEm: '2025-04-01T10:00:00.000Z'
      },
      {
        id: 't_2',
        userId: 'u_joao',
        nome: 'Programação e lógica',
        categoria: 'Programação',
        descricao: 'Dou aulas de lógica, HTML, CSS e JavaScript para iniciantes.',
        nivel: 'Avançado',
        experiencia: '6 anos como desenvolvedor, 3 como professor.',
        modalidade: 'Online',
        disponibilidade: 'Segundas e quartas à noite',
        oferece: 'Aulas de programação',
        busca: 'Aulas de espanhol ou revisão de textos',
        criadoEm: '2025-04-02T10:00:00.000Z'
      },
      {
        id: 't_3',
        userId: 'u_lia',
        nome: 'Desenho de observação',
        categoria: 'Desenho',
        descricao: 'Aulas de desenho para iniciantes, com foco em olhar atento e prática constante.',
        nivel: 'Avançado',
        experiencia: '8 anos como ilustradora.',
        modalidade: 'Presencial',
        disponibilidade: 'Sábados pela manhã',
        oferece: 'Aulas de desenho e cerâmica',
        busca: 'Aulas de fotografia ou música',
        criadoEm: '2025-04-03T10:00:00.000Z'
      },
      {
        id: 't_4',
        userId: 'u_rafa',
        nome: 'Violão e percepção musical',
        categoria: 'Música',
        descricao: 'Aulas de violão para iniciantes e percepção musical para músicos.',
        nivel: 'Avançado',
        experiencia: '15 anos como músico e professor.',
        modalidade: 'Híbrido',
        disponibilidade: 'Terças e quintas à tarde',
        oferece: 'Aulas de violão e harmonia',
        busca: 'Aulas de edição de áudio ou idiomas',
        criadoEm: '2025-04-04T10:00:00.000Z'
      },
      {
        id: 't_5',
        userId: 'u_ana',
        nome: 'Idiomas e culinária',
        categoria: 'Idiomas',
        descricao: 'Ensino espanhol e inglês conversação, e também culinária vegetariana.',
        nivel: 'Avançado',
        experiencia: '10 anos ensinando idiomas.',
        modalidade: 'Híbrido',
        disponibilidade: 'Segundas e sextas à noite',
        oferece: 'Aulas de espanhol e culinária',
        busca: 'Aulas de fotografia ou escrita',
        criadoEm: '2025-04-05T10:00:00.000Z'
      },
      {
        id: 't_6',
        userId: 'u_caio',
        nome: 'Design editorial e escrita',
        categoria: 'Design',
        descricao: 'Aulas de tipografia, diagramação e escrita criativa.',
        nivel: 'Avançado',
        experiencia: '9 anos como designer e escritor.',
        modalidade: 'Online',
        disponibilidade: 'Quartas e sextas à noite',
        oferece: 'Aulas de design editorial e escrita',
        busca: 'Aulas de fotografia ou programação',
        criadoEm: '2025-04-06T10:00:00.000Z'
      }
    ];
    this.write(this.KEYS.talents, talents);
  },

  seedPosts() {
    const posts = [
      {
        id: 'p_1',
        userId: 'u_marina',
        tipo: 'experiencia',
        titulo: 'Minha primeira troca no TEIA',
        texto: 'Comecei ensinando fotografia de rua para o João e, em troca, estou aprendendo lógica de programação. Está sendo uma experiência transformadora! Recomendo a todo mundo que tem um conhecimento para compartilhar.',
        imagem: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
        curtidas: ['u_joao', 'u_lia'],
        comentarios: [
          { id: 'c1', userId: 'u_joao', texto: 'Foi ótimo! Já estou usando as dicas nas minhas caminhadas.', criadoEm: '2025-05-01T10:00:00.000Z' }
        ],
        criadoEm: '2025-04-30T10:00:00.000Z'
      },
      {
        id: 'p_2',
        userId: 'u_lia',
        tipo: 'projeto',
        titulo: 'Projeto colaborativo: zine ilustrado',
        texto: 'Estou organizando um zine coletivo sobre memórias de bairro. Quem quiser contribuir com ilustrações, textos ou fotos, me chama. A ideia é publicar em versão digital gratuita.',
        imagem: '',
        curtidas: ['u_marina', 'u_caio', 'u_ana'],
        comentarios: [],
        criadoEm: '2025-05-02T10:00:00.000Z'
      },
      {
        id: 'p_3',
        userId: 'u_caio',
        tipo: 'desafio',
        titulo: 'Desafio de escrita: 100 palavras por dia',
        texto: 'Proponho um desafio simples: escrever 100 palavras por dia durante 30 dias. Sem pressão de qualidade, só constância. Quem topa? Podemos criar um grupo de apoio aqui na comunidade.',
        imagem: '',
        curtidas: ['u_ana'],
        comentarios: [],
        criadoEm: '2025-05-04T10:00:00.000Z'
      }
    ];
    this.write(this.KEYS.posts, posts);
  }
};


DB.ensureSeed();