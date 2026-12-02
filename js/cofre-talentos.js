document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.requireLogin()) return;

  const user = Auth.current();
  const lista = document.getElementById('listaTalentos');
  const contador = document.getElementById('contadorTalentos');
  const btnNovo = document.getElementById('btnNovoTalento');

  function meusTalentos() {
    return DB.read(DB.KEYS.talents).filter((t) => t.userId === user.id);
  }

  function render() {
    const talentos = meusTalentos();
    contador.textContent = `${talentos.length} talento(s) no seu cofre.`;

    if (!talentos.length) {
      lista.innerHTML = `<div class="empty" style="grid-column: 1 / -1;">
        <h3>Seu cofre está vazio</h3>
        <p>Cadastre o primeiro talento para começar a trocar conhecimentos.</p>
      </div>`;
      return;
    }

    lista.innerHTML = talentos.map((t) => `
      <article class="card">
        <div class="between" style="margin-bottom:0.6rem;">
          <span class="badge badge-petroleo">${App.escapeHTML(t.categoria)}</span>
          <span class="badge">${App.escapeHTML(t.nivel)}</span>
        </div>
        <h3 style="margin:0 0 0.4rem; font-size:1.15rem;">${App.escapeHTML(t.nome)}</h3>
        <p class="muted small" style="margin-bottom:0.8rem;">${App.escapeHTML(t.descricao)}</p>
        <div class="troca small" style="display:grid; gap:0.3rem; padding:0.7rem 0; border-top:1px solid var(--linha); border-bottom:1px solid var(--linha);">
          <span><strong>Oferece:</strong> ${App.escapeHTML(t.oferece)}</span>
          <span><strong>Busca:</strong> ${App.escapeHTML(t.busca)}</span>
          <span><strong>Modalidade:</strong> ${App.escapeHTML(t.modalidade)} · <strong>Disponibilidade:</strong> ${App.escapeHTML(t.disponibilidade)}</span>
        </div>
        <div class="flex mt-2">
          <button class="btn btn-outline btn-sm btn-block" data-editar="${t.id}">Editar</button>
          <button class="btn btn-danger btn-sm btn-block" data-excluir="${t.id}">Excluir</button>
        </div>
      </article>
    `).join('');

    lista.querySelectorAll('[data-editar]').forEach((b) =>
      b.addEventListener('click', () => abrirFormulario(b.dataset.editar))
    );
    lista.querySelectorAll('[data-excluir]').forEach((b) =>
      b.addEventListener('click', () => excluir(b.dataset.excluir))
    );
  }

  function abrirFormulario(id = null) {
    const talentos = DB.read(DB.KEYS.talents);
    const talento = id ? talentos.find((t) => t.id === id) : null;

    const { backdrop, close } = App.openModal(`
      <div class="modal-head">
        <div>
          <h2>${talento ? 'Editar talento' : 'Novo talento'}</h2>
          <p class="muted small">${talento ? 'Atualize as informações.' : 'Conte o que você pode ensinar.'}</p>
        </div>
        <button class="modal-close" data-close>×</button>
      </div>
      <form id="formTalento" class="stack">
        <div class="field">
          <label class="label">Nome do talento <span class="req">*</span></label>
          <input class="input" id="tNome" value="${talento ? App.escapeHTML(talento.nome) : ''}">
        </div>
        <div class="field">
          <label class="label">Categoria <span class="req">*</span></label>
          <select class="select" id="tCategoria">
            ${['Fotografia','Desenho','Programação','Idiomas','Escrita','Culinária','Música','Design','Comunicação','Artesanato']
              .map((c) => `<option ${talento && talento.categoria === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="label">Descrição <span class="req">*</span></label>
          <textarea class="textarea" id="tDescricao">${talento ? App.escapeHTML(talento.descricao) : ''}</textarea>
        </div>
        <div class="field">
          <label class="label">Nível <span class="req">*</span></label>
          <select class="select" id="tNivel">
            ${['Iniciante','Intermediário','Avançado']
              .map((n) => `<option ${talento && talento.nivel === n ? 'selected' : ''}>${n}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="label">Experiência</label>
          <input class="input" id="tExperiencia" value="${talento ? App.escapeHTML(talento.experiencia) : ''}" placeholder="Ex.: 5 anos ensinando">
        </div>
        <div class="field">
          <label class="label">Modalidade <span class="req">*</span></label>
          <select class="select" id="tModalidade">
            ${['Online','Presencial','Híbrido']
              .map((m) => `<option ${talento && talento.modalidade === m ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="label">Disponibilidade</label>
          <input class="input" id="tDisponibilidade" value="${talento ? App.escapeHTML(talento.disponibilidade) : ''}" placeholder="Ex.: Terças e quintas à noite">
        </div>
        <div class="field">
          <label class="label">O que você oferece <span class="req">*</span></label>
          <input class="input" id="tOferece" value="${talento ? App.escapeHTML(talento.oferece) : ''}">
        </div>
        <div class="field">
          <label class="label">O que deseja receber <span class="req">*</span></label>
          <input class="input" id="tBusca" value="${talento ? App.escapeHTML(talento.busca) : ''}">
        </div>
        <div class="field-error" id="tErro"></div>
        <button type="submit" class="btn btn-primary btn-block">${talento ? 'Salvar alterações' : 'Cadastrar talento'}</button>
      </form>
    `);

    backdrop.querySelector('#formTalento').addEventListener('submit', (event) => {
      event.preventDefault();
      const dados = {
        nome: backdrop.querySelector('#tNome').value.trim(),
        categoria: backdrop.querySelector('#tCategoria').value,
        descricao: backdrop.querySelector('#tDescricao').value.trim(),
        nivel: backdrop.querySelector('#tNivel').value,
        experiencia: backdrop.querySelector('#tExperiencia').value.trim(),
        modalidade: backdrop.querySelector('#tModalidade').value,
        disponibilidade: backdrop.querySelector('#tDisponibilidade').value.trim(),
        oferece: backdrop.querySelector('#tOferece').value.trim(),
        busca: backdrop.querySelector('#tBusca').value.trim()
      };

      const erroEl = backdrop.querySelector('#tErro');
      if (!dados.nome || !dados.descricao || !dados.oferece || !dados.busca) {
        erroEl.textContent = 'Preencha todos os campos obrigatórios.';
        return;
      }

      const all = DB.read(DB.KEYS.talents);
      if (talento) {
        const idx = all.findIndex((t) => t.id === talento.id);
        all[idx] = Object.assign({}, all[idx], dados);
      } else {
        all.push({
          id: DB.uid('t'),
          userId: user.id,
          criadoEm: new Date().toISOString(),
          ...dados
        });
      }
      DB.write(DB.KEYS.talents, all);
      close();
      render();
      App.toast(talento ? 'Talento atualizado.' : 'Talento cadastrado.', 'sucesso');
    });
  }

  function excluir(id) {
    const { backdrop, close } = App.openModal(`
      <div class="modal-head">
        <h2>Excluir talento?</h2>
        <button class="modal-close" data-close>×</button>
      </div>
      <p>Essa ação não pode ser desfeita.</p>
      <div class="flex mt-3">
        <button class="btn btn-outline btn-block" data-close>Cancelar</button>
        <button class="btn btn-danger btn-block" id="confirmarExcluir">Excluir</button>
      </div>
    `);
    backdrop.querySelector('#confirmarExcluir').addEventListener('click', () => {
      const all = DB.read(DB.KEYS.talents).filter((t) => t.id !== id);
      DB.write(DB.KEYS.talents, all);
      close();
      render();
      App.toast('Talento excluído.', 'sucesso');
    });
  }

  btnNovo.addEventListener('click', () => abrirFormulario());
  render();
});