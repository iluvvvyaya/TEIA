document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.requireGuest()) return;

  const form = document.getElementById('formLogin');
  const erroBox = document.getElementById('loginErro');
  const params = new URLSearchParams(location.search);
  const destino = params.get('redirect') || 'inicio.html';

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    erroBox.hidden = true;
    document.querySelectorAll('[data-error]').forEach((el) => (el.textContent = ''));

    const email = document.getElementById('emailLogin').value.trim();
    const senha = document.getElementById('senhaLogin').value;

    let valido = true;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      document.querySelector('[data-error="emailLogin"]').textContent = 'Informe um e-mail válido.';
      valido = false;
    }
    if (!senha) {
      document.querySelector('[data-error="senhaLogin"]').textContent = 'Informe sua senha.';
      valido = false;
    }
    if (!valido) return;

    const resultado = Auth.login(email, senha);
    if (!resultado.ok) {
      erroBox.textContent = resultado.msg;
      erroBox.hidden = false;
      return;
    }

    location.href = destino;
  });
});