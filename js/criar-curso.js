document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.requireLogin()) return;

  const user = Auth.current();
  const form = document.getElementById('formCurso');
  const erroBox = document.getElementById('cursoErro');
  const sucessoBox = document.getElementById('cursoSucesso');

  const campos = [
    'tituloCurso', 'curtaCurso', 'completaCurso', 'categoriaCurso',
    'nivelCurso', 'modCurso', 'duracaoCurso', 'modulosCurso',
    'conteudoCurso', 'materiaisCurso', 'tipoCurso'
  ];

  function limparErros() {
    document.querySelectorAll('[data-error]').forEach((el) => (el.textContent = ''));
    erroBox.hidden = true;
  }

  function erro(campo, msg) {
    const el = document.querySelector(`[data-error="${campo}"]`);
    if (el) el.textContent = msg;
  }

  campos.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => erro(id, ''));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    limparErros();

    const dados = {
      titulo: document.getElementById('tituloCurso').value.trim(),
      curta: document.getElementById('curtaCurso').value.trim(),
      completa: document.getElementById('completaCurso').value.trim(),
      categoria: document.getElementById('categoriaCurso').value,
      nivel: document.getElementById('nivelCurso').value,
      modalidade: document.getElementById('modCurso').value,
      duracao: document.getElementById('duracaoCurso').value.trim(),
      modulos: parseInt(document.getElementById('modulosCurso').value, 10) || 0,
      conteudo: document.getElementById('conteudoCurso').value
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      materiais: document.getElementById('materiaisCurso').value.trim(),
      atividades: document.getElementById('atividadesCurso').value.trim(),
      imagem: document.getElementById('imagemCurso').value.trim() ||
        'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
      tipo: document.getElementById('tipoCurso').value,
      preco: parseFloat(document.getElementById('precoCurso').value) || 0,
      troca: document.getElementById('trocaCurso').value.trim(),
      certificado: document.getElementById('certCurso').checked
    };

    let valido = true;

    if (dados.titulo.length < 4) { erro('tituloCurso', 'Informe um nome com pelo menos 4 caracteres.'); valido = false; }
    if (dados.curta.length < 8) { erro('curtaCurso', 'Escreva uma descrição curta.'); valido = false; }
    if (dados.completa.length < 20) { erro('completaCurso', 'Descreva o curso com pelo menos 20 caracteres.'); valido = false; }
    if (!dados.categoria) { erro('categoriaCurso', 'Escolha uma categoria.'); valido = false; }
    if (!dados.nivel) { erro('nivelCurso', 'Escolha um nível.'); valido = false; }
    if (!dados.modalidade) { erro('modCurso', 'Escolha uma modalidade.'); valido = false; }
    if (!dados.duracao) { erro('duracaoCurso', 'Informe a duração.'); valido = false; }
    if (dados.modulos < 1) { erro('modulosCurso', 'Informe ao menos 1 módulo.'); valido = false; }
    if (dados.conteudo.length !== dados.modulos) {
      erro('conteudoCurso', `Escreva ${dados.modulos} linha(s), uma para cada módulo.`);
      valido = false;
    }
    if (dados.materiais.length < 4) { erro('materiaisCurso', 'Informe os materiais.'); valido = false; }
    if (!dados.tipo) { erro('tipoCurso', 'Escolha a condição do curso.'); valido = false; }
    if (dados.tipo === 'troca' && !dados.troca) {
      erro('tipoCurso', 'Descreva o que você aceita em troca.');
      valido = false;
    }

    if (!valido) return;

    const novoCurso = {
      id: DB.uid('c'),
      titulo: dados.titulo,
      descricaoCurta: dados.curta,
      descricaoCompleta: dados.completa,
      categoria: dados.categoria,
      nivel: dados.nivel,
      modalidade: dados.modalidade,
      duracao: dados.duracao,
      modulos: dados.modulos,
      conteudoModulos: dados.conteudo,
      materiais: dados.materiais,
      atividades: dados.atividades || 'Não informado.',
      imagem: dados.imagem,
      tipo: dados.tipo,
      preco: dados.preco,
      troca: dados.troca,
      educadorId: user.id,
      certificado: dados.certificado,
      criadoEm: new Date().toISOString()
    };

    const courses = DB.read(DB.KEYS.courses);
    courses.unshift(novoCurso);
    DB.write(DB.KEYS.courses, courses);

    sucessoBox.innerHTML = `Curso publicado com sucesso! <a href="curso.html?id=${novoCurso.id}">Ver curso publicado →</a>`;
    sucessoBox.hidden = false;
    form.reset();
    document.getElementById('certCurso').checked = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});