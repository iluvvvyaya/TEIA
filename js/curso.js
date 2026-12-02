document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const host = document.getElementById('cursoConteudo');

  const courses = DB.read(DB.KEYS.courses);
  const users = DB.read(DB.KEYS.users);
  const curso = courses.find((c) => c.id === id);

  if (!curso) {
    host.innerHTML = `
      <div class="empty mt-4">
        <h3>Curso não encontrado</h3>
        <p>O curso que você procura não está disponível.</p>
        <a href="cursos.html" class="btn btn-primary mt-3">Voltar para o catálogo</a>
      </div>
    `;
    return;
  }

  const educador = users.find((u) => u.id === curso.educadorId);
  const user = Auth.current();
  const jaInscrito = user
    ? user.cursosInscritos.some((i) => i.courseId === curso.id)
    : false;
  const inscricao = user
    ? user.cursosInscritos.find((i) => i.courseId === curso.id)
    : null;

  const modulosHTML = curso.conteudoModulos
    .map((m, i) => `
      <li class="module-item">
        <span class="num">${String(i + 1).padStart(2, '0')}</span>
        <span>${App.escapeHTML(m)}</span>
      </li>
    `).join('');

  let acaoHTML = '';
  if (!user) {
    acaoHTML = `<a href="login.html?redirect=${encodeURIComponent('curso.html?id=' + curso.id)}" class="btn btn-primary btn-block">Entrar para se inscrever</a>`;
  } else if (!jaInscrito) {
    acaoHTML = `<button class="btn btn-primary btn-block" id="btnInscrever">Quero me inscrever</button>`;
  } else if (inscricao.status === 'concluido') {
    acaoHTML = `<button class="btn btn-terracota btn-block" id="btnCertificado">Ver certificado</button>
                <p class="small muted mt-2 center">Curso concluído em ${App.formatDate(inscricao.dataConclusao)}.</p>`;
  } else {
    acaoHTML = `<button class="btn btn-outline btn-block" id="btnConcluir">Marcar como concluído</button>
                <p class="small muted mt-2 center">Você já está inscrito neste curso.</p>`;
  }

  host.innerHTML = `
    <section class="course-hero">
      <div>
        <span class="badge badge-petroleo">${App.escapeHTML(curso.categoria)}</span>
        <span class="badge">${App.escapeHTML(curso.nivel)}</span>
        <span class="badge badge-salvia">${App.escapeHTML(curso.modalidade)}</span>
        <h1 class="mt-2">${App.escapeHTML(curso.titulo)}</h1>
        <p class="lead">${App.escapeHTML(curso.descricaoCurta)}</p>

        <div class="course-meta">
          <div><span class="label-meta">Educador</span><strong>${App.escapeHTML(educador ? educador.nome : '')}</strong></div>
          <div><span class="label-meta">Duração</span><strong>${App.escapeHTML(curso.duracao)}</strong></div>
          <div><span class="label-meta">Módulos</span><strong>${curso.modulos}</strong></div>
          <div><span class="label-meta">Condição</span><strong>${App.priceLabel(curso)}</strong></div>
        </div>

        ${acaoHTML}

        <p class="small muted mt-3">
          ${curso.tipo === 'pago'
            ? 'Pagamento demonstrativo. Nenhum valor real será cobrado.'
            : curso.tipo === 'troca'
              ? 'Troca: ' + App.escapeHTML(curso.troca)
              : 'Curso gratuito.'}
        </p>
      </div>
      <figure><img src="${curso.imagem}" alt="${App.escapeHTML(curso.titulo)}"></figure>
    </section>

    <section class="section-tight">
      <div class="split">
        <div>
          <h2>Sobre o curso</h2>
          <p>${App.escapeHTML(curso.descricaoCompleta)}</p>

          <h3 class="mt-3">Materiais necessários</h3>
          <p>${App.escapeHTML(curso.materiais)}</p>

          <h3 class="mt-3">Atividades</h3>
          <p>${App.escapeHTML(curso.atividades)}</p>

          <h3 class="mt-3">Certificado</h3>
          <p>${curso.certificado
            ? 'Este curso oferece certificado demonstrativo de conclusão.'
            : 'Este curso não oferece certificado.'}</p>
        </div>
        <div>
          <h2>Conteúdo dos módulos</h2>
          <ul class="module-list">${modulosHTML}</ul>
        </div>
      </div>
    </section>
  `;

  const btnInscrever = document.getElementById('btnInscrever');
  if (btnInscrever) {
    btnInscrever.addEventListener('click', () => {
      confirmarInscricao();
    });
  }

  const btnConcluir = document.getElementById('btnConcluir');
  if (btnConcluir) {
    btnConcluir.addEventListener('click', () => {
      concluir();
    });
  }

  const btnCertificado = document.getElementById('btnCertificado');
  if (btnCertificado) {
    btnCertificado.addEventListener('click', () => {
      abrirCertificado();
    });
  }

  function confirmarInscricao() {
    const rotulo = curso.tipo === 'pago'
      ? `Confirmar inscrição demonstrativa no valor de ${App.priceLabel(curso)}?`
      : curso.tipo === 'troca'
        ? 'Confirmar proposta de troca para este curso?'
        : 'Confirmar inscrição gratuita neste curso?';

    const { backdrop, close } = App.openModal(`
      <div class="modal-head">
        <div>
          <h2>Confirmar inscrição</h2>
          <p class="muted small">${App.escapeHTML(curso.titulo)}</p>
        </div>
        <button class="modal-close" data-close>×</button>
      </div>
      <div class="alert alert-warning small">
        Esta é uma simulação. Nenhum pagamento ou cobrança real será feita.
      </div>
      <p>${rotulo}</p>
      <div class="flex mt-3">
        <button class="btn btn-outline btn-block" data-close>Cancelar</button>
        <button class="btn btn-primary btn-block" id="confirmar">Confirmar</button>
      </div>
    `);

    backdrop.querySelector('#confirmar').addEventListener('click', () => {
      const usersAtualizados = DB.read(DB.KEYS.users);
      const u = usersAtualizados.find((x) => x.id === user.id);
      if (!u) return;
      u.cursosInscritos = u.cursosInscritos || [];
      u.cursosInscritos.push({
        courseId: curso.id,
        status: 'andamento',
        data: new Date().toISOString()
      });
      DB.write(DB.KEYS.users, usersAtualizados);
      close();
      App.toast('Inscrição demonstrativa confirmada!', 'sucesso');
      setTimeout(() => location.reload(), 700);
    });
  }

  function concluir() {
    const usersAtualizados = DB.read(DB.KEYS.users);
    const u = usersAtualizados.find((x) => x.id === user.id);
    if (!u) return;
    const insc = u.cursosInscritos.find((i) => i.courseId === curso.id);
    if (!insc) return;
    insc.status = 'concluido';
    insc.dataConclusao = new Date().toISOString();
    DB.write(DB.KEYS.users, usersAtualizados);
    App.toast('Curso concluído! Você pode ver o certificado.', 'sucesso');
    setTimeout(() => location.reload(), 700);
  }

  function abrirCertificado() {
    const { backdrop } = App.openModal(`
      <div class="modal-head">
        <div>
          <h2>Certificado demonstrativo</h2>
          <p class="muted small">${App.escapeHTML(curso.titulo)}</p>
        </div>
        <button class="modal-close" data-close>×</button>
      </div>
      <div class="certificate">
        <span class="eyebrow">TEIA — Plataforma de troca de conhecimentos</span>
        <h2>Certificado de Conclusão</h2>
        <p class="small">Certificamos que</p>
        <p class="name">${App.escapeHTML(user.nome)}</p>
        <p>concluiu o curso <strong>${App.escapeHTML(curso.titulo)}</strong>, oferecido por <strong>${App.escapeHTML(educador ? educador.nome : '')}</strong>, com carga de <strong>${App.escapeHTML(curso.duracao)}</strong>.</p>
        <p class="small muted mt-3">Este certificado é demonstrativo, gerado localmente, e não possui validade oficial.</p>
      </div>
    `);
    backdrop.querySelector('[data-close]').addEventListener('click', () => backdrop.remove());
  }
});