document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.requireLogin()) return;

  const user = Auth.current();
  if (!user) return;

  const users = DB.read(DB.KEYS.users);
  const courses = DB.read(DB.KEYS.courses);
  const talents = DB.read(DB.KEYS.talents);
  const proposals = DB.read(DB.KEYS.proposals);

  const hora = new Date().getHours();
  const periodo = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
  document.getElementById('saudacao').textContent = `${periodo}, ${user.nome.split(' ')[0]}!`;
  document.getElementById('resumoPerfil').textContent =
    `Você é ${traduzTipo(user.tipo)}. Interesses: ${user.interesses.join(', ') || 'nenhum selecionado'}.`;

  const meusTalentos = talents.filter((t) => t.userId === user.id);
  const recebidas = proposals.filter((p) => p.toId === user.id);
  const enviadas = proposals.filter((p) => p.fromId === user.id);
  const pendentes = recebidas.filter((p) => p.status === 'pendente');

  document.getElementById('statsRow').innerHTML = `
    <div class="stat"><span class="num">${user.cursosInscritos.length}</span><span class="label-stat">Cursos inscritos</span></div>
    <div class="stat"><span class="num">${meusTalentos.length}</span><span class="label-stat">Talentos no cofre</span></div>
    <div class="stat"><span class="num">${pendentes.length}</span><span class="label-stat">Propostas pendentes</span></div>
    <div class="stat"><span class="num">${enviadas.length}</span><span class="label-stat">Propostas enviadas</span></div>
  `;

  const recomendados = courses
    .filter((c) => user.interesses.some((i) => c.categoria.toLowerCase() === i.toLowerCase()))
    .filter((c) => !user.cursosInscritos.some((i) => i.courseId === c.id))
    .slice(0, 4);

  const listaRec = recomendados.length ? recomendados : courses.slice(0, 4);
  document.getElementById('recomendacoes').innerHTML = listaRec.map((c) => {
    const educador = users.find((u) => u.id === c.educadorId);
    return `
      <a href="curso.html?id=${c.id}" class="dash-item" style="text-decoration:none; color:inherit;">
        <img src="${c.imagem}" alt="" style="width:56px; height:56px; border-radius:8px; object-fit:cover;">
        <div class="dash-item-body">
          <h4>${App.escapeHTML(c.titulo)}</h4>
          <p>${App.escapeHTML(c.categoria)} · ${App.escapeHTML(c.nivel)} · ${App.priceLabel(c)}</p>
          <p>${App.escapeHTML(educador ? educador.nome : '')}</p>
        </div>
      </a>
    `;
  }).join('');

  const atividades = [];

  user.cursosInscritos.forEach((insc) => {
    const curso = courses.find((c) => c.id === insc.courseId);
    if (curso) {
      atividades.push({
        data: insc.data || new Date().toISOString(),
        texto: `Você se inscreveu em <strong>${App.escapeHTML(curso.titulo)}</strong>.`
      });
    }
  });

  proposals.forEach((p) => {
    if (p.fromId === user.id || p.toId === user.id) {
      const outro = users.find((u) => u.id === (p.fromId === user.id ? p.toId : p.fromId));
      atividades.push({
        data: p.criadoEm,
        texto: `Proposta com <strong>${App.escapeHTML(outro ? outro.nome : 'alguém')}</strong> — status: ${p.status}.`
      });
    }
  });

  atividades.sort((a, b) => new Date(b.data) - new Date(a.data));

  document.getElementById('atividades').innerHTML = atividades.length
    ? atividades.slice(0, 6).map((a) => `
        <div class="dash-item">
          <div class="dash-item-body">
            <p style="white-space:normal; color:var(--tinta); font-size:0.88rem;">${a.texto}</p>
            <p class="small">${App.formatDate(a.data)}</p>
          </div>
        </div>
      `).join('')
    : `<p class="muted small">Nenhuma atividade ainda. Explore cursos e envie propostas para começar.</p>`;

  const outrosTalentos = talents.filter((t) => t.userId !== user.id).slice(0, 4);
  document.getElementById('talentosDestaque').innerHTML = outrosTalentos.length
    ? outrosTalentos.map((t) => {
        const dono = users.find((u) => u.id === t.userId);
        return `
          <div class="dash-item">
            ${App.avatarHTML(dono, 'avatar-sm')}
            <div class="dash-item-body">
              <h4>${App.escapeHTML(t.nome)}</h4>
              <p>${App.escapeHTML(dono ? dono.nome : '')} · ${App.escapeHTML(t.categoria)}</p>
            </div>
          </div>
        `;
      }).join('')
    : `<p class="muted small">Nenhum talento cadastrado ainda.</p>`;

  const recebidasTop = recebidas.slice(0, 3);
  document.getElementById('propostasRecebidas').innerHTML = recebidasTop.length
    ? recebidasTop.map((p) => {
        const from = users.find((u) => u.id === p.fromId);
        return `
          <div class="dash-item">
            ${App.avatarHTML(from, 'avatar-sm')}
            <div class="dash-item-body">
              <h4>${App.escapeHTML(from ? from.nome : 'Alguém')}</h4>
              <p>Oferece: ${App.escapeHTML(p.oferece)}</p>
              <p>Busca: ${App.escapeHTML(p.busca)}</p>
            </div>
            <span class="badge ${statusBadge(p.status)}">${p.status}</span>
          </div>
        `;
      }).join('')
    : `<p class="muted small">Nenhuma proposta recebida ainda.</p>`;

  const parecidas = users
    .filter((u) => u.id !== user.id)
    .map((u) => ({
      user: u,
      comuns: u.interesses.filter((i) =>
        user.interesses.some((j) => j.toLowerCase() === i.toLowerCase())
      )
    }))
    .filter((p) => p.comuns.length > 0)
    .slice(0, 3);

  document.getElementById('pessoasParecidas').innerHTML = parecidas.length
    ? parecidas.map((p) => `
        <div class="dash-item">
          ${App.avatarHTML(p.user, 'avatar-sm')}
          <div class="dash-item-body">
            <h4>${App.escapeHTML(p.user.nome)}</h4>
            <p>${p.comuns.map(App.escapeHTML).join(', ')}</p>
          </div>
          <a href="perfil.html?u=${p.user.id}" class="btn btn-ghost btn-sm">Ver</a>
        </div>
      `).join('')
    : `<p class="muted small">Ainda não encontramos pessoas com interesses parecidos.</p>`;

  function traduzTipo(tipo) {
    if (tipo === 'estudante') return 'estudante';
    if (tipo === 'educador') return 'educador(a)';
    return 'estudante e educador(a)';
  }

  function statusBadge(status) {
    if (status === 'aceita' || status === 'concluida') return 'badge-sucesso';
    if (status === 'recusada') return 'badge-erro';
    if (status === 'negociando') return 'badge-aviso';
    return 'badge-petroleo';
  }
});