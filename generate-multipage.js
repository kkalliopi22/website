const fs = require('fs');
const path = require('path');

const indexHtml = fs.readFileSync('index.html', 'utf8');

// Parse layout pieces
const headMatch = indexHtml.match(/([\s\S]*?)<!-- ============ HEADER ============ -->/);
const headerMatch = indexHtml.match(/(<!-- ============ HEADER ============ -->[\s\S]*?<!-- ============ HERO ============ -->)/);
const footerMatch = indexHtml.match(/(<!-- ============ FOOTER ============ -->[\s\S]*)$/);

if (!headMatch || !headerMatch || !footerMatch) {
  console.error("Could not parse layout from index.html");
  process.exit(1);
}

let headTpl = headMatch[1];
let headerTpl = headerMatch[1];
let footerTpl = footerMatch[1];

// Update nav links in header to be absolute relative to root, or just normal relative since they are in same dir
headerTpl = headerTpl.replace(/href="#about"/g, 'href="about.html"');
headerTpl = headerTpl.replace(/href="#services"/g, 'href="services.html"');
headerTpl = headerTpl.replace(/href="#contact"/g, 'href="contact.html"');

const services = [
  { id: '1', slug: 'nosileutiki-ypostirixi-iatreiwn', title: 'Νοσηλευτική Υποστήριξη Ιατρείων', desc: 'Υποστήριξη ιατρείων Παιδιατρικών, Χειρουργικών, Ορθοπαιδικών και λοιπών ειδικοτήτων.' },
  { id: '2', slug: 'kat-oikon-nosileutiki-frontida', title: 'Κατ\' Οίκον Νοσηλευτική Φροντίδα', desc: 'Ολοκληρωμένη νοσηλευτική φροντίδα στο σπίτι — μετεγχειρητική παρακολούθηση, ενέσεις, περιποίηση τραυμάτων.' },
  { id: '3', slug: 'neogniki-vrefiki-frontida', title: 'Νεογνική & Βρεφική Νοσηλευτική Φροντίδα', desc: 'Εξειδικευμένη φροντίδα νεογνών και βρεφών — υποστήριξη μητέρας και νεογνού μετά τον τοκετό.' },
  { id: '4', slug: 'aimolipsies-flevokentiseis', title: 'Αιμοληψίες & Φλεβοκεντήσεις', desc: 'Αιμοληψίες και φλεβοκεντήσεις σε ιατρείο ή κατ\' οίκον, υποστήριξη διαγνωστικών κέντρων.' },
  { id: '5', slug: 'paidiatriki-nosileutiki-oikogeneies', title: 'Παιδιατρική Νοσηλευτική & Οικογένειες', desc: 'Παιδιατρική νοσηλευτική υποστήριξη και φροντίδα παιδιών ανά ώρα, Σαββατοκύριακα.' },
  { id: '6', slug: 'synergasia-epixeiriseis', title: 'Συνεργασία, Επιχειρήσεις & Γραμματειακή Υποστήριξη', desc: 'Κάλυψη νοσηλευτή σε επιχειρήσεις, ηλεκτρονική συνταγογράφηση.' },
  { id: '7', slug: 'prosopiki-frontida-astheni', title: 'Προσωπική Φροντίδα Ασθενή', desc: 'Ολοκληρωμένη υποστήριξη στην καθημερινότητα του ασθενούς, στο σπίτι ή στο νοσοκομείο.' },
  { id: '8', slug: 'metrisi-zotikon-simeion', title: 'Μέτρηση Ζωτικών Σημείων', desc: 'Τακτική και υπεύθυνη μέτρηση και καταγραφή ζωτικών σημείων στο σπίτι.' },
  { id: '9', slug: 'synodeia-rantevou-exetaseis', title: 'Συνοδεία σε Ραντεβού & Εξετάσεις', desc: 'Ασφαλής συνοδεία του ασθενούς σε προγραμματισμένα ιατρικά ραντεβού ή διαγνωστικά κέντρα.' }
];

function buildPage(filename, title, description, content) {
  let finalHead = headTpl.replace(/<title>.*?<\/title>/, `<title>${title} | Καλλιόπη Κολοβού</title>`);
  finalHead = finalHead.replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${description}" />`);
  
  // Create a minimal layout
  const html = finalHead + headerTpl + `<main id="top">\n<div style="padding-top:100px;"></div>\n` + content + `\n</main>\n` + footerTpl;
  fs.writeFileSync(filename, html, 'utf8');
  console.log(`Generated ${filename}`);
}

// 1. Generate about.html
const aboutMatch = indexHtml.match(/(<section class="section about" id="about">[\s\S]*?<\/section>)/);
if(aboutMatch) {
  buildPage('about.html', 'Η Νοσηλεύτρια', 'Πληροφορίες για την Καλλιόπη Κολοβού, την εμπειρία και την εξειδίκευσή της.', aboutMatch[1]);
}

// 2. Generate contact.html
const contactMatch = indexHtml.match(/(<section class="section contact" id="contact">[\s\S]*?<\/section>)/);
if(contactMatch) {
  buildPage('contact.html', 'Επικοινωνία', 'Κλείστε το ραντεβού σας με την Καλλιόπη Κολοβού.', contactMatch[1]);
}

// 3. Generate services.html (The whole services and exams section)
const servicesSectionMatch = indexHtml.match(/(<section class="section" id="services">[\s\S]*?<\/section>\s*<!-- ============ EXAMS \/ NURSING PROCEDURES ============ -->\s*<section class="section exams" id="exams">[\s\S]*?<\/section>)/);
if(servicesSectionMatch) {
  let svcContent = servicesSectionMatch[1];
  // Replace links inside services content to point to individual pages
  // services.forEach(s => {
  //   // A bit hacky but we can wrap the service heads with a link to their slug
  //   svcContent = svcContent.replace(`<h3>${s.title}</h3>`, `<a href="service-${s.slug}.html" style="color:inherit;text-decoration:none;"><h3>${s.title}</h3></a>`);
  // });
  buildPage('services.html', 'Υπηρεσίες Νοσηλευτικής Φροντίδας', 'Δείτε τις προσφερόμενες νοσηλευτικές υπηρεσίες από την Καλλιόπη Κολοβού.', svcContent);
}

// 4. Generate individual service pages
services.forEach(s => {
  const content = `
  <section class="section">
    <div class="shell">
      <div class="shead reveal">
        <div>
          <div class="kicker"><span class="num">0${s.id}</span> Υπηρεσία</div>
          <h2>${s.title}</h2>
        </div>
      </div>
      <div class="svc-body reveal" style="max-width:800px; margin-top:40px; font-size:18px; line-height:1.6;">
        <p>${s.desc}</p>
        <div style="margin-top:40px;">
          <a class="btn primary" href="contact.html">Κλείστε Ραντεβού</a>
          <a class="btn ghost" href="services.html" style="margin-left:12px; border-color:var(--line); color:var(--ink);">Όλες οι υπηρεσίες</a>
        </div>
      </div>
    </div>
  </section>`;
  buildPage(`service-${s.slug}.html`, s.title, s.desc, content);
});

// Finally, update index.html nav links
let newIndexHtml = indexHtml.replace(/href="#about"/g, 'href="about.html"');
newIndexHtml = newIndexHtml.replace(/href="#services"/g, 'href="services.html"');
newIndexHtml = newIndexHtml.replace(/href="#contact"/g, 'href="contact.html"');
fs.writeFileSync('index.html', newIndexHtml, 'utf8');
console.log("Updated index.html");
