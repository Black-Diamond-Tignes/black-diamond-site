// Accusé de réception automatique des formulaires Netlify (contact et devis séminaire), en français ou en anglais.
// Déclenché par Netlify à chaque demande validée (hors spam). Variables à définir dans Netlify :
//   SMTP_PASS = mot de passe d'application Google de contact@blackdiamondtignes.com : envoi depuis contact@.
//   (options SMTP_USER et SMTP_HOST, par défaut contact@blackdiamondtignes.com et smtp.gmail.com)
//   Secours : GMAIL_USER = blackdiamondtignes@gmail.com   GMAIL_APP_PASSWORD = mot de passe d'application Gmail
//   Sans SMTP_PASS, ou si contact@ est refusé, l'envoi part du Gmail, réponses vers CONTACT.
const nodemailer = require("nodemailer");
const CONTACT = "contact@blackdiamondtignes.com";
async function envoyer(m) {
  const { SMTP_USER, SMTP_PASS, SMTP_HOST, GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
  const envoi = (transport, from) =>
    nodemailer.createTransport(transport).sendMail({ from: `"Black Diamond Tignes" <${from}>`, replyTo: CONTACT, ...m });
  if (SMTP_PASS) {
    const user = SMTP_USER || CONTACT;
    try {
      await envoi({ host: SMTP_HOST || "smtp.gmail.com", port: 465, secure: true, connectionTimeout: 4000, greetingTimeout: 4000, auth: { user, pass: SMTP_PASS.replace(/\s+/g, "") } }, user);
      return;
    } catch (e) {
      console.error("Envoi depuis contact@ refusé, secours par Gmail :", e.message);
    }
  }
  await envoi({ service: "gmail", auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD } }, GMAIL_USER);
}

const LINKS = {
  fr: "https://reservation.sommets-prives.com/location/locations-tignes-d36301/",
  en: "https://reservation.sommets-prives.com/en/rentals/rentals-tignes-d36301/",
};
const TXT = {
  fr: {
    subject: "Black Diamond Tignes : nous avons bien reçu votre demande",
    hello: (n) => (n ? `Bonjour ${n},` : "Bonjour,"),
    body: "Merci pour votre message. Notre équipe l'a bien reçu et vous répond sous 24 h.",
    dispo: "En attendant, les disponibilités de chaque chalet sont à jour en temps réel sur notre plateforme de réservation :",
    cta: "Voir les disponibilités",
    bye: "À très bientôt aux Brévières,",
    team: "L'équipe du Black Diamond",
  },
  en: {
    subject: "Black Diamond Tignes: we've received your request",
    hello: (n) => (n ? `Hello ${n},` : "Hello,"),
    body: "Thank you for getting in touch. Our team has received your message and will reply within 24 hours.",
    dispo: "In the meantime, each chalet's availability is updated in real time on our booking platform:",
    cta: "Check availability",
    bye: "See you soon in Les Brévières,",
    team: "The Black Diamond team",
  },
};
const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// Espace clients : e-mail de bienvenue avec le lien de l'espace (formulaire « espace-clients »).
const ESP = {
  fr: {
    url: "https://www.blackdiamondtignes.com/fr/espace-clients/",
    subject: "Votre espace Black Diamond est prêt",
    hello: (n) => (n ? `Bonjour ${n},` : "Bonjour,"),
    body: "Voici l'accès à votre espace Black Diamond. Vous y trouverez notre guide des activités à Tignes, l'offre Massage Me (5 % avec le code BLACKDIAMOND5) et l'accès prioritaire aux dates de l'hiver prochain.",
    cta: "Ouvrir mon espace",
    bye: "Bon séjour aux Brévières,",
    team: "L'équipe du Black Diamond",
  },
  en: {
    url: "https://www.blackdiamondtignes.com/guest-space/",
    subject: "Your Black Diamond guest space is ready",
    hello: (n) => (n ? `Hi ${n},` : "Hi,"),
    body: "Here's your access to the Black Diamond guest space. Inside: our Tignes activity guide, the Massage Me offer (5% off with code BLACKDIAMOND5) and early access to next winter's dates.",
    cta: "Open my guest space",
    bye: "Enjoy your stay in Les Brévières,",
    team: "The Black Diamond team",
  },
};
async function espace(to, d) {
  const lg = String(d.langue || "").toLowerCase() === "en" ? "en" : "fr";
  const t = ESP[lg];
  const name = String(d.prenom || "").trim().split(/\s+/)[0] || "";
  const sign = `+33 6 85 26 00 91 · ${CONTACT}`;
  const text = `${t.hello(name)}\n\n${t.body}\n\n${t.url}\n\n${t.bye}\n${t.team}\n${sign}\n`;
  const html = `<div style="font-family:Montserrat,Arial,sans-serif;font-size:15px;line-height:1.7;color:#0E0E0E;max-width:560px">
<p>${esc(t.hello(name))}</p><p>${esc(t.body)}</p>
<p><a href="${t.url}" style="display:inline-block;background:#0E0E0E;color:#fff;text-decoration:none;font-weight:700;font-size:13px;letter-spacing:.12em;text-transform:uppercase;padding:12px 22px">${esc(t.cta)}</a></p>
<p>${esc(t.bye)}<br><strong>${esc(t.team)}</strong><br><span style="color:#55595D">${esc(sign)}</span></p></div>`;
  await envoyer({ to, subject: t.subject, text, html });
  return { statusCode: 200, body: "ok espace" };
}

