document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.requireLogin()) return;

  const user = Auth.current();
  const form = document.getElementById('formPost');
  const feed = document.getElementById('feedPosts');

  const TIPO_LABEL = {
    experiencia: 'Experiência',
    projeto: 'Projeto colaborativo',
    desafio: 'Desafio',
    grupo: 'Grupo de interesse'
  };

  function render() {
    const posts = DB.read(DB.KEYS.posts).sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm));
    const users = DB.read(DB.KEYS.users);

    if (!posts.length) {
      feed.innerHTML = `<div class="empty"><h3>Nenhuma publicação ainda</h3><p>Seja a primeira pessoa a compartilhar algo.</p></div>`;
      return;
    }

    feed.innerHTML = posts.map((p) => {
      const autor = users.find((u) => u.id === p.userId);
      const curtidas = p.curtidas || [];
      const curtiu = curtidas.includes(user.id);
      const ehAutor = p.userId === user.id;
      const comentarios = p.comentarios || [];

      return `
        <article class="post" data-post="${p.id}">
          <div class="post-head">
            ${App.avatarHTML(autor, 'avatar-md')}
            <div class="meta">
              <strong>${App.escapeHTML(autor ? autor.nome : 'Usuário')}</strong>
              <small>@${App.escapeHTML(autor ? autor.usuario : '')} · ${App.formatDate(p.criadoEm)}</small>
            </div>
            <span class="badge badge-petroleo">${TIPO_LABEL[p.tipo] || p.tipo}</span>
            ${ehAutor ? `<button class="modal-close" data-excluir-post="${p.id}" title="Excluir">×</button>` : ''}
          </div>
          <h3>${App.escapeHTML(p.titulo)}</h3>
          <p class="body">${App.escapeHTML(p.texto)}</p>
          ${p.imagem ? `<figure><img src="${App.escapeHTML(p.imagem)}" alt=""></figure>` : ''}

          <div class="post-actions">
            <button class="post-action ${curtiu ? 'liked' : ''}" data-curtir="${p.id}">♥ ${curtidas.length}</button>
            <span class="post-action">💬 ${comentarios.length}</span>
          </div>

          <div class="comments">
            ${comentarios.map((c) => {
              const cu = users.find((u) => u.id === c.userId);
              return `<div class="comment">
                ${App.avatarHTML(cu, 'avatar-sm')}
                <div class="comment-body">
                  <strong>${App.escapeHTML(cu ? cu.nome : 'Usuário')}</strong>
                  <span>${App.escapeHTML(c.texto)}</span>
                </div>
              </div>`;
            }).join('')}
            <form class="comment-form" data-comentar="${p.id}">
              <input class="input" placeholder="Escreva um comentário..." required>
              <button class="btn btn-outline btn-sm" type="submit">Enviar</button>
            </form>
          </div>
        </article>
      `;
    }).join('');

    attachEvents();
  }

  function attachEvents() {
    feed.querySelectorAll('[data-curtir]').forEach((b) => {
      b.addEventListener('click', () => curtir(b.dataset.curtir));
    });
    feed.querySelectorAll('[data-excluir-post]').forEach((b) => {
      b.addEventListener('click', () => excluirPost(b.dataset.excluirPost));
    });
    feed.querySelectorAll('[data-comentar]').forEach((formEl) => {
      formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = formEl.querySelector('input');
        const texto = input.value.trim();
        if (!texto) return;
        comentar(formEl.dataset.comentar, texto);
      });
    });
  }

  function curtir(postId) {
    const posts = DB.read(DB.KEYS.posts);
    const idx = posts.findIndex((p) => p.id === postId);
    if (idx === -1) return;
    posts[idx].curtidas = posts[idx].curtidas || [];
    const i = posts[idx].curtidas.indexOf(user.id);
    if (i === -1) posts[idx].curtidas.push(user.id);
    else posts[idx].curtidas.splice(i, 1);
    DB.write(DB.KEYS.posts, posts);
    render();
  }

  function comentar(postId, texto) {
    const posts = DB.read(DB.KEYS.posts);
    const idx = posts.findIndex((p) => p.id === postId);
    if (idx === -1) return;
    posts[idx].comentarios = posts[idx].comentarios || [];
    posts[idx].comentarios.push({
      id: DB.uid('c'),
      userId: user.id,
      texto,
      criadoEm: new Date().toISOString()
    });
    DB.write(DB.KEYS.posts, posts);
    render();
  }

  function excluirPost(postId) {
    const { backdrop, close } = App.openModal(`
      <div class="modal-head">
        <h2>Excluir publicação?</h2>
        <button class="modal-close" data-close>×</button>
      </div>
      <p>Essa ação não pode ser desfeita.</p>
      <div class="flex mt-3">
        <button class="btn btn-outline btn-block" data-close>Cancelar</button>
        <button class="btn btn-danger btn-block" id="confirmaExcluir">Excluir</button>
      </div>
    `);
    backdrop.querySelector('#confirmaExcluir').addEventListener('click', () => {
      const posts = DB.read(DB.KEYS.posts).filter((p) => p.id !== postId);
      DB.write(DB.KEYS.posts, posts);
      close();
      render();
      App.toast('Publicação excluída.', 'sucesso');
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const tipo = document.getElementById('postTipo').value;
    const titulo = document.getElementById('postTitulo').value.trim();
    const texto = document.getElementById('postTexto').value.trim();
    const imagem = document.getElementById('postImagem').value.trim();
    const erro = document.getElementById('postErro');

    if (!titulo || !texto) {
      erro.textContent = 'Preencha título e texto.';
      return;
    }
    erro.textContent = '';

    const posts = DB.read(DB.KEYS.posts);
    posts.unshift({
      id: DB.uid('p'),
      userId: user.id,
      tipo,
      titulo,
      texto,
      imagem,
      curtidas: [],
      comentarios: [],
      criadoEm: new Date().toISOString()
    });
    DB.write(DB.KEYS.posts, posts);
    form.reset();
    render();
    App.toast('Publicação criada.', 'sucesso');
  });

  render();
});