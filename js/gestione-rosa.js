
import { supabase } from './supabase.js';

// ELEMENTI DELLA PAGINA
const form = document.getElementById('form-giocatore');
const lista = document.getElementById('lista-giocatori');
const messaggio = document.getElementById('messaggio');
const campoFoto = document.getElementById('foto-file');
const anteprima = document.getElementById('foto-anteprima');

let fotoAttuale = null;
let fileFotoSelezionato = null;

// CONTROLLO ACCESSO AMMINISTRATORE
async function controllaAccesso() {
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();

  if (sessionError || !sessionData.session) {
    window.location.href = 'accesso-admin.html';
    return false;
  }

  const { data: admin, error: adminError } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', sessionData.session.user.id)
    .maybeSingle();

  if (adminError || !admin) {
    messaggio.textContent = 'Accesso non autorizzato.';
    await supabase.auth.signOut();
    window.location.href = 'accesso-admin.html';
    return false;
  }

  return true;
}

// ANTEPRIMA DELLA FOTO
campoFoto.addEventListener('change', () => {
  const file = campoFoto.files[0];

  fileFotoSelezionato = null;

  if (!file) return;

  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    messaggio.textContent = 'Formato non valido. Usa JPG, PNG o WEBP.';
    campoFoto.value = '';
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    messaggio.textContent = 'La foto supera il limite di 5 MB.';
    campoFoto.value = '';
    return;
  }

  fileFotoSelezionato = file;

  anteprima.src = URL.createObjectURL(file);
  anteprima.style.display = 'block';

  messaggio.textContent = 'Anteprima della foto pronta!';
});

// RECUPERA IL PERCORSO DELLA FOTO
function percorsoFoto(url) {
  if (!url) return null;

  const parte = '/storage/v1/object/public/foto-giocatori/';
  const indice = url.indexOf(parte);

  if (indice === -1) return null;

  return decodeURIComponent(
    url.substring(indice + parte.length)
  );
}

// CARICA LA FOTO SU SUPABASE STORAGE
async function caricaFoto(giocatoreId) {
  if (!fileFotoSelezionato) {
    return fotoAttuale;
  }

  const vecchiaFoto = fotoAttuale;

  const estensione = fileFotoSelezionato.name
    .split('.')
    .pop()
    .toLowerCase();

  const percorso = `${giocatoreId}/foto-${Date.now()}.${estensione}`;

  const { error: uploadError } = await supabase.storage
    .from('foto-giocatori')
    .upload(percorso, fileFotoSelezionato, {
      contentType: fileFotoSelezionato.type,
      cacheControl: '3600',
      upsert: false
    });

  if (uploadError) {
    throw new Error('Errore caricamento foto: ' + uploadError.message);
  }

  const { data } = supabase.storage
    .from('foto-giocatori')
    .getPublicUrl(percorso);

  const nuovaFoto = data.publicUrl;

  const { error: updateError } = await supabase
    .from('players')
    .update({ photo_url: nuovaFoto })
    .eq('id', giocatoreId);

  if (updateError) {
    await supabase.storage
      .from('foto-giocatori')
      .remove([percorso]);

    throw new Error(
      'Foto caricata ma non collegata al giocatore: ' +
      updateError.message
    );
  }

  // Elimina la vecchia foto dopo aver salvato quella nuova
  if (vecchiaFoto) {
    const vecchioPercorso = percorsoFoto(vecchiaFoto);

    if (vecchioPercorso) {
      await supabase.storage
        .from('foto-giocatori')
        .remove([vecchioPercorso]);
    }
  }

  fotoAttuale = nuovaFoto;

  return nuovaFoto;
}

// CARICAMENTO DELLA ROSA
async function caricaGiocatori() {
  const { data, error } = await supabase
    .from('players')
    .select('*')
    .order('shirt_number', { ascending: true });

  if (error) {
    messaggio.textContent = 'ERRORE CARICAMENTO: ' + error.message;
    console.error(error);
    return;
  }

  lista.innerHTML = '';

  if (!data || data.length === 0) {
    messaggio.textContent = 'Nessun giocatore trovato.';
    return;
  }

  messaggio.textContent = 'Giocatori caricati: ' + data.length;

  data.forEach((giocatore) => {
    const elemento = document.createElement('div');
    elemento.className = 'giocatore-admin';

    // FOTO
    const foto = document.createElement('img');
    foto.className = 'foto-giocatore-admin';
    foto.alt = `Foto di ${giocatore.first_name} ${giocatore.last_name}`;
    foto.src = giocatore.photo_url || 'images/logo.png';

    foto.onerror = () => {
      foto.src = 'images/logo.png';
    };

    // INFORMAZIONI
    const informazioni = document.createElement('div');

    const nome = document.createElement('strong');
    nome.textContent =
      `#${giocatore.shirt_number} ${giocatore.first_name} ${giocatore.last_name}`;

    const ruolo = document.createElement('p');
    ruolo.textContent =
      `${giocatore.role} · ${giocatore.active ? 'ATTIVO' : 'NON ATTIVO'}`;

    informazioni.append(nome, ruolo);

    // MODIFICA
    const modifica = document.createElement('button');
    modifica.textContent = 'MODIFICA';

    modifica.addEventListener('click', () => {
      document.getElementById('id-giocatore').value = giocatore.id;
      document.getElementById('numero').value = giocatore.shirt_number;
      document.getElementById('nome').value = giocatore.first_name;
      document.getElementById('cognome').value = giocatore.last_name;
      document.getElementById('ruolo').value = giocatore.role;

      fotoAttuale = giocatore.photo_url || null;
      fileFotoSelezionato = null;
      campoFoto.value = '';

      if (fotoAttuale) {
        anteprima.src = fotoAttuale;
        anteprima.style.display = 'block';
      } else {
        anteprima.removeAttribute('src');
        anteprima.style.display = 'none';
      }

      messaggio.textContent = 'Stai modificando un giocatore.';

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });

    // ATTIVA / DISATTIVA
    const stato = document.createElement('button');
    stato.textContent = giocatore.active ? 'DISATTIVA' : 'ATTIVA';

    stato.addEventListener('click', async () => {
      const { error } = await supabase
        .from('players')
        .update({ active: !giocatore.active })
        .eq('id', giocatore.id);

      if (error) {
        alert('Errore: ' + error.message);
        return;
      }

      await caricaGiocatori();
    });

    // ELIMINA
    const elimina = document.createElement('button');
    elimina.textContent = 'ELIMINA';
    elimina.className = 'elimina';

    elimina.addEventListener('click', async () => {
      if (!confirm(
        `Vuoi eliminare ${giocatore.first_name} ${giocatore.last_name}?`
      )) {
        return;
      }

      const { error } = await supabase
        .from('players')
        .delete()
        .eq('id', giocatore.id);

      if (error) {
        alert('Errore: ' + error.message);
        return;
      }

      const vecchioPercorso = percorsoFoto(giocatore.photo_url);

      if (vecchioPercorso) {
        await supabase.storage
          .from('foto-giocatori')
          .remove([vecchioPercorso]);
      }

      await caricaGiocatori();
    });

    elemento.append(
      foto,
      informazioni,
      modifica,
      stato,
      elimina
    );

    lista.appendChild(elemento);
  });
}

// SALVATAGGIO GIOCATORE
form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const id = document.getElementById('id-giocatore').value;

  const giocatore = {
    shirt_number: Number(document.getElementById('numero').value),
    first_name: document.getElementById('nome').value.trim(),
    last_name: document.getElementById('cognome').value.trim(),
    role: document.getElementById('ruolo').value
  };

  messaggio.textContent = 'Salvataggio in corso...';

  try {
    let giocatoreId = id;

    if (id) {
      // MODIFICA GIOCATORE
      const { error } = await supabase
        .from('players')
        .update(giocatore)
        .eq('id', id);

      if (error) throw error;

    } else {
      // NUOVO GIOCATORE
      const { data, error } = await supabase
        .from('players')
        .insert(giocatore)
        .select('id')
        .single();

      if (error) throw error;

      giocatoreId = data.id;
    }

    // CARICAMENTO FOTO, SE SELEZIONATA
    if (fileFotoSelezionato) {
      await caricaFoto(giocatoreId);
    }

    messaggio.textContent = id
      ? 'Giocatore modificato correttamente!'
      : 'Giocatore aggiunto correttamente!';

    // PULIZIA FORM
    form.reset();

    document.getElementById('id-giocatore').value = '';

    fotoAttuale = null;
    fileFotoSelezionato = null;

    anteprima.removeAttribute('src');
    anteprima.style.display = 'none';

    await caricaGiocatori();

  } catch (error) {
    messaggio.textContent = 'ERRORE: ' + error.message;
    console.error('Errore salvataggio:', error);
  }
});

// NUOVO GIOCATORE
document.getElementById('nuovo-giocatore')
  .addEventListener('click', () => {
    form.reset();

    document.getElementById('id-giocatore').value = '';

    fotoAttuale = null;
    fileFotoSelezionato = null;

    anteprima.removeAttribute('src');
    anteprima.style.display = 'none';

    messaggio.textContent = 'Inserisci i dati del nuovo giocatore.';
  });

// AVVIO PAGINA
async function avviaGestioneRosa() {
  const autorizzato = await controllaAccesso();

  if (!autorizzato) return;

  await caricaGiocatori();
}

avviaGestioneRosa();
