document.addEventListener('DOMContentLoaded', () => {
  const talents = DB.read(DB.KEYS.talents);
  const users = DB.read(DB.KEYS.users);

  const buscaEl = document.getElementById('buscaExplorar');
  const selectCat = document.getElementById('filtroCategoria');
  const selNivel = document.getElementById('filtroNivel');
  const campoMod = document.getElementById('filtroModalidade');
  const btnLimpar = document.getElementById('limparExplorar');
  const grid = document.getElementById('talentosLista');
  const contador = document.getElementById('resultadoContagem');

  const categorias = [...new Set(talents.map((t) => t.categoria))].sort();
  categorias.forEach((c) => {
    const opt = document.createElement('option');
    opt.textContent = c;
    opt.value = c;
    selectCat.appendChild(opt);
  });

  function render() {
    const q = buscaEl.value.trim().toLowerCase();
    const cat = selectCat.value;
    const nivel = selNivel.value;
    const mod = campoMod.value;

    const filtrados = talents.filter((t) => {
      const dono = users.find((u) => u.id === t.userId);
      const texto = [
        t.nome, t.categoria, t.descricao, t.oferece, t.busca,
        dono ? dono.nome : '', dono ? dono.usuario : ''
      ].join(' ').toLowerCase();

      if (q && !texto.includes(q)) return false;
      if (cat && t.categoria !== cat) return false;
      if (nivel && t.nivel !== nivel) return false;
      if (mod && t.modalidade !== mod) return false;
      return true;
    });

    contador.textContent = filtrados.length + ' talento(s) encontrado(s).';

    if (!filtrados.length) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1;"><h3>Nenhum talento encontrado</h3><p>Tente ajustar os filtros ou limpar a busca.</p></div>';
      return;
    }

    let html = '';
    filtrados.forEach((t) => {
      const dono = users.find((u) => u.id === t.userId);
      html +=
        '<article class="user-card">' +
          '<div class="user-card-head">' + App.avatarHTML(dono, 'avatar-md') +
            '<div><h3>' + App.escapeHTML(dono ? dono.nome : 'Usuário') + '</h3>' +
            '<span class="muted">@' + App.escapeHTML(dono ? dono.usuario : '') + '</span></div>' +
          '</div>' +
          '<div>' +
            '<span class="badge badge-petroleo">' + App.escapeHTML(t.categoria) + '</span>' +
            '<span class="badge">' + App.escapeHTML(t.nivel) + '</span>' +
            '<span class="badge badge-salvia">' + App.escapeHTML(t.modalidade) + '</span>' +
          '</div>' +
          '<h4 style="margin:0; font-family: var(--fonte-titulo);">' + App.escapeHTML(t.nome) + '</h4>' +
          '<p class="bio">' + App.escapeHTML(t.descricao) + '</p>' +
          '<div class="troca">' +
            '<div><strong>Oferece:</strong> ' + App.escapeHTML(t.oferece) + '</div>' +
            '<div><strong>Busca:</strong> ' + App.escapeHTML(t.busca) + '</div>' +
          '</div>' +
          '<div class="user-card-actions">' +
            '<a href="perfil.html?u=' + t.userId + '" class="btn btn-outline btn-sm">Ver perfil</a>' +
            '<button class="btn btn-primary btn-sm" data-propor="' + t.userId + '">Propor troca</button>' +
          '</div>' +
        '</article>';
    });
    grid.innerHTML = html;

    grid.querySelectorAll('[data-propor]').forEach((btn) => {
      btn.addEventListener('click', function () {
        App.openProposalModal(this.dataset.propor);
      });
    });
  }

  [buscaEl, selectCat, selNivel, campoMod].forEach((el) => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  btnLimpar.addEventListener('click', () => {
    buscaEl.value = '';
    selectCat.value = '';
    selNivel.value = '';
    campoMod.value = '';
    render();
  });

  render();
});