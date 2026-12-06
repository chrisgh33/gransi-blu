
@import url('https://fonts.googleapis.com/css2?family=Antonio:wght@300;400;500;600;700&display=swap');

:root {
  --blu: #02287d;
  --azzurro: #38aefb;
  --bianco: #ffffff;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  background: var(--blu);
  color: var(--bianco);
  font-family: 'Antonio', sans-serif;
  font-style: italic;
}

a {
  color: inherit;
  text-decoration: none;
}

header {
  min-height: 76px;
  padding: 18px 7%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255,255,255,.2);
}

.brand {
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 1px;
}

.brand span {
  color: var(--azzurro);
}

nav {
  display: flex;
  gap: 28px;
  font-size: 19px;
  text-transform: uppercase;
}

nav a:hover {
  color: var(--azzurro);
}

.hero {
  min-height: 570px;
  padding: 70px 8%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 40px;
  background:
    linear-gradient(90deg, var(--blu) 15%, rgba(2,40,125,.86) 60%, rgba(2,40,125,.5)),
    url('../images/copertina.jpg') center/cover;
}

.hero-content {
  max-width: 650px;
}

.eyebrow {
  display: inline-block;
  background: var(--azzurro);
  color: var(--blu);
  padding: 8px 18px;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 2px;
  margin-bottom: 22px;
}

h1 {
  font-size: clamp(65px, 10vw, 125px);
  line-height: .9;
  font-weight: 700;
  text-transform: uppercase;
}

h1 span {
  color: var(--azzurro);
  display: block;
}

.hero p {
  font-size: 23px;
  margin-top: 25px;
  line-height: 1.4;
  max-width: 460px;
}

.logo {
  width: min(250px, 30vw);
  height: auto;
  object-fit: contain;
}

.ticker {
  background: var(--azzurro);
  color: var(--blu);
  padding: 13px 10px;
  text-align: center;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 3px;
}

.section {
  padding: 75px 8%;
}

.section-title {
  font-size: clamp(38px, 6vw, 65px);
  text-transform: uppercase;
  margin-bottom: 30px;
}

.section-title span {
  color: var(--azzurro);
}

.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.card {
  background: var(--bianco);
  color: var(--blu);
  padding: 28px;
  min-height: 190px;
  border-bottom: 7px solid var(--azzurro);
}

.card h3 {
  font-size: 30px;
  margin-bottom: 12px;
  text-transform: uppercase;
}

.card p {
  font-size: 19px;
  line-height: 1.4;
}

.banner {
  background: var(--azzurro);
  color: var(--blu);
  padding: 55px 8%;
  text-align: center;
}

.banner h2 {
  font-size: clamp(45px, 8vw, 90px);
  text-transform: uppercase;
}

.banner p {
  font-size: 22px;
}

footer {
  padding: 30px 8%;
  text-align: center;
  font-size: 17px;
  opacity: .8;
}

@media (max-width: 750px) {
  header {
    padding: 16px 5%;
  }

  nav {
    gap: 13px;
    font-size: 15px;
  }

  .hero {
    min-height: 530px;
    padding: 55px 7%;
    flex-direction: column-reverse;
    justify-content: center;
    text-align: center;
    gap: 25px;
  }

  .logo {
    width: 145px;
  }

  .hero p {
    font-size: 20px;
  }

  .cards {
    grid-template-columns: 1fr;
  }

  .section {
    padding: 55px 7%;
  }
}

@media (max-width: 420px) {
  .brand {
    font-size: 24px;
  }

  nav {
    gap: 9px;
    font-size: 13px;
  }
}
