document.addEventListener('DOMContentLoaded', () => {
  const host = document.getElementById('cursosDestaque');
  if (!host) return;

  const cursos = DB.read(DB.KEYS.courses).slice(0, 6);
  const users = DB.read(DB.KEYS.users);

  host.innerHTML = cursos.map((curso) => {
    const educador = users.find((u) => u.id === curso.educadorId);
    return `
      <a href="curso.html?id=${curso.id}" class="course-card">
        <figure>
          <img src="${curso.imagem}" alt="${App.escapeHTML(curso.titulo)}">
        </figure>
        <div class="course-card-body">
          <div class="course-card-top">
            <span class="badge badge-petroleo">${App.escapeHTML(curso.categoria)}</span>
            <span class="badge">${App.escapeHTML(curso.nivel)}</span>
          </div>
          <h3>${App.escapeHTML(curso.titulo)}</h3>
          <p class="desc">${App.escapeHTML(curso.descricaoCurta)}</p>
          <div class="course-card-meta">
            <span>${App.escapeHTML(educador ? educador.nome : 'Educador')}</span>
            <span>${App.escapeHTML(curso.duracao)}</span>
            <span>${curso.modulos} módulos</span>
          </div>
        </div>
        <div class="course-card-footer">
          <span class="price ${curso.tipo === 'troca' ? 'troca' : ''}">${App.priceLabel(curso)}</span>
          <span class="btn btn-ghost btn-sm">Ver curso →</span>
        </div>
      </a>
    `;
  }).join('');
});