document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.requireGuest()) return;

  const form = document.getElementById('formCadastro');
  const erroBox = document.getElementById('cadastroErro');
  const sucessoBox = document.getElementById('cadastroSucesso');
  const chips = document.querySelectorAll('#interessesChips .chip');
  const interessesSelecionados = new Set();

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const valor = chip.dataset.interesse;
      if (interessesSelecionados.has(valor)) {
        interessesSelecionados.delete(valor);
        chip.classList.remove('active');
      } else {
        interessesSelecionados.add(valor);
        chip.classList.add('active');
      }
    });
  });

  const campos = ['nome', 'usuario', 'email', 'senha', 'confirmar', 'faixa', 'tipo'];
  campos.forEach((id) => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener('input', () => limparErro(id));
    }
  });

  function mostrarErro(campo, mensagem) {
    const el = document.querySelector(`[data-error="${campo}"]`);
    if (el) el.textContent = mensagem;
  }

  function limparErro(campo) {
    const el = document.querySelector(`[data-error="${campo}"]`);
    if (el) el.textContent = '';
  }

  function limparTodosErros() {
    document.querySelectorAll('[data-error]').forEach((el) => (el.textContent = ''));
    erroBox.hidden = true;
  }

  function validar(dados) {
    let valido = true;

    if (dados.nome.length < 3) {
      mostrarErro('nome', 'Informe pelo menos 3 caracteres.');
      valido = false;
    }
    if (!/^[a-zA-Z0-9_.]{3,20}$/.test(dados.usuario)) {
      mostrarErro('usuario', 'Use de 3 a 20 caracteres (letras, números, _ ou .).');
      valido = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)) {
      mostrarErro('email', 'Informe um e-mail válido.');
      valido = false;
    }
    if (dados.senha.length < 6) {
      mostrarErro('senha', 'A senha precisa ter no mínimo 6 caracteres.');
      valido = false;
    }
    if (dados.senha !== dados.confirmar) {
      mostrarErro('confirmar', 'As senhas não coincidem.');
      valido = false;
    }
    if (!dados.faixa) {
      mostrarErro('faixa', 'Selecione uma faixa etária.');
      valido = false;
    }
    if (!dados.tipo) {
      mostrarErro('tipo', 'Escolha um tipo de usuário.');
      valido = false;
    }
    if (interessesSelecionados.size === 0) {
      mostrarErro('interesses', 'Selecione pelo menos um interesse.');
      valido = false;
    }
    return valido;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    limparTodosErros();

    const dados = {
      nome: document.getElementById('nome').value.trim(),
      usuario: document.getElementById('usuario').value.trim(),
      email: document.getElementById('email').value.trim(),
      senha: document.getElementById('senha').value,
      confirmar: document.getElementById('confirmar').value,
      faixa: document.getElementById('faixa').value,
      tipo: document.getElementById('tipo').value,
      interesses: Array.from(interessesSelecionados),
      bio: document.getElementById('bio').value.trim()
    };

    if (!validar(dados)) return;

    const resultado = Auth.register(dados);
    if (!resultado.ok) {
      erroBox.textContent = resultado.msg;
      erroBox.hidden = false;
      erroBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    sucessoBox.textContent = 'Conta criada com sucesso! Redirecionando…';
    sucessoBox.hidden = false;
    setTimeout(() => (location.href = 'inicio.html'), 900);
  });
});