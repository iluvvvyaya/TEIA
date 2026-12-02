document.addEventListener('DOMContentLoaded', () => {
  const courses = DB.read(DB.KEYS.courses);
  const users = DB.read(DB.KEYS.users);

  const campoBusca = document.getElementById('buscaCursos');
  const filtroCat = document.getElementById('catCursos');
  const filtroNiv = document.getElementById('nivelCursos');
  const filtroMod = document.getElementById('modCursos');
  const btnReset = document.getElementById('limparCursos');
  const catalogo = document.getElementById('listaCursos');
  const infoResult = document.getElementById('contagemCursos');

  const categorias = [];
  courses.forEach((c) => {
    if (!categorias.includes(c.categoria)) categorias.push(c.categoria);
  });
  categorias.sort();

  categorias.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = c;
    opt.textContent = c;
    filtroCat.appendChild(opt);
  });

  function render() {
    const busca = campoBusca.value.trim().toLowerCase();
    const cat = filtroCat.value;
    const nivel = filtroNiv.value;
    const mod = filtroMod.value;

    const resultado = courses.filter((c) => {
      if (busca && !c.titulo.toLowerCase().includes(busca)) return false;
      if (cat && c.categoria !== cat) return false;
      if (nivel && c.nivel !== nivel) return false;
      if (mod && c.modalidade !== mod) return false;
      return true;
    });

    infoResult.textContent = resultado.length + ' curso(s) encontrado(s).';

    if (resultado.length === 0) {
      catalogo.innerHTML = '<div class="empty" style="grid-column:1/-1;"><h3>Nenhum curso encontrado</h3><p>Ajuste os filtros para ver outros cursos.</p></div>';
      return;
    }

    let saida = '';
    resultado.forEach((c) => {
      const professor = users.find((u) => u.id === c.educadorId);
      saida +=
        '<a href="curso.html?id=' + c.id + '" class="course-card">' +
          '<figure><img src="' + c.imagem + '" alt="' + App.escapeHTML(c.titulo) + '"></figure>' +
          '<div class="course-card-body">' +
            '<div class="course-card-top">' +
              '<span class="badge badge-petroleo">' + App.escapeHTML(c.categoria) + '</span>' +
              '<span class="badge">' + App.escapeHTML(c.nivel) + '</span>' +
            '</div>' +
            '<h3>' + App.escapeHTML(c.titulo) + '</h3>' +
            '<p class="desc">' + App.escapeHTML(c.descricaoCurta) + '</p>' +
            '<div class="course-card-meta">' +
              '<span>' + App.escapeHTML(professor ? professor.nome : '') + '</span>' +
              '<span>' + App.escapeHTML(c.duracao) + '</span>' +
              '<span>' + c.modulos + ' módulos</span>' +
              '<span>' + App.escapeHTML(c.modalidade) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="course-card-footer">' +
            '<span class="price ' + (c.tipo === 'troca' ? 'troca' : '') + '">' + App.priceLabel(c) + '</span>' +
            '<span class="btn btn-ghost btn-sm">Ver curso →</span>' +
          '</div>' +
        '</a>';
    });
    catalogo.innerHTML = saida;
  }

  [campoBusca, filtroCat, filtroNiv, filtroMod].forEach((el) => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  btnReset.addEventListener('click', function () {
    campoBusca.value = '';
    filtroCat.value = '';
    filtroNiv.value = '';
    filtroMod.value = '';
    render();
  });

  render();
});