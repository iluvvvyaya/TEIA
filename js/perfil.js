document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.requireLogin()) return;

  const user = Auth.current();
  const params = new URLSearchParams(location.search);
  const alvoId = params.get('u') || user.id;
  const users = DB.read(DB.KEYS.users);
  const alvo = users.find((u) => u.id === alvoId);

  if (!alvo) {
    document.getElementById('perfilConteudo').innerHTML =
      `<div class="empty mt-4"><h3>Perfil não encontrado</h3><a class="btn btn-primary mt-3" href="inicio.html">Voltar ao painel</a></div>`;
    return;
  }

  const ehProprio = alvo.id === user.id;
  const courses = DB.read(DB.KEYS.courses);
  const talents = DB.read(DB.KEYS.talents).filter((t) => t.userId === alvo.id);
  const proposals = DB.read(DB.KEYS.proposals);
  const cursosDoAlvo = courses.filter((c) => c.educadorId === alvo.id);
  const trocasConcluidas = proposals.filter(
    (p) => (p.toId === alvo.id || p.fromId === alvo.id) && p.status === 'concluida'
  );

  document.getElementById('perfilConteudo').innerHTML = `
    <section class="profile-head">
      ${App.avatarHTML(alvo, 'avatar-lg')}
      <div>
        <h1>${App.escapeHTML(alvo.nome)}</h1>
        <p class="username">@${App.escapeHTML(alvo.usuario)} · ${App.escapeHTML(traduzTipo(alvo.tipo))}</p>
        <p class="muted" style="margin:0.6rem 0 0; max-width:56ch;">${App.escapeHTML(alvo.bio || 'Sem apresentação ainda.')}</p>
        <div class="chips mt-2">
          ${alvo.interesses.map((i) => `<span class="chip">${App.escapeHTML(i)}</span>`).join('')}
        </div>
      </div>
      <div>
        ${ehProprio
          ? `<button class="btn btn-outline" id="btnEditarPerfil">Editar perfil</button>`
          : `<button class="btn btn-primary" id="btnProporPerfil">Enviar proposta</button>`}
      </div>
    </section>

    <section class="section-tight">
      <div class="dash-grid">
        <div class="stack-lg">
          <div class="dash-card">
            <h3>Habilidades no cofre</h3>
            ${talents.length
              ? `<div class="grid grid-2">${talents.map((t) => `
                  <div class="card">
                    <span class="badge badge-petroleo">${App.escapeHTML(t.categoria)}</span>
                    <h4 style="font-family:var(--fonte-titulo); margin:0.5rem 0 0.3rem;">${App.escapeHTML(t.nome)}</h4>
                    <p class="small muted">${App.escapeHTML(t.descricao)}</p>
                    <p class="small"><strong>Oferece:</strong> ${App.escapeHTML(t.oferece)}</p>
                    <p class="small"><strong>Busca:</strong> ${App.escapeHTML(t.busca)}</p>
                  </div>`).join('')}</div>`
              : `<p class="muted small">Nenhum talento cadastrado ainda.</p>`}
          </div>

          <div class="dash-card">
            <h3>Cursos publicados</h3>
            ${cursosDoAlvo.length
              ? `<div class="stack">${cursosDoAlvo.map((c) => `
                  <a href="curso.html?id=${c.id}" class="dash-item" style="text-decoration:none; color:inherit;">
                    <img src="${c.imagem}" alt="" style="width:56px; height:56px; border-radius:8px; object-fit:cover;">
                    <div class="dash-item-body">
                      <h4>${App.escapeHTML(c.titulo)}</h4>
                      <p>${App.escapeHTML(c.categoria)} · ${App.priceLabel(c)}</p>
                    </div>
                  </a>`).join('')}</div>`
              : `<p class="muted small">Nenhum curso publicado.</p>`}
          </div>

          <div class="dash-card">
            <h3>Histórico de trocas</h3>
            ${trocasConcluidas.length
              ? `<ul class="timeline">${trocasConcluidas.map((t) => `<li>${App.formatDate(t.criadoEm)} — ${App.escapeHTML(t.oferece)} ⇄ ${App.escapeHTML(t.busca)}</li>`).join('')}</ul>`
              : `<p class="muted small">Ainda não há trocas concluídas.</p>`}
          </div>
        </div>

        <aside class="stack-lg">
          <div class="dash-card">
            <h3>Informações</h3>
            <div class="dash-list">
              <div class="dash-item"><div class="dash-item-body"><h4>Faixa etária</h4><p>${App.escapeHTML(alvo.faixa)}</p></div></div>
              <div class="dash-item"><div class="dash-item-body"><h4>Tipo</h4><p>${App.escapeHTML(traduzTipo(alvo.tipo))}</p></div></div>
              <div class="dash-item"><div class="dash-item-body"><h4>Na plataforma desde</h4><p>${App.formatDate(alvo.criadoEm)}</p></div></div>
              <div class="dash-item"><div class="dash-item-body"><h4>Trocas concluídas</h4><p>${trocasConcluidas.length}</p></div></div>
            </div>
          </div>

          <div class="dash-card">
            <h3>Disponibilidade</h3>
            ${talents.length
              ? `<ul class="stack small" style="list-style:none; padding:0; margin:0; gap:0.4rem;">${talents.map((t) => `<li><strong>${App.escapeHTML(t.nome)}:</strong> ${App.escapeHTML(t.disponibilidade || 'a combinar')}</li>`).join('')}</ul>`
              : `<p class="muted small">Não informada.</p>`}
          </div>
        </aside>
      </div>
    </section>
  `;

  const btnPropor = document.getElementById('btnProporPerfil');
  if (btnPropor) {
    btnPropor.addEventListener('click', () => App.openProposalModal(alvo.id));
  }

  const btnEditar = document.getElementById('btnEditarPerfil');
  if (btnEditar) {
    btnEditar.addEventListener('click', abrirEdicao);
  }

  function traduzTipo(tipo) {
    if (tipo === 'estudante') return 'estudante';
    if (tipo === 'educador') return 'educador(a)';
    return 'estudante e educador(a)';
  }

  function abrirEdicao() {
    const { backdrop, close } = App.openModal(`
      <div class="modal-head">
        <div>
          <h2>Editar perfil</h2>
          <p class="muted small">Atualize suas informações.</p>
        </div>
        <button class="modal-close" data-close>×</button>
      </div>
      <form id="formPerfil" class="stack">
        <div class="field">
          <label class="label">Nome</label>
          <input class="input" id="pNome" value="${App.escapeHTML(alvo.nome)}">
        </div>
        <div class="field">
          <label class="label">Usuário</label>
          <input class="input" id="pUsuario" value="${App.escapeHTML(alvo.usuario)}">
        </div>
        <div class="field">
          <label class="label">URL do avatar</label>
          <input class="input" id="pAvatar" value="${App.escapeHTML(alvo.avatar || '')}" placeholder="https://...">
        </div>
        <div class="field">
          <label class="label">Apresentação</label>
          <textarea class="textarea" id="pBio">${App.escapeHTML(alvo.bio || '')}</textarea>
        </div>
        <div class="field">
          <label class="label">Interesses (separados por vírgula)</label>
          <input class="input" id="pInteresses" value="${App.escapeHTML(alvo.interesses.join(', '))}">
        </div>
        <div class="field-error" id="pErro"></div>
        <button type="submit" class="btn btn-primary btn-block">Salvar</button>
      </form>
    `);

    backdrop.querySelector('#formPerfil').addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = backdrop.querySelector('#pNome').value.trim();
      const usuario = backdrop.querySelector('#pUsuario').value.trim().toLowerCase();
      const avatar = backdrop.querySelector('#pAvatar').value.trim();
      const bio = backdrop.querySelector('#pBio').value.trim();
      const interesses = backdrop.querySelector('#pInteresses').value.split(',').map((s) => s.trim()).filter(Boolean);
      const erro = backdrop.querySelector('#pErro');

      if (nome.length < 3) { erro.textContent = 'Nome muito curto.'; return; }
      if (!/^[a-z0-9_.]{3,20}$/.test(usuario)) { erro.textContent = 'Usuário inválido.'; return; }

      const outros = DB.read(DB.KEYS.users);
      if (outros.some((u) => u.id !== alvo.id && u.usuario === usuario)) {
        erro.textContent = 'Este nome de usuário já está em uso.';
        return;
      }

      App.updateUser(alvo.id, { nome, usuario, avatar, bio, interesses });
      close();
      App.toast('Perfil atualizado.', 'sucesso');
      setTimeout(() => location.reload(), 500);
    });
  }
});