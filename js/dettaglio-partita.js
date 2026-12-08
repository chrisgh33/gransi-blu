import { supabase } from './supabase.js';

const elementi = {
  competizione: document.getElementById('competizione'),
  punteggio: document.getElementById('punteggio'),
  data: document.getElementById('data-partita'),
  avversario: document.getElementById('nome-avversario'),
  logoAvversario: document.getElementById('logo-avversario'),
  marcatori: document.getElementById('marcatori'),
  assist: document.getElementById('assist'),
  convocati: document.getElementById('elenco-convocati')
};

function escapeHTML(valore) {
  return String(valore ?? '').replace(/[&<>"']/g, carattere => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[carattere]);
}

function formattaData(data) {
  if (!data) return 'DATA DA DEFINIRE';

  const [anno, mese, giorno] = data.split('-');
  return `${giorno}/${mese}/${anno}`;
}

function iniziali(nome) {
  return (nome || 'AV')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(parola => parola[0])
    .join('')
    .toUpperCase();
}

// NORMALIZZA IL NOME DELLA SQUADRA
function normalizzaNomeSquadra(nome) {
  return (nome || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

// LOGHI DELLE SQUADRE AVVERSARIE
const loghiSquadre = {
  socidecasteo: 'images/logo.socidecasteo.png',
  squai: 'images/logo.squai.png',
  frari: 'images/logo.frari.png',
  nicoloti: 'images/logo.nicoloti.png',
  realmestre: 'images/logo.realmestre.png',
  codeghi: 'images/logo.codeghi.png',
  peoci: 'images/logo peoci.png'
};

function mostraLogo(avversario) {
  const nome = normalizzaNomeSquadra(avversario);

  const squadra = Object.keys(loghiSquadre).find(
    chiave => nome.includes(chiave)
  );

  const percorsoLogo = squadra
    ? loghiSquadre[squadra]
    : null;

  if (percorsoLogo) {
    elementi.logoAvversario.innerHTML = `
      <img
        src="${escapeHTML(percorsoLogo)}"
        class="logo-squadra"
        alt="${escapeHTML(avversario)}"
        onerror="this.onerror=null; this.style.display='none'; this.nextElementSibling.style.display='flex';"
      >

      <div class="logo-generico" style="display:none">
        ${escapeHTML(iniziali(avversario))}
      </div>
    `;
    return;
  }

  elementi.logoAvversario.innerHTML = `
    <div class="logo-generico">
      ${escapeHTML(iniziali(avversario))}
    </div>
  `;
}

function mostraErrore(testo) {
  document.querySelector('.dettaglio-container').innerHTML = `
    <div class="messaggio-convocati">
      ${escapeHTML(testo)}
    </div>
    <a href="partite.html" class="torna-indietro">
      ← TORNA ALLE PARTITE
    </a>
  `;
}

// RICONOSCE I DIVERSI NOMI POSSIBILI DEL CARTELLINO GIALLO
function èCartellinoGiallo(evento) {
  const tipo = String(evento.event_type || '')
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, '_');

  return [
    'yellow_card',
    'yellowcard',
    'cartellino_giallo',
    'cartellinogiallo',
    'ammonizione',
    'ammonizione_gialla'
  ].includes(tipo);
}

async function caricaPartita() {
  const parametri = new URLSearchParams(window.location.search);
  const partitaId = parametri.get('id');

  if (!partitaId) {
    mostraErrore('Nessuna partita selezionata.');
    return;
  }

  try {
    const { data: partita, error: errorePartita } = await supabase
      .from('matches')
      .select('*')
      .eq('id', partitaId)
      .maybeSingle();

    if (errorePartita) throw errorePartita;

    if (!partita) {
      mostraErrore('Partita non trovata.');
      return;
    }

    const avversario = partita.opponent || 'Avversario';

    elementi.competizione.textContent =
      partita.competition || 'Venezia League';

    elementi.avversario.textContent = avversario;
    mostraLogo(avversario);

    if (partita.status === 'terminata') {
      elementi.punteggio.textContent =
        `${partita.home_score ?? 0} - ${partita.away_score ?? 0}`;
    } else {
      elementi.punteggio.textContent = 'VS';
    }

    const orario = partita.match_time
      ? ' · ' + partita.match_time.slice(0, 5)
      : '';

    const stato = partita.status === 'terminata'
      ? 'FULL TIME'
      : partita.status === 'rinviata'
        ? 'RINVIATA'
        : 'IN PROGRAMMA';

    const giornata = partita.matchday
      ? ` · ${partita.matchday}ª GIORNATA`
      : '';

    elementi.data.textContent =
      `${formattaData(partita.match_date)}${orario}${giornata} · ${stato}`;

    // RECUPERA TUTTI GLI EVENTI DELLA PARTITA
    const { data: eventi, error: erroreEventi } = await supabase
      .from('match_events')
      .select('id, player_id, player_name, event_type, team_side, minute')
      .eq('match_id', partitaId)
      .order('minute', { ascending: true, nullsFirst: false });

    if (erroreEventi) throw erroreEventi;

    const tuttiEventi = eventi || [];

    // SEPARA I DIVERSI TIPI DI EVENTO
    const marcatori = tuttiEventi.filter(
      evento => evento.event_type === 'goal'
    );

    const assist = tuttiEventi.filter(
      evento => evento.event_type === 'assist'
    );

    const cartelliniGialli = tuttiEventi.filter(
      evento => èCartellinoGiallo(evento)
    );

    // MOSTRA I MARCATORI
    if (marcatori.length === 0) {
      elementi.marcatori.innerHTML = `
        <div class="messaggio-convocati">
          Nessun marcatore registrato.
        </div>
      `;
    } else {
      elementi.marcatori.innerHTML = marcatori.map(evento => {
        const cartellini = evento.team_side === 'gransi_blu'
          ? cartelliniGialli.filter(
              cartellino => cartellino.player_id === evento.player_id
            ).length
          : 0;

        return `
          <div class="evento">
            <span class="minuto">
              ${evento.minute !== null
                ? escapeHTML(evento.minute) + "'"
                : '—'}
            </span>

            ${escapeHTML(evento.player_name)}

            ${cartellini > 0
              ? `<span class="cartellino-giallo" title="Cartellino giallo">🟨${cartellini > 1 ? cartellini : ''}</span>`
              : ''}

            <div class="squadra-evento">
              ${evento.team_side === 'gransi_blu'
                ? 'GRANSI BLU'
                : escapeHTML(avversario.toUpperCase())}
            </div>
          </div>
        `;
      }).join('');
    }

    // MOSTRA GLI ASSIST
    if (assist.length === 0) {
      elementi.assist.innerHTML = `
        <div class="messaggio-convocati">
          Nessun assist registrato.
        </div>
      `;
    } else {
      elementi.assist.innerHTML = assist.map(evento => {
        const cartellini = evento.team_side === 'gransi_blu'
          ? cartelliniGialli.filter(
              cartellino => cartellino.player_id === evento.player_id
            ).length
          : 0;

        return `
          <div class="evento">
            ${escapeHTML(evento.player_name)}

            ${cartellini > 0
              ? `<span class="cartellino-giallo" title="Cartellino giallo">🟨${cartellini > 1 ? cartellini : ''}</span>`
              : ''}

            <div class="squadra-evento">
              ${evento.team_side === 'gransi_blu'
                ? 'GRANSI BLU'
                : escapeHTML(avversario.toUpperCase())}
            </div>
          </div>
        `;
      }).join('');
    }

    // RECUPERA CONVOCATI E PAGELLE
    const { data: convocazioni, error: erroreConvocazioni } =
      await supabase
        .from('match_players')
        .select('player_id, called_up, rating, is_mvp, minutes_played')
        .eq('match_id', partitaId)
        .eq('called_up', true);

    if (erroreConvocazioni) throw erroreConvocazioni;

    if (!convocazioni || convocazioni.length === 0) {
      elementi.convocati.innerHTML = `
        <div class="messaggio-convocati">
          I convocati non sono ancora stati inseriti.
        </div>
      `;
      return;
    }

    const idGiocatori = convocazioni.map(
      giocatore => giocatore.player_id
    );

    const { data: giocatori, error: erroreGiocatori } = await supabase
      .from('players')
      .select('id, shirt_number, first_name, last_name, role')
      .in('id', idGiocatori);

    if (erroreGiocatori) throw erroreGiocatori;

    const ruoli = [
      { nome: 'Portieri', valore: 'Portiere' },
      { nome: 'Difensori', valore: 'Difensore' },
      { nome: 'Centrocampisti', valore: 'Centrocampista' },
      { nome: 'Attaccanti', valore: 'Attaccante' }
    ];

    const dati = convocazioni.map(convocazione => {
      const giocatore = giocatori.find(
        elemento => elemento.id === convocazione.player_id
      );

      return giocatore
        ? { ...giocatore, ...convocazione }
        : null;
    }).filter(Boolean);

    dati.sort((a, b) => a.shirt_number - b.shirt_number);

    let contenuto = '';

    ruoli.forEach(ruolo => {
      const elenco = dati.filter(
        giocatore => giocatore.role === ruolo.valore
      );

      if (elenco.length === 0) return;

      contenuto += `
        <div class="ruolo-convocati">
          <h3 class="titolo-ruolo-convocati">
            ${ruolo.nome}
          </h3>

          <div class="convocati">
      `;

      elenco.forEach(giocatore => {
        const nome = escapeHTML(
          `${giocatore.first_name} ${giocatore.last_name}`
        );

        const numero = escapeHTML(giocatore.shirt_number);

        const eventiGiocatore = tuttiEventi.filter(
          evento =>
            evento.player_id === giocatore.id &&
            evento.team_side === 'gransi_blu'
        );

        const numeroGol = eventiGiocatore.filter(
          evento => evento.event_type === 'goal'
        ).length;

        const numeroAssist = eventiGiocatore.filter(
          evento => evento.event_type === 'assist'
        ).length;

        const numeroCartellini = cartelliniGialli.filter(
          evento =>
            evento.player_id === giocatore.id &&
            evento.team_side === 'gransi_blu'
        ).length;

        // ICONE GOL, ASSIST E CARTELLINI
        const icone = `
          ${numeroGol > 0
            ? `<span title="Gol" class="icone-eventi">⚽${numeroGol > 1 ? numeroGol : ''}</span>`
            : ''}

          ${numeroAssist > 0
            ? `<span title="Assist" class="icone-eventi">👟${numeroAssist > 1 ? numeroAssist : ''}</span>`
            : ''}

          ${numeroCartellini > 0
            ? `<span title="Cartellino giallo" class="icone-eventi cartellino-giallo">🟨${numeroCartellini > 1 ? numeroCartellini : ''}</span>`
            : ''}
        `;

        const voto = giocatore.rating !== null &&
          giocatore.rating !== undefined
            ? Number(giocatore.rating).toLocaleString('it-IT')
            : '';

        const minuti = Number(giocatore.minutes_played) > 0
          ? `<span class="minuti-giocatore">${escapeHTML(giocatore.minutes_played)}'</span>`
          : '';

        const mvp = giocatore.is_mvp
          ? `<span class="mvp" title="Migliore in campo">${numeroCartellini > 0 ? '🟨' : ''}⭐</span>`
          : '';

        contenuto += `
          <div class="giocatore-convocato">

            <div class="nome-giocatore">
              <span class="numero-maglia">${numero}</span>
              <span>${nome}</span>
              ${icone}
              ${mvp}
            </div>

            <div class="dati-giocatore">
              ${minuti}
              ${voto
                ? `<span class="voto-giocatore">${escapeHTML(voto)}</span>`
                : ''}
            </div>

          </div>
        `;
      });

      contenuto += `
          </div>
        </div>
      `;
    });

    elementi.convocati.innerHTML =
      contenuto || '<p class="messaggio-convocati">Nessun giocatore trovato.</p>';

  } catch (errore) {
    console.error('Errore caricamento dettaglio partita:', errore);

    mostraErrore(
      'Errore nel caricamento della partita: ' + errore.message
    );
  }
}

caricaPartita();
