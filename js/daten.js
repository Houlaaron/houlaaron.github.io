// Alle Inhalte an einer Stelle. Texte und Reihenfolge hier ändern.
export const BEREICHE = {
  konzert:   { name: 'Konzert',   wort: 'Konzerte',   breite: 100, farbe: '#FF4F3A' },
  event:     { name: 'Event',     wort: 'Events',     breite: 125, farbe: '#FF9F43' },
  portrait:  { name: 'Portrait',  wort: 'Portraits',  breite: 101, farbe: '#CBD66B' },
  reportage: { name: 'Reportage', wort: 'Reportagen', breite: 80,  farbe: '#4DB8FF' },
  film:      { name: 'Film',      wort: 'Film',       breite: 125, farbe: '#B9A6FF' },
  hochzeit:  { name: 'Hochzeit',  wort: 'Hochzeiten', breite: 84,  farbe: '#FF93A2' },
  anderes:   { name: 'Projekt',   wort: 'Projekte',   breite: 104, farbe: '#F1F3F4' },
};
// Alle Fotos: [id, bereich, breite, höhe, Alternativtext]. Namen und Titel stehen nirgends sichtbar (Aaron, 28.12.), der Alternativtext ist nur für Vorleseprogramme und Suchmaschinen
const F = [
  ['konzert-6','konzert',2400,1600,'Sänger und Gitarrist als Silhouetten vor einer riesigen roten Scheibe.'],
  ['konzert-10','konzert',2400,1600,'Künstler im Anzug auf der Bühnenkante, dahinter ein Festivalgelände voller Menschen bei Nacht.'],
  ['konzert-12','konzert',2400,1600,'Luftschlangen schießen über die Hauptbühne, das Publikum hebt die Hände.'],
  ['konzert-8','konzert',1920,1280,'Künstler springt im Gegenlicht, vorne die Hände der ersten Reihe.'],
  ['konzert-5','konzert',1920,1280,'Sänger reckt das Mikrofon hoch, neben ihm schießen Flammen aus der Bühne.'],
  ['konzert-13','konzert',2400,1600,'Sänger vor zuckenden Blitzen auf der LED-Wand, davor Tänzerinnen im roten Licht.'],
  ['konzert-2','konzert',1920,1280,'Künstler von hinten, der Arm oben, die Luft voller Konfetti.'],
  ['konzert-23','konzert',1920,1280,'Sängerin zeigt mitten in die Kamera.'],
  ['konzert-7','konzert',2400,1600,'DJ hinter dem Pult, Nebelfontänen und Tänzer auf der Bühne.'],
  ['konzert-1','konzert',1920,1280,'Sängerin mit langen Zöpfen im grünen Bühnenlicht.'],
  ['konzert-14','konzert',2400,1600,'Sänger am Bühnenrand, hinter ihm das Festivalpublikum im Tageslicht.'],
  ['konzert-4','konzert',1920,1280,'Künstler mit Skibrille und erhobener Hand vor der LED-Wand.'],
  ['events-5','event',2400,1600,'Zwei Frauen im Schein einer Funkenfontäne mitten in der Feier.'],
  ['event-1','event',1920,1280,'Paar in Satinkleid und Weste auf einem Ball, dahinter tanzende Gäste.'],
  ['events-8','event',2400,1600,'Köche richten unter Wärmelampen Teller an.'],
  ['event-2','event',1365,2048,'Redner mit Mikrofon am Pult, hinter ihm der Ablauf des Abends auf der Leinwand.'],
  ['events-11','event',2400,1600,'Koch mit hoher Mütze setzt in der Großküche die letzten Details auf die Teller.'],
  ['events-7','event',2400,1600,'Zwei Besucherinnen lassen sich vor dem Vereinslogo in der Arena fotografieren.'],
  ['events-10','event',2400,1600,'Fünf Servicekräfte posieren im Küchengang.'],
  ['events-6','event',2400,1600,'Zwei Frauen schauen von der Tribüne ins leere Stadion.'],
  ['events-9','event',2400,1600,'Zwei Köche beim Anrichten, einer salutiert in die Kamera.'],
  ['events-4','event',2400,1600,'Drei Freundinnen posieren im goldenen Treppenhaus eines Clubs.'],
  ['event-19','event',2400,1600,'Gäste im Restaurant an der Panoramafront.'],
  ['portraits-2','portrait',2400,1600,'Frau im gelben Blumenkleid denkt nach, hinter ihr der Reichstag.'],
  ['portrait-4','portrait',1600,2400,'Mann liegt im Gras, einen Halm im Mund, der Blick geht nach oben.'],
  ['portraits-1','portrait',2400,1600,'Zwei Teammitglieder mit verschränkten Armen in ihrem Büro.'],
  ['portrait-8','portrait',1600,2400,'Mann steht hüfthoch im Feld, die Sonne geht hinter ihm unter.'],
  ['portraits-3','portrait',2400,1600,'Moderationspaar in Tracht im Radiostudio, vorne das Mikrofon.'],
  ['reportage-22','reportage',1920,1280,'Einsatzkräfte vor einem Wasserwerfer auf nasser Straße.'],
  ['reportage-3','reportage',1920,1280,'Polizeikette im grünen Rauch einer Demonstration.'],
  ['reportage-7','reportage',1920,1280,'Person im Kapuzenpulli steht vor einem Wasserwerfer mit Blaulicht.'],
  ['reportage-119','reportage',1920,1280,'Demonstrant ruft und hält ein Pappschild gegen Abschiebungen hoch.'],
  ['reportage-20','reportage',1920,1280,'Mann mit Protestschild steht zwischen zwei Polizisten.'],
  ['reportage-2','reportage',1920,1280,'Drei Politiker am Pult einer Pressekonferenz, vorne der Redner im Fokus.'],
  ['reportage-4','reportage',1920,1280,'Brennende Barrikade, dahinter eine Polizeikette im Rauch.'],
  ['reportage-5','reportage',1920,1280,'Redner gestikuliert auf einer Wahlkampfbühne.'],
  ['reportage-21','reportage',1920,1280,'Polizisten beugen sich zu einer sitzenden Gruppe unter einer Brücke.'],
  ['reportage-8','reportage',1920,1280,'Familie mit Pappschild auf einer Klimademo in Berlin.'],
];
// Was gezeigt wird: alle 38 (Aaron, 27.12.), sortiert nach Auftragsart. Die Plätze im Portfolio stehen in KAPITEL (werkzeuge/bauen.mjs), das Stärkste zuerst. Wer hier fehlt, erscheint nirgends auf der Website.
const AUSWAHL = ['konzert-10','event-1','reportage-7','konzert-5','portraits-1','events-5','konzert-23','reportage-22','portraits-2','konzert-6','konzert-12','reportage-119','events-8','konzert-13','portraits-3','konzert-8','reportage-20','events-10','konzert-14','reportage-5','events-11','portrait-8','konzert-1','reportage-2','reportage-3','konzert-2','konzert-4','konzert-7','event-2','events-7','events-9','events-6','event-19','events-4','portrait-4','reportage-21','reportage-4','reportage-8'];
export const FOTOS = AUSWAHL.map(k => { const f = F.find(x => x[0] === k); if (!f) throw Error('Foto fehlt: ' + k); const [id, bereich, w, h, text] = f; return { id, bereich, w, h, text }; });
export const foto = id => FOTOS.find(f => f.id === id);
export const bild = (id, g = 960) => `img/fotos/${id}-${g}.webp`;
