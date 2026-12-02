document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.requireLogin()) return;

  const user = Auth.current();
  const tabs = document.querySelectorAll('#tabsPropostas .tab');
  const conteudo = document.getElementById('conteudoPropostas');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      render(tab.dataset.tab);
    });
  });

  function statusBadge(status) {
    if (status === 'aceita' || status === 'concluida') return 'badge-sucesso';
    if (status === 'recusada') return 'badge-erro';
    if (status === 'negociando') return 'badge-aviso';
    return 'badge-petroleo';
  }

  function todas() {
    return DB.read(DB.KEYS.proposals);
  }

  function cardProposta(p, lado) {
    const users = DB.read(DB.KEYS.users);
    const outroId = lado === 'recebida' ? p.fromId : p.toId;
    const outro = users.find((u) => u.id === outroId);

    const acoes = lado === 'recebida' && p.status === 'pendente'
      ? `<div class="flex mt-2">
          <button class="btn btn-primary btn-sm" data-aceitar="${p.id}">Aceitar</button>
          <button class="btn btn-outline btn-sm" data-negociar="${p.id}">Negociar</button>
          <button class="btn btn-danger btn-sm" data-recusar="${p.id}">Recusar</button>
        </div>`
      : p.status === 'aceita'
        ? `<div class="flex mt-2">
            <button class="btn btn-terracota btn-sm" data-concluir="${p.id}">Marcar como concluída</button>
          </div>`
        : '';

    return `
      <div class="proposal">
        <div class="proposal-head">
          <div class="flex" style="align-items:center;">
            ${App.avatarHTML(outro, 'avatar-md')}
            <div>
              <strong>${App.escapeHTML(outro ? outro.nome : 'Usuário')}</strong>
              <p class="small muted" style="margin:0;">@${App.escapeHTML(outro ? outro.usuario : '')} · ${App.formatDate(p.criadoEm)}</p>
            </div>
          </div>
          <span class="badge ${statusBadge(p.status)}">${p.status}</span>
        </div>

        <div class="proposal-trade">
          <div>
            <strong>Oferece</strong>
            <span>${App.escapeHTML(p.oferece)}</span>
          </div>
          <span class="arrow">⇄</span>
          <div>
            <strong>Busca</strong>
            <span>${App.escapeHTML(p.busca)}</span>
          </div>
        </div>

        ${p.mensagem ? `<p class="small muted" style="margin:0;">"${App.escapeHTML(p.mensagem)}"</p>` : ''}

        ${p.historico && p.historico.length > 1
          ? `<details class="small"><summary class="muted">Histórico</summary>
              <ul class="timeline mt-2">
                ${p.historico.map((h) => `<li>${App.formatDate(h.data)} — ${h.status}</li>`).join('')}
              </ul>
            </details>`
          : ''}

        ${acoes}
      </div>
    `;
  }

  function attachActions() {
    const procs = DB.read(DB.KEYS.proposals);

    conteudo.querySelectorAll('[data-aceitar]').forEach((b) => {
      b.addEventListener('click', () => atualizarStatus(b.dataset.aceitar, 'aceita'));
    });
    conteudo.querySelectorAll('[data-recusar]').forEach((b) => {
      b.addEventListener('click', () => atualizarStatus(b.dataset.recusar, 'recusada'));
    });
    conteudo.querySelectorAll('[data-negociar]').forEach((b) => {
      b.addEventListener('click', () => atualizarStatus(b.dataset.negociar, 'negociando'));
    });
    conteudo.querySelectorAll('[data-concluir]').forEach((b) => {
      b.addEventListener('click', () => atualizarStatus(b.dataset.concluir, 'concluida'));
    });
  }

  function atualizarStatus(id, novoStatus) {
    const props = DB.read(DB.KEYS.proposals);
    const idx = props.findIndex((p) => p.id === id);
    if (idx === -1) return;
    props[idx].status = novoStatus;
    props[idx].historico = props[idx].historico || [];
    props[idx].historico.push({ status: novoStatus, data: new Date().toISOString() });
    DB.write(DB.KEYS.proposals, props);
    App.toast('Status atualizado para "' + novoStatus + '".', 'sucesso');
    const tabAtiva = document.querySelector('#tabsPropostas .tab.active');
    render(tabAtiva ? tabAtiva.dataset.tab : 'recebidas');
  }

  function render(aba) {
    const props = todas();

    if (aba === 'recebidas') {
      const lista = props.filter((p) => p.toId === user.id).sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
      conteudo.innerHTML = lista.length
        ? `<div class="stack-lg">${lista.map((p) => cardProposta(p, 'recebida')).join('')}</div>`
        : `<div class="empty"><h3>Nenhuma proposta recebida</h3><p>Explore a plataforma e compartilhe seus talentos para receber propostas.</p></div>`;
      attachActions();
      return;
    }

    if (aba === 'enviadas') {
      const lista = props.filter((p) => p.fromId === user.id).sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
      conteudo.innerHTML = lista.length
        ? `<div class="stack-lg">${lista.map((p) => cardProposta(p, 'enviada')).join('')}</div>`
        : `<div class="empty"><h3>Nenhuma proposta enviada</h3><p>Envie sua primeira proposta explorando pessoas e talentos.</p></div>`;
      attachActions();
      return;
    }

    if (aba === 'historico') {
      const lista = props
        .filter((p) => (p.fromId === user.id || p.toId === user.id) && p.status !== 'pendente')
        .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
      conteudo.innerHTML = lista.length
        ? `<div class="stack-lg">${lista.map((p) => cardProposta(p, p.toId === user.id ? 'recebida' : 'enviada')).join('')}</div>`
        : `<div class="empty"><h3>Sem histórico</h3><p>As propostas com status diferentes de "pendente" aparecerão aqui.</p></div>`;
      attachActions();
      return;
    }

    if (aba === 'nova') {
      const users = DB.read(DB.KEYS.users).filter((u) => u.id !== user.id);
      conteudo.innerHTML = `
        <div class="card card-lg" style="max-width:640px;">
          <h2 style="font-size:1.3rem;">Enviar nova proposta</h2>
          <p class="muted small">Escolha a pessoa e descreva a troca que você propõe.</p>
          <form id="formNovaProposta" class="stack mt-2">
            <div class="field">
              <label class="label">Para quem <span class="req">*</span></label>
              <select class="select" id="npPara">
                <option value="">Selecione uma pessoa</option>
                ${users.map((u) => `<option value="${u.id}">${App.escapeHTML(u.nome)} (@${App.escapeHTML(u.usuario)})</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label class="label">O que você oferece <span class="req">*</span></label>
              <input class="input" id="npOferece" placeholder="Ex.: Aulas de violão para iniciantes">
            </div>
            <div class="field">
              <label class="label">O que você busca <span class="req">*</span></label>
              <input class="input" id="npBusca" placeholder="Ex.: Aulas de espanhol">
            </div>
            <div class="field">
              <label class="label">Mensagem</label>
              <textarea class="textarea" id="npMensagem"></textarea>
            </div>
            <div class="field-error" id="npErro"></div>
            <button type="submit" class="btn btn-primary btn-block">Enviar proposta</button>
          </form>
        </div>
      `;

      conteudo.querySelector('#formNovaProposta').addEventListener('submit', (e) => {
        e.preventDefault();
        const para = conteudo.querySelector('#npPara').value;
        const oferece = conteudo.querySelector('#npOferece').value.trim();
        const busca = conteudo.querySelector('#npBusca').value.trim();
        const mensagem = conteudo.querySelector('#npMensagem').value.trim();
        const erro = conteudo.querySelector('#npErro');

        if (!para || !oferece || !busca) {
          erro.textContent = 'Preencha todos os campos obrigatórios.';
          return;
        }

        const props2 = DB.read(DB.KEYS.proposals);
        props2.push({
          id: DB.uid('p'),
          fromId: user.id,
          toId: para,
          oferece,
          busca,
          mensagem,
          status: 'pendente',
          historico: [{ status: 'pendente', data: new Date().toISOString() }],
          criadoEm: new Date().toISOString()
        });
        DB.write(DB.KEYS.proposals, props2);
        App.toast('Proposta enviada.', 'sucesso');
        document.querySelector('#tabsPropostas .tab[data-tab="enviadas"]').click();
      });
      return;
    }
  }

  render('recebidas');
});