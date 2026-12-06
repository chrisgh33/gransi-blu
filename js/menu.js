
const menuHTML = `
  <div class="menu-sfondo" id="menu-sfondo"></div>

  <nav class="menu-laterale" id="menu-laterale" aria-label="Menu principale">

    <div class="menu-intestazione">
      <div>GRANSI <span>BLU</span></div>
      <button class="menu-chiudi" id="chiudi-menu" aria-label="Chiudi menu">&times;</button>
    </div>

    <a class="menu-link" href="index.html">HOME</a>

    <div class="menu-gruppo-news">
      <a class="menu-link" href="index.html#news">NEWS</a>

      <div class="menu-news-sottomenu">
        <a href="giornalino.html">GIORNALINO GRANSIO</a>
        <a href="progetti-futuri.html">PROGETTI FUTURI</a>
        <a href="storia-gransi.html">STORIA DEI GRANSI</a>
      </div>
    </div>

    <a class="menu-link" href="galleria.html">GALLERIA</a>
    <a class="menu-link" href="squadra.html">SQUADRA</a>
    <a class="menu-link" href="partite.html">PARTITE</a>
    <a class="menu-link" href="classifiche.html">CLASSIFICA</a>
    <a class="menu-link" href="statistiche.html">STATISTICHE</a>

  </nav>
`;

function inizializzaMenu() {
  const header = document.querySelector('header');

  if (!header || document.getElementById('apri-menu')) return;

  const pulsante = document.createElement('button');
  pulsante.className = 'menu-apertura';
  pulsante.id = 'apri-menu';
  pulsante.setAttribute('aria-label', 'Apri menu');
  pulsante.setAttribute('aria-expanded', 'false');
  pulsante.innerHTML = '<span></span><span></span><span></span>';

  header.appendChild(pulsante);
  document.body.insertAdjacentHTML('beforeend', menuHTML);

  const menu = document.getElementById('menu-laterale');
  const sfondo = document.getElementById('menu-sfondo');
  const chiudi = document.getElementById('chiudi-menu');

  function apriMenu() {
    menu.classList.add('aperto');
    sfondo.classList.add('aperto');
    document.body.classList.add('menu-bloccato');
    pulsante.setAttribute('aria-expanded', 'true');
  }

  function chiudiMenu() {
    menu.classList.remove('aperto');
    sfondo.classList.remove('aperto');
    document.body.classList.remove('menu-bloccato');
    pulsante.setAttribute('aria-expanded', 'false');
  }

  pulsante.addEventListener('click', apriMenu);
  chiudi.addEventListener('click', chiudiMenu);
  sfondo.addEventListener('click', chiudiMenu);

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', chiudiMenu);
  });

  document.addEventListener('keydown', evento => {
    if (evento.key === 'Escape') chiudiMenu();
  });
}

inizializzaMenu();
