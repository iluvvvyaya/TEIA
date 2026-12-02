const Auth = {
  register(dados) {
    const users = DB.read(DB.KEYS.users);

    const emailExiste = users.some(
      (u) => u.email.toLowerCase() === dados.email.trim().toLowerCase()
    );
    if (emailExiste) {
      return { ok: false, msg: 'Este e-mail já está cadastrado.' };
    }

    const usuarioExiste = users.some(
      (u) => u.usuario.toLowerCase() === dados.usuario.trim().toLowerCase()
    );
    if (usuarioExiste) {
      return { ok: false, msg: 'Este nome de usuário já está em uso.' };
    }

    const novoUsuario = {
      id: DB.uid('u'),
      nome: dados.nome.trim(),
      usuario: dados.usuario.trim().toLowerCase(),
      email: dados.email.trim().toLowerCase(),
      senhaHash: DB.hashSenha(dados.senha),
      faixa: dados.faixa,
      tipo: dados.tipo,
      interesses: Array.isArray(dados.interesses) ? dados.interesses : [],
      bio: dados.bio ? dados.bio.trim() : '',
      avatar: '',
      criadoEm: new Date().toISOString(),
      cursosInscritos: []
    };

    users.push(novoUsuario);
    DB.write(DB.KEYS.users, users);
    this.setSession(novoUsuario.id);

    const proposals = DB.read(DB.KEYS.proposals);
    proposals.push({
      id: DB.uid('p'),
      fromId: 'u_marina',
      toId: novoUsuario.id,
      oferece: 'Boas-vindas: uma aula introdutória de fotografia',
      busca: 'Vamos trocar conhecimentos quando quiser!',
      mensagem: 'Bem-vindo(a) ao TEIA! Esta é uma proposta demonstrativa. Explore o Coletivo de Talentos e envie suas próprias propostas quando quiser.',
      status: 'pendente',
      historico: [{ status: 'pendente', data: new Date().toISOString() }],
      criadoEm: new Date().toISOString()
    });
    DB.write(DB.KEYS.proposals, proposals);

    return { ok: true, user: novoUsuario };
  },

  login(email, senha) {
    const users = DB.read(DB.KEYS.users);
    const hash = DB.hashSenha(senha);
    const user = users.find(
      (u) =>
        u.email.toLowerCase() === email.trim().toLowerCase() &&
        u.senhaHash === hash
    );

    if (!user) {
      return { ok: false, msg: 'E-mail ou senha incorretos.' };
    }

    this.setSession(user.id);
    return { ok: true, user };
  },

  setSession(userId) {
    DB.write(DB.KEYS.session, userId);
  },

  logout() {
    localStorage.removeItem(DB.KEYS.session);
  },

  current() {
    const userId = DB.read(DB.KEYS.session, null);
    if (!userId) return null;
    const users = DB.read(DB.KEYS.users);
    return users.find((u) => u.id === userId) || null;
  },

  isLoggedIn() {
    return this.current() !== null;
  },

  requireLogin() {
    if (!this.isLoggedIn()) {
      const destino = encodeURIComponent(location.pathname.split('/').pop() || 'inicio.html');
      location.replace('login.html?redirect=' + destino);
      return false;
    }
    return true;
  },

  requireGuest() {
    if (this.isLoggedIn()) {
      location.replace('inicio.html');
      return false;
    }
    return true;
  }
};