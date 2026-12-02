const App = {
  logoSVG() {
    return `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
      <circle cx="20" cy="20" r="3" fill="currentColor"/>
      <circle cx="8" cy="10" r="2"/>
      <circle cx="32" cy="10" r="2"/>
      <circle cx="8" cy="32" r="2"/>
      <circle cx="32" cy="32" r="2"/>
      <line x1="20" y1="20" x2="8" y2="10"/>
      <line x1="20" y1="20" x2="32" y2="10"/>
      <line x1="20" y1="20" x2="8" y2="32"/>
      <line x1="20" y1="20" x2="32" y2="32"/>
    </svg>`;
  },

  initials(nome) {
    if (!nome) return '?';
    return nome
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0].toUpperCase())
      .join('');
  },

  avatarHTML(user, size = 'avatar-md') {
    if (!user) {
      return '<span class="avatar ' + size + '">?</span>';
    }
    if (user.avatar) {
      return '<span class="avatar ' + size + '"><img src="' + user.avatar + '" alt="' + user.nome + '"></span>';
    }
    return '<span class="avatar ' + size + '">' + this.initials(user.nome) + '</span>';
  },

  getUser(id) {
    const users = DB.read(DB.KEYS.users);
    return users.find((u) => u.id === id) || null;
  },

  updateUser(id, patch) {
    const users = DB.read(DB.KEYS.users);
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) return false;

    for (const chave in patch) {
      if (Object.prototype.hasOwnProperty.call(patch, chave)) {
        users[idx][chave] = patch[chave];
      }
    }
    DB.write(DB.KEYS.users, users);
    return true;
  },

  escapeHTML(texto) {
    const div = document.createElement('div');
    div.textContent = String(texto ?? '');
    return div.innerHTML;
  },

  formatDate(iso) {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch (e) {
      return iso;
    }
  },

  priceLabel(curso) {
    if (!curso) return '';
    if (curso.tipo === 'gratuito') return 'Gratuito';
    if (curso.tipo === 'troca') return 'Troca';
    return 'R$ ' + Number(curso.preco || 0).toFixed(2).replace('.', ',');
  },

  toast(mensagem, tipo = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const el = document.createElement('div');
    el.className = 'toast ' + tipo;
    el.textContent = mensagem;
    container.appendChild(el);

    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.3s';
      setTimeout(() => el.remove(), 300);
    }, 3200);
  },

  renderHeader() {
    const host = document.getElementById('site-header');
    if (!host) return;

    const page = document.body.dataset.page || '';
    const user = Auth.current();

    let pendentes = 0;
    if (user) {
      pendentes = DB.read(DB.KEYS.proposals).filter(
        (p) => p.toId === user.id && p.status === 'pendente'
      ).length;
    }

    const navLink = (href, label, key) =>
      '<a href="' + href + '" class="' + (page === key ? 'active' : '') + '">' + label + '</a>';

    let authArea;
    if (user) {
      authArea =
        '<a href="cofre-talentos.html" class="header-icon-link" title="Cofre de talentos">' + this.iconVault() + '</a>' +
        '<a href="propostas.html" class="header-icon-link" title="Propostas">' + this.iconMail() +
          (pendentes ? '<span class="dot"></span>' : '') +
        '</a>' +
        '<a href="perfil.html" class="avatar-btn" title="Meu perfil">' + this.avatarHTML(user, 'avatar-sm') + '</a>' +
        '<button class="btn btn-ghost btn-sm" data-logout>Sair</button>';
    } else {
      authArea =
        '<a href="login.html" class="btn btn-ghost btn-sm">Entrar</a>' +
        '<a href="cadastro.html" class="btn btn-primary btn-sm">Criar conta</a>';
    }

    host.innerHTML =
      '<header class="site-header">' +
        '<div class="container header-inner">' +
          '<a href="index.html" class="logo"><span class="logo-mark">' + this.logoSVG() + '</span>TEIA</a>' +
          '<nav class="main-nav">' +
            navLink('index.html', 'Início', 'index') +
            navLink('explorar.html', 'Explorar', 'explorar') +
            navLink('cursos.html', 'Cursos', 'cursos') +
            navLink('comunidade.html', 'Comunidade', 'comunidade') +
            (user ? navLink('inicio.html', 'Meu painel', 'inicio') : '') +
          '</nav>' +
          '<div class="header-actions">' +
            authArea +
            '<button class="menu-toggle" data-menu-toggle aria-label="Abrir menu">' + this.iconMenu() + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="mobile-nav" id="mobileNav"><div class="container">' +
          navLink('index.html', 'Início', 'index') +
          navLink('explorar.html', 'Explorar', 'explorar') +
          navLink('cursos.html', 'Cursos', 'cursos') +
          navLink('comunidade.html', 'Comunidade', 'comunidade') +
          (user ? navLink('inicio.html', 'Meu painel', 'inicio') : '') +
          (user
            ? '<a href="cofre-talentos.html">Cofre de talentos</a>' +
              '<a href="propostas.html">Propostas</a>' +
              '<a href="criar-curso.html">Criar curso</a>' +
              '<a href="perfil.html">Meu perfil</a>' +
              '<a href="#" data-logout>Sair</a>'
            : '<a href="login.html">Entrar</a><a href="cadastro.html">Criar conta</a>') +
        '</div></div>' +
      '</header>';

    host.querySelectorAll('[data-logout]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        Auth.logout();
        location.href = 'index.html';
      });
    });

    const toggle = host.querySelector('[data-menu-toggle]');
    const mobileNav = host.querySelector('#mobileNav');
    if (toggle && mobileNav) {
      toggle.addEventListener('click', () => {
        mobileNav.classList.toggle('open');
      });
    }
  },

  iconMenu() {
    return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>';
  },

  iconVault() {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="12" r="3.5"/><line x1="12" y1="12" x2="17" y2="12"/></svg>';
  },

  iconMail() {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3,7 12,13 21,7"/></svg>';
  },

  renderFooter() {
    const host = document.getElementById('site-footer');
    if (!host) return;
    host.innerHTML =
      '<footer class="site-footer"><div class="container">' +
        '<div class="footer-grid">' +
          '<div>' +
            '<div class="footer-logo"><span class="logo-mark">' + this.logoSVG() + '</span>TEIA</div>' +
            '<p>Plataforma de troca de conhecimentos criada para conectar pessoas que ensinam e aprendem umas com as outras.</p>' +
          '</div>' +
          '<div><h4>Navegar</h4>' +
            '<a href="index.html">Início</a><a href="explorar.html">Explorar</a>' +
            '<a href="cursos.html">Cursos</a><a href="comunidade.html">Comunidade</a>' +
          '</div>' +
          '<div><h4>Minha conta</h4>' +
            '<a href="login.html">Entrar</a><a href="cadastro.html">Criar conta</a>' +
            '<a href="inicio.html">Meu painel</a><a href="perfil.html">Meu perfil</a>' +
          '</div>' +
          '<div><h4>Sobre</h4>' +
            '<p>Projeto escolar demonstrativo. Nenhum pagamento ou dado real é processado.</p>' +
            '<p class="small">Fotografias: Unsplash (uso público).</p>' +
          '</div>' +
        '</div>' +
        '<div class="footer-bottom">' +
          '<span>© ' + new Date().getFullYear() + ' TEIA — Projeto escolar de demonstração.</span>' +
          '<span>Feito com HTML, CSS e JavaScript puro.</span>' +
        '</div>' +
      '</div></footer>';
  },

  openModal(html) {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = '<div class="modal">' + html + '</div>';
    document.body.appendChild(backdrop);

    function close() { backdrop.remove(); }

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });
    backdrop.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', close);
    });

    return { backdrop, close };
  },

  openProposalModal(toUserId) {
    const user = Auth.current();
    if (!user) {
      this.toast('Você precisa entrar para enviar propostas.', 'erro');
      return;
    }
    if (toUserId === user.id) {
      this.toast('Você não pode enviar proposta para si mesmo.', 'erro');
      return;
    }

    const destinatario = DB.read(DB.KEYS.users).find((u) => u.id === toUserId);
    if (!destinatario) return;

    const meusTalentos = DB.read(DB.KEYS.talents).filter((t) => t.userId === user.id);
    const opcoes = meusTalentos.length
      ? meusTalentos.map((t) => '<option value="' + this.escapeHTML(t.nome) + '">' + this.escapeHTML(t.nome) + '</option>').join('')
      : '<option value="">(Cadastre um talento no cofre primeiro)</option>';

    const modal = this.openModal(
      '<div class="modal-head"><div><h2>Enviar proposta de troca</h2>' +
        '<p class="muted small">Para ' + this.escapeHTML(destinatario.nome) + '</p></div>' +
        '<button class="modal-close" data-close aria-label="Fechar">×</button></div>' +
      '<div class="alert alert-info small">Esta é uma proposta demonstrativa. Nada será cobrado ou enviado de verdade.</div>' +
      '<form id="formProposta" class="stack">' +
        '<div class="field"><label class="label">O que você oferece <span class="req">*</span></label>' +
          '<select class="select" id="propostaOferece" required>' + opcoes + '</select></div>' +
        '<div class="field"><label class="label">O que você busca <span class="req">*</span></label>' +
          '<input class="input" id="propostaBusca" placeholder="Ex.: Aulas de espanhol" required></div>' +
        '<div class="field"><label class="label">Mensagem</label>' +
          '<textarea class="textarea" id="propostaMensagem" placeholder="Conte um pouco sobre a sua ideia de troca..."></textarea></div>' +
        '<div class="field-error" id="propostaErro"></div>' +
        '<button type="submit" class="btn btn-primary btn-block">Enviar proposta</button>' +
      '</form>'
    );

    modal.backdrop.querySelector('#formProposta').addEventListener('submit', (e) => {
      e.preventDefault();
      const oferece = modal.backdrop.querySelector('#propostaOferece').value.trim();
      const busca = modal.backdrop.querySelector('#propostaBusca').value.trim();
      const mensagem = modal.backdrop.querySelector('#propostaMensagem').value.trim();
      const erro = modal.backdrop.querySelector('#propostaErro');

      if (!oferece || !busca) {
        erro.textContent = 'Preencha o que oferece e o que busca.';
        return;
      }

      const proposals = DB.read(DB.KEYS.proposals);
      proposals.push({
        id: DB.uid('p'),
        fromId: user.id,
        toId: toUserId,
        oferece: oferece,
        busca: busca,
        mensagem: mensagem,
        status: 'pendente',
        historico: [{ status: 'pendente', data: new Date().toISOString() }],
        criadoEm: new Date().toISOString()
      });
      DB.write(DB.KEYS.proposals, proposals);
      modal.close();
      App.toast('Proposta enviada com sucesso!', 'sucesso');
    });
  },

  init() {
    this.renderHeader();
    this.renderFooter();
  }
};

document.addEventListener('DOMContentLoaded', function () {
  App.init();
});