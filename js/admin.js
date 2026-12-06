
import { supabase } from './supabase.js';

// Account amministratore
const ADMIN_EMAIL = 'chrismazziol16@gmail.com';

const form = document.getElementById('login-form');
const passwordInput = document.getElementById('password');
const messaggio = document.getElementById('messaggio');
const loginButton = document.getElementById('login-button');
const togglePassword = document.getElementById('toggle-password');

// Mostra / nascondi codice
togglePassword.addEventListener('click', () => {
  const nascosta = passwordInput.type === 'password';

  passwordInput.type = nascosta ? 'text' : 'password';
  togglePassword.textContent = nascosta ? 'NASCONDI' : 'MOSTRA';
});

// Accesso amministratore
form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const password = passwordInput.value;

  if (!password) {
    messaggio.textContent = 'Inserisci il codice di accesso.';
    return;
  }

  loginButton.disabled = true;
  loginButton.textContent = 'VERIFICA IN CORSO...';
  messaggio.textContent = 'Verifica delle credenziali...';

  try {
    // Login Supabase
    const { data, error } = await supabase.auth.signInWithPassword({
      email: ADMIN_EMAIL,
      password: password
    });

    if (error) {
      console.error('Errore login:', error);
      messaggio.textContent = 'Codice non corretto. Riprova.';
      return;
    }

    // Verifica autorizzazione amministratore
    const { data: admin, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (adminError) {
      console.error('Errore controllo admin:', adminError);

      messaggio.textContent = 'Errore durante la verifica dei permessi.';

      await supabase.auth.signOut();
      return;
    }

    if (!admin) {
      messaggio.textContent = 'Non sei autorizzato ad accedere.';

      await supabase.auth.signOut();
      return;
    }

    // Accesso autorizzato
    messaggio.textContent = 'ACCESSO AUTORIZZATO!';

    window.location.href = 'admin.html';

  } catch (error) {
    console.error('Errore imprevisto:', error);
    messaggio.textContent = 'Errore di connessione. Riprova.';
  } finally {
    loginButton.disabled = false;
    loginButton.textContent = 'ENTRA NELL’AREA ADMIN';
  }
});