const NL = {
  fr: { subject: "Inscription confirmée, Black Diamond Tignes", hello: "Bonjour,",
    body: "Merci, votre inscription à la newsletter Black Diamond est confirmée. Vous serez prévenu en premier de l'ouverture des dates de l'hiver prochain, ainsi que des disponibilités et nouveautés du Black Diamond. Quelques e-mails par an seulement.",
    out: "Pour vous désinscrire, répondez simplement à cet e-mail.", cta: "Voir les chalets", url: "https://www.blackdiamondtignes.com/fr/chalets/", team: "L'équipe Black Diamond" },
  en: { subject: "You're on the list, Black Diamond Tignes", hello: "Hello,",
    body: "Thank you, your subscription to the Black Diamond newsletter is confirmed. You'll be the first to know when next winter's dates open, along with availability and news from the Black Diamond. Just a few emails a year.",
    out: "To unsubscribe, simply reply to this email.", cta: "See the chalets", url: "https://www.blackdiamondtignes.com/chalets/", team: "The Black Diamond team" },
};
async function newsletter(to, d) {
  const t = NL[String(d.langue || "").toLowerCase() === "en" ? "en" : "fr"];
  const sign = `+33 6 85 26 00 91 · ${CONTACT}`;
  const text = `${t.hello}\n\n${t.body}\n\n${t.url}\n\n${t.out}\n\n${t.team}\n${sign}\n`;
  const html = `<div style="font-family:Montserrat,Arial,sans-serif;font-size:15px;line-height:1.7;color:#0E0E0E;max-width:560px">
<p>${esc(t.hello)}</p><p>${esc(t.body)}</p>
<p><a href="${t.url}" style="display:inline-block;background:#0E0E0E;color:#fff;text-decoration:none;font-weight:700;font-size:13px;letter-spacing:.12em;text-transform:uppercase;padding:12px 22px">${esc(t.cta)}</a></p>
<p style="color:#55595D;font-size:13px">${esc(t.out)}</p>
<p><strong>${esc(t.team)}</strong><br><span style="color:#55595D">${esc(sign)}</span></p></div>`;
  await envoyer({ to, subject: t.subject, text, html });
  return { statusCode: 200, body: "ok" };
}

exports.handler = async (event) => {
  try {
    const p = JSON.parse(event.body || "{}").payload || {};
    const d = p.data || {};
    const to = (d.email || d["e-mail"] || p.email || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return { statusCode: 200, body: "pas d'e-mail valide" };
    if (p.form_name === "espace-clients") return await espace(to, d);
    if (p.form_name === "newsletter") return await newsletter(to, d);
    const lg = String(d.langue || "").toLowerCase() === "en" ? "en" : "fr";
    const t = TXT[lg];
    const name = String(d.nom || d.name || "").trim().split(/\s+/)[0] || "";
    const sign = `+33 6 85 26 00 91 · ${CONTACT}`;
    const text = `${t.hello(name)}\n\n${t.body}\n\n${t.dispo}\n${LINKS[lg]}\n\n${t.bye}\n${t.team}\n${sign}\n`;
    const html = `<div style="font-family:Montserrat,Arial,sans-serif;font-size:15px;line-height:1.7;color:#0E0E0E;max-width:560px">
<p>${esc(t.hello(name))}</p><p>${esc(t.body)}</p><p>${esc(t.dispo)}</p>
<p><a href="${LINKS[lg]}" style="display:inline-block;background:#0E0E0E;color:#fff;text-decoration:none;font-weight:700;font-size:13px;letter-spacing:.12em;text-transform:uppercase;padding:12px 22px">${esc(t.cta)}</a></p>
<p>${esc(t.bye)}<br><strong>${esc(t.team)}</strong><br><span style="color:#55595D">${esc(sign)}</span></p></div>`;
    await envoyer({ to, subject: t.subject, text, html });
    return { statusCode: 200, body: "ok" };
  } catch (e) {
    console.error("accusé de réception :", e.message);
    return { statusCode: 200, body: "erreur envoi" };
  }
};
