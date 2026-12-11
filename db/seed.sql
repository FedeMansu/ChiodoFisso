-- Sample content for Chiodo Fisso (Tolmezzo). Safe to re-run: it clears the tables first.
-- Courses and prices come from the Canva design; posts are examples based on its events.
-- Photos are placeholders from picsum.photos: replace them with real photos
-- (e.g. files in /public/uploads referenced as /uploads/name.jpg).
-- JSON values use $$ dollar quoting so apostrophes need no escaping.

BEGIN;

TRUNCATE post_images, posts, gallery_images, courses, plans RESTART IDENTITY CASCADE;

-- ---------------------------------------------------------------- posts
INSERT INTO posts (slug, title, excerpt, body, cover_url, published_at) VALUES
(
  'christmas-climbing-party',
  $${"it": "Christmas Climbing Party",
     "de": "Christmas Climbing Party",
     "en": "Christmas Climbing Party"}$$,
  $${"it": "Festa di Natale in sala boulder, dalle ore 16:00. Vi aspettiamo!",
     "de": "Weihnachtsfeier in der Boulderhalle, ab 16:00 Uhr. Wir freuen uns auf euch!",
     "en": "Christmas party in the bouldering hall, from 4pm. See you there!"}$$,
  $${"it": "Quest'anno festeggiamo il Natale in parete: Christmas Climbing Party in sala boulder, dalle ore 16:00.\n\nPortate amici, scarpette e voglia di arrampicare. Per info scriveteci su WhatsApp.",
     "de": "Dieses Jahr feiern wir Weihnachten an der Wand: Christmas Climbing Party in der Boulderhalle, ab 16:00 Uhr.\n\nBringt Freunde, Kletterschuhe und Lust aufs Klettern mit. Infos gibt es per WhatsApp.",
     "en": "This year we're celebrating Christmas on the wall: the Christmas Climbing Party in the bouldering hall, from 4pm.\n\nBring your friends, your shoes and the urge to climb. Message us on WhatsApp for info."}$$,
  'https://picsum.photos/seed/chiodo-natale/1200/800',
  '2026-12-01 10:00:00+01'
),
(
  'halloween-party',
  $${"it": "Halloween Party", "de": "Halloween Party", "en": "Halloween Party"}$$,
  $${"it": "Grazie a tutti per la serata di Halloween! Ecco qualche foto.",
     "de": "Danke an alle für den Halloween-Abend! Hier ein paar Fotos.",
     "en": "Thanks everyone for the Halloween night! Here are a few photos."}$$,
  $${"it": "Grazie a tutti quelli che sono passati alla Halloween Party: blocchi, costumi e tanta compagnia.\n\nQui sotto trovate qualche foto della serata.",
     "de": "Danke an alle, die bei der Halloween Party dabei waren: Boulder, Kostüme und viel gute Gesellschaft.\n\nUnten findet ihr ein paar Fotos vom Abend.",
     "en": "Thanks to everyone who came to the Halloween Party: problems, costumes and great company.\n\nBelow are a few photos from the night."}$$,
  'https://picsum.photos/seed/chiodo-halloween/1200/800',
  '2026-11-02 10:00:00+01'
),
(
  'corso-tracciatori',
  $${"it": "Corso tracciatori", "de": "Routenbau-Kurs", "en": "Route setting course"}$$,
  $${"it": "Com'è andato il corso per tracciatori in palestra.",
     "de": "So lief der Routenbau-Kurs in der Halle.",
     "en": "How the route setting course at the gym went."}$$,
  $${"it": "Si è concluso il corso tracciatori: un'occasione per imparare come nasce un blocco, dalla scelta delle prese alla prova finale.\n\nGrazie a tutti i partecipanti!",
     "de": "Der Routenbau-Kurs ist zu Ende: eine Gelegenheit zu lernen, wie ein Boulder entsteht, von der Griffauswahl bis zum ersten Test.\n\nDanke an alle Teilnehmenden!",
     "en": "The route setting course has wrapped up: a chance to learn how a problem is born, from choosing the holds to the first test.\n\nThanks to everyone who took part!"}$$,
  'https://picsum.photos/seed/chiodo-tracciatori/1200/800',
  '2026-10-15 10:00:00+02'
);

INSERT INTO post_images (post_id, url, alt, position)
SELECT p.id, v.url, v.alt::jsonb, v.position
FROM (VALUES
  ('christmas-climbing-party', 'https://picsum.photos/seed/chiodo-natale-1/1200/900', $${"it": "La sala boulder", "de": "Die Boulderhalle", "en": "The bouldering hall"}$$, 0),
  ('halloween-party', 'https://picsum.photos/seed/chiodo-halloween-1/1200/800', $${"it": "Halloween Party in sala boulder", "de": "Halloween Party in der Boulderhalle", "en": "Halloween Party in the bouldering hall"}$$, 0),
  ('halloween-party', 'https://picsum.photos/seed/chiodo-halloween-2/800/1200', $${"it": "Costumi in parete", "de": "Kostüme an der Wand", "en": "Costumes on the wall"}$$, 1),
  ('halloween-party', 'https://picsum.photos/seed/chiodo-halloween-3/1200/900', $${"it": "La serata", "de": "Der Abend", "en": "The night"}$$, 2),
  ('corso-tracciatori', 'https://picsum.photos/seed/chiodo-tracciatori-1/1200/800', $${"it": "Tracciatori al lavoro", "de": "Routenbauer bei der Arbeit", "en": "Setters at work"}$$, 0),
  ('corso-tracciatori', 'https://picsum.photos/seed/chiodo-tracciatori-2/1200/900', $${"it": "Nuove prese", "de": "Neue Griffe", "en": "New holds"}$$, 1)
) AS v(slug, url, alt, position)
JOIN posts p ON p.slug = v.slug;

