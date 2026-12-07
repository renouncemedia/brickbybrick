(() => {
  const root = document.documentElement;
  root.classList.add('bb-auth-locked');

  function showGate(message) {
    let gate = document.getElementById('bb-auth-gate');
    if (!gate) {
      gate = document.createElement('main');
      gate.id = 'bb-auth-gate';
      gate.innerHTML = '<form class="bb-auth-card" id="bb-auth-form"><div class="bb-auth-eyebrow">BRICK BY BRICK</div><h1>Bem-vindos a casa.</h1><p>Introduz a palavra-passe para aceder ao orçamento partilhado.</p><label for="bb-auth-password">Palavra-passe</label><input id="bb-auth-password" name="password" type="password" autocomplete="current-password" required autofocus><button type="submit" id="bb-auth-submit">Entrar</button><div class="bb-auth-message" id="bb-auth-message" role="status" aria-live="polite"></div></form>';
      document.body.prepend(gate);
      const form = document.getElementById('bb-auth-form');
      form.addEventListener('submit', async event => {
        event.preventDefault();
        const button = document.getElementById('bb-auth-submit');
        const status = document.getElementById('bb-auth-message');
        const password = document.getElementById('bb-auth-password').value;
        button.disabled = true;
        button.textContent = 'A verificar…';
        status.textContent = '';
        try {
          const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            cache: 'no-store',
            body: JSON.stringify({ password })
          });
          const result = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(result.error || 'Não foi possível iniciar sessão.');
          window.location.reload();
        } catch (error) {
          status.textContent = error.message || 'Erro de ligação. Tenta novamente.';
          button.disabled = false;
          button.textContent = 'Entrar';
        }
      });
    }
    const status = document.getElementById('bb-auth-message');
    if (status && message) status.textContent = message;
  }

  async function checkSession() {
    try {
      const response = await fetch('/api/login', { method: 'GET', credentials: 'same-origin', cache: 'no-store' });
      if (response.ok) {
        root.classList.remove('bb-auth-locked');
        return;
      }
      showGate('');
    } catch (_) {
      showGate('Não foi possível verificar a sessão. Confirma a ligação e tenta novamente.');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkSession, { once: true });
  } else {
    checkSession();
  }
})();