-- ------------------------------------------------------------- gallery
INSERT INTO gallery_images (url, alt, position) VALUES
('https://picsum.photos/seed/chiodo-g1/1600/1000', $${"it": "Sala boulder", "de": "Boulderhalle", "en": "Bouldering hall"}$$, 0),
('https://picsum.photos/seed/chiodo-g2/800/1200',  $${"it": "Moonboard 40°", "de": "Moonboard 40°", "en": "Moonboard 40°"}$$, 1),
('https://picsum.photos/seed/chiodo-g3/1200/900',  $${"it": "Spray wall", "de": "Spraywall", "en": "Spray wall"}$$, 2),
('https://picsum.photos/seed/chiodo-g4/1200/800',  $${"it": "Gym area", "de": "Trainingsbereich", "en": "Gym area"}$$, 3),
('https://picsum.photos/seed/chiodo-g5/900/1200',  $${"it": "Climbing kids", "de": "Climbing Kids", "en": "Climbing kids"}$$, 4),
('https://picsum.photos/seed/chiodo-g6/1200/800',  $${"it": "Halloween party", "de": "Halloween Party", "en": "Halloween party"}$$, 5),
('https://picsum.photos/seed/chiodo-g7/1200/900',  $${"it": "Corso tracciatori", "de": "Routenbau-Kurs", "en": "Route setting course"}$$, 6),
('https://picsum.photos/seed/chiodo-g8/800/1200',  $${"it": "Nuovi blocchi", "de": "Neue Boulder", "en": "New problems"}$$, 7);

-- ------------------------------------------------------------- courses
-- Schedule and price are NULL: the courses are "coming soon" in the design.
INSERT INTO courses (name, description, instructor, instructor_role, image_url, position) VALUES
(
  $${"it": "Tracciatura", "de": "Routenbau", "en": "Route setting"}$$,
  NULL,
  'Larisa Varma',
  $${"it": "Tracciatore pro", "de": "Routenbau-Profi", "en": "Pro setter"}$$,
  'https://picsum.photos/seed/chiodo-corso-tracciatura/800/1000',
  0
),
(
  $${"it": "Climbing Kids", "de": "Climbing Kids", "en": "Climbing Kids"}$$,
  $${"it": "Par ducj i fruts! Dai 5 ains in su", "de": "Für alle Kinder! Ab 5 Jahren", "en": "For all kids! Ages 5 and up"}$$,
  'Elias Werbrouck',
  $${"it": "Climbing edu", "de": "Climbing edu", "en": "Climbing edu"}$$,
  'https://picsum.photos/seed/chiodo-corso-kids/800/1000',
  1
),
(
  $${"it": "Agonismo", "de": "Wettkampf", "en": "Competition"}$$,
  $${"it": "Hai già fatto delle gare? Hai fatto dell'agonismo?", "de": "Schon an Wettkämpfen teilgenommen? Leistungssport gemacht?", "en": "Already competed? Done competitive climbing?"}$$,
  'Job Park',
  $${"it": "Pro climber", "de": "Kletterprofi", "en": "Pro climber"}$$,
  'https://picsum.photos/seed/chiodo-corso-agonismo/800/1000',
  2
);

-- --------------------------------------------------------------- plans
INSERT INTO plans (name, price_cents, period, features, highlighted, position) VALUES
(
  $${"it": "Boulder ingresso illimitato + gym area 7/7 24h",
     "de": "Bouldern unbegrenzt + Gym-Bereich 7/7 24h",
     "en": "Unlimited bouldering + gym area 7/7 24h"}$$,
  30000,
  $${"it": "+ certificato + 10€ tesseramento",
     "de": "+ ärztliches Attest + 10 € Mitgliedsbeitrag",
     "en": "+ medical certificate + €10 membership fee"}$$,
  $${"it": ["Accesso 7 giorni su 7, 24 ore su 24", "Sala boulder e gym area"],
     "de": ["Zugang 7 Tage die Woche, rund um die Uhr", "Boulderhalle und Gym-Bereich"],
     "en": ["Access 7 days a week, 24 hours a day", "Bouldering hall and gym area"]}$$,
  true,
  0
),
(
  $${"it": "Just a session boulder", "de": "Just a session Boulder", "en": "Just a session boulder"}$$,
  1000,
  $${"it": "adulti", "de": "Erwachsene", "en": "adults"}$$,
  $${"it": ["Dai 15 ai 18 anni 7€", "Dai 5 ai 14 anni 6€", "Per gli orari vedi sopra"],
     "de": ["15 bis 18 Jahre 7 €", "5 bis 14 Jahre 6 €", "Öffnungszeiten siehe oben"],
     "en": ["Ages 15 to 18 €7", "Ages 5 to 14 €6", "See opening hours above"]}$$,
  false,
  1
),
(
  $${"it": "Noleggio scarpette", "de": "Kletterschuhverleih", "en": "Shoe rental"}$$,
  500,
  $${"it": "", "de": "", "en": ""}$$,
  $${"it": [], "de": [], "en": []}$$,
  false,
  2
);

COMMIT;
