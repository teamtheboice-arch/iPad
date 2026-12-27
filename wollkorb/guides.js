// Eigene Anleitungen. Jeder Schritt trägt seine Zahlen: s = Maschen [Anfang, Ende], r = Reihen, c = Garn (Liste = mehrere Fäden zusammen).
// d = [Maschen je Mal, alle wie viele Reihen, wie oft] und mod = [Teiler, Rest] dienen der Rechenprüfung. [a|b|c] im Text = je Größe.
const GARN = { // Name, Stärke, Gramm, Meter, Aussehen
  nepal: ['DROPS Nepal', 'aran', 50, 75, 'glatt'], merino: ['DROPS Merino Extra Fine', 'dk', 50, 105, 'glatt'], kid: ['DROPS Kid-Silk', 'lace', 25, 210, 'flauschig'], brushed: ['DROPS Brushed Alpaca Silk', 'aran', 25, 140, 'flauschig'],
  snow: ['DROPS Snow', 'superdick', 50, 50, 'dick'], alpaca: ['DROPS Alpaca', 'sport', 50, 167, 'glatt'], tweed: ['DROPS Soft Tweed', 'dk', 50, 130, 'tweed'], cotton: ['DROPS Cotton Light', 'dk', 50, 105, 'glatt'], boucle: ['DROPS Alpaca Bouclé', 'aran', 50, 140, 'flauschig'], verlauf: ['DK-Garn mit Farbverlauf', 'dk', 50, 100, 'glatt']
};
const GRIFF = {
  zus: ['2 zusammenstricken', 'In zwei Maschen auf einmal einstechen und sie wie eine rechte Masche stricken. Aus 2 wird 1.', 'k2tog knitting decrease slow motion'],
  zusl: ['2 links zusammenstricken', 'Von rechts nach links durch zwei Maschen stechen, links stricken.', 'p2tog knitting decrease beginner'],
  dopp: ['Masche verdoppeln', 'Rechts stricken, aber die alte Masche auf der Nadel lassen. Hinten noch einmal einstechen, rechts stricken, erst dann abgleiten lassen. Aus 1 werden 2.', 'kfb knit front and back increase'],
  runde: ['In Runden stricken', 'Rundnadel oder Nadelspiel. Prüfen, dass der Anschlag nicht verdreht ist, dann mit der ersten Masche weiter. Markierer an den Rundenanfang.', 'join knitting in the round without twisting'],
  spiel: ['Nadelspiel', 'Maschen auf 4 Nadeln verteilen, mit der fünften stricken. Den ersten Faden jeder Nadel gut anziehen.', 'double pointed needles knitting beginner'],
  aufn: ['Maschen aufnehmen', 'Mit der Nadel in den Rand stechen, neuen Faden durchholen, Schlinge auf der Nadel lassen. An Seitenrändern 3 aus 4 Reihen.', 'pick up and knit stitches edge'],
  kordel: ['Kordel stricken', 'Mit zwei Nadeln ohne Knopf: rechts stricken, nicht wenden, Maschen ans andere Nadelende schieben, Faden hinten straff ziehen, wieder rechts.', 'i-cord knitting beginner'],
  matr: ['Matratzenstich', 'Teile nebeneinander legen, rechte Seite oben. Links und rechts abwechselnd den Querfaden neben der Randmasche fassen, dann zuziehen. Die Naht verschwindet.', 'mattress stitch knitting seam'],
  dreina: ['Zusammen abketten', 'Beide Nadeln parallel, rechte Seiten innen. Mit einer dritten Nadel je 1 Masche von vorn und hinten zusammenstricken und dabei abketten.', 'three needle bind off'],
  still: ['Maschen stilllegen', 'Maschen mit der Wollnadel auf einen andersfarbigen Faden schieben. Sie warten dort, nichts läuft auf.', 'place stitches on waste yarn holder'],
  zieh: ['Zusammenziehen', 'Faden lang abschneiden, mit der Wollnadel durch alle Maschen führen, Nadel raus, festziehen, innen vernähen.', 'cinch closed knitting hat top'],
  stick: ['Maschenstich', 'Mit der Wollnadel jede V-Masche genau nachfahren: unten herauskommen, oben hinter dem V durch, unten wieder hinein.', 'duplicate stitch knitting tutorial'],
  filz: ['Filzen in der Waschmaschine', 'Mit einer Jeans bei 40 Grad waschen, nur wenig Waschmittel. Danach nass in Form ziehen, mit Handtüchern ausstopfen, flach trocknen. Zu groß? Noch einmal waschen.', 'felting knitted bag washing machine'],
  ring: ['Fadenring', 'Faden um zwei Finger legen, Häkelnadel durch, Faden holen, 1 Luftmasche. Alle Maschen in den Ring arbeiten, dann am Fadenende zuziehen.', 'magic ring crochet beginner'],
  fm: ['Feste Masche', 'Einstechen, Faden holen (2 Schlingen), Faden holen und durch beide ziehen.', 'single crochet beginner slow motion'],
  zun: ['Zunahme häkeln', 'Zwei feste Maschen in dieselbe Masche.', 'single crochet increase amigurumi'],
  abn: ['Abnahme häkeln', 'Nur die vorderen Schlaufen von zwei Maschen aufnehmen, Faden durch beide, dann wie eine feste Masche beenden.', 'invisible decrease amigurumi'],
  loch: ['Umschlag', 'Faden einmal von vorn nach hinten um die rechte Nadel legen. Ergibt ein Löchlein und 1 Masche mehr.', 'yarn over knitting beginner']
};
const RIP = '2 rechts, 2 links im Wechsel', GLATT = 'glatt rechts (Hinreihe rechts, Rückreihe links)';
const AUGE = 'Augen für Kinder unter 3 Jahren aufsticken statt Knopfaugen nehmen';
const tuch = (a, b, every, mid, g, nd, y, strands, note) => ({
  g, nd, y, meas: ['etwa 17 cm breit, 132 cm lang'], ex: ['Maschenmarkierer'], gl: ['zus'], note,
  pcs: [{ n: 'Tuch', al: 1, s: [
    { t: `${a} Maschen anschlagen. Alle Reihen rechts. In jeder ${every}. Reihe die ersten 3 Maschen rechts, dann 1 Masche zunehmen, Rest rechts. ${b - a}-mal, bis ${b} Maschen auf der Nadel sind.`, tip: 'Markierer an die Kante mit den Zunahmen hängen.', s: [a, b], r: (b - a) * every, d: [1, every, b - a], c: strands },
    { t: `${mid} Reihen gerade: alles rechts, nichts zunehmen.`, s: [b, b], r: mid, c: strands },
    { t: `Schmaler werden: in jeder ${every}. Reihe die ersten 3 Maschen rechts, 2 zusammenstricken, Rest rechts. ${b - a}-mal, bis wieder ${a} Maschen da sind. Locker abketten.`, s: [b, a], r: (b - a) * every, d: [-1, every, b - a], c: strands }] }],
  fin: ['Fäden mit der Wollnadel im Rand vernähen.', 'Lauwarm einweichen, ausdrücken, flach auf ein Handtuch legen und in Form ziehen. Trocknen lassen.'] });
const G = {
  halstuch: tuch(5, 37, 6, 168, [22, 42], '3,5 mm, Rundnadel 60 cm', [['merino', '#6f8fc4']], [0], 'Nur rechte Maschen: das beste erste Stück.'),
  mohairtuch: tuch(5, 31, 6, 136, [18, 34], '4,5 mm, Rundnadel 60 cm', [['kid', '#d9cbb0', 'zwei Fäden zusammen']], [0, 0], 'Zwei Fäden zusammen halten: ein Knäuel von außen, eines von innen oder zwei Knäuel nebeneinander.'),
  bonnet: { g: [17, 24], nd: '5 mm, Rundnadel 80 cm', meas: ['Erwachsene, Gesichtskante 42 cm'], y: [['merino', '#e07f95'], ['kid', '#f7bfcb', 'als zweiter Faden dazu']], ex: ['2 Maschenmarkierer', 'Wollnadel'], gl: ['aufn', 'zus', 'kordel', 'matr'],
    pcs: [{ n: 'Haube', s: [
      { t: '71 Maschen anschlagen, beide Garne zusammen. 6 Reihen Rippen: 1 rechts, 1 links im Wechsel, mit 1 rechts enden. Rückreihe so stricken, wie die Maschen erscheinen.', tip: 'Das ist die Kante am Gesicht.', s: [71, 71], r: 6, c: [0, 1], mod: [2, 1] },
      { t: `34 Reihen ${GLATT}.`, s: [71, 71], r: 34, c: [0, 1] },
      { t: 'Hinterkopf: am Anfang der nächsten 2 Reihen je 24 Maschen abketten. Es bleiben 23 in der Mitte. Darüber 34 Reihen glatt rechts, abketten.', tip: 'Ergebnis: ein großes T.', s: [23, 23], r: 34, c: [0, 1], j: 48 }] },
      { n: 'Halsbündchen', s: [{ t: 'Erst die Haube zusammennähen (siehe Zusammensetzen, Punkt 1). Dann an der Halskante aufnehmen: 29 an der ersten Seite, 23 hinten, 29 an der zweiten, zusammen 81.', s: [81, 81], r: 1, c: [0, 1] }, { t: `Eine Reihe: *2 zusammenstricken, 1 rechts* bis zum Ende, es bleiben 54. Dann 7 Reihen ${RIP}, Beginn und Ende mit 2 rechts. Locker abketten.`, s: [54, 54], r: 8, c: [0, 1], j: 27, mod: [4, 2] }] },
      { n: 'Bindeband', x: 2, s: [{ t: '4 Maschen anschlagen und 84 Reihen Kordel stricken (35 cm). Faden durchziehen. Zweites Band genauso.', s: [4, 4], r: 84, c: [0, 1] }] }],
    fin: ['Seitenkanten des Mittelstreifens an die beiden abgeketteten Kanten nähen. So entsteht die Kappe.', 'Nach dem Halsbündchen je ein Band vorn an die Ecken nähen.', 'Fäden vernähen, feucht über eine Schüssel ziehen und trocknen lassen.'] },
  flauschbonnet: { g: [14, 20], nd: '6 mm, Rundnadel 60 cm', meas: ['Erwachsene, Gesichtskante 46 cm'], y: [['brushed', '#3d4fa8', 'zwei Fäden zusammen']], ex: ['7 Maschenmarkierer', 'Wollnadel'], gl: ['zus', 'zieh', 'aufn', 'kordel', 'matr'],
    pcs: [{ n: 'Haube', s: [
      { t: '64 Maschen anschlagen, zwei Fäden zusammen. 4 Reihen kraus rechts (immer rechts), dann 20 Reihen glatt rechts.', tip: 'Beginn ist die Gesichtskante, du strickst nach hinten.', s: [64, 64], r: 24, c: [0, 0] },
      { t: 'Mit Markierern in 8 Abschnitte zu 8 Maschen teilen. In jeder Hinreihe am Ende jedes Abschnitts 2 zusammenstricken: 8 Maschen weniger. Rückreihen links. 7-mal, bis 8 Maschen übrig sind. Zusammenziehen.', s: [64, 8], r: 14, d: [-8, 2, 7], c: [0, 0] }] },
      { n: 'Halsbündchen', s: [{ t: `Erst die runde Naht hinten schließen. Dann an der Halskante 38 Maschen aufnehmen (19 je Seite). 6 Reihen ${RIP}, Beginn und Ende mit 2 rechts. Abketten.`, s: [38, 38], r: 6, c: [0, 0], mod: [4, 2] }] },
      { n: 'Bindeband', x: 2, s: [{ t: '3 Maschen anschlagen, 70 Reihen Kordel (35 cm). Zweites Band genauso.', s: [3, 3], r: 70, c: [0, 0] }] }],
    fin: ['Die Kanten der Abnahmen von der Mitte bis zum Beginn der Abnahmen im Matratzenstich schließen. Die 24 geraden Reihen bleiben offen: das ist der Hals.', 'Bänder vorn an die Ecken nähen.', 'Fäden vernähen, mit einer weichen Bürste vorsichtig aufbürsten.'] },
  faeustlinge: { sz: ['S', 'M', 'L'], g: [22, 30], nd: '3,5 mm, Nadelspiel (Bündchen 3 mm)', meas: ['Handumfang 17 bis 18 cm', 'Handumfang 19 bis 20 cm', 'Handumfang 21 bis 22 cm'], y: [['verlauf', '#f7a8b8']], ex: ['Rest Garn zum Stilllegen', '2 Maschenmarkierer'], gl: ['spiel', 'zus', 'still', 'aufn', 'zieh'], note: 'Rechts und links sind gleich: einfach zweimal stricken.',
    pcs: [{ n: 'Handschuh', x: 2, m: 'rund', s: [
      { t: `[40|44|48] Maschen anschlagen, auf 4 Nadeln verteilen, zur Runde schließen. 21 Runden ${RIP}.`, s: [[40, 44, 48], [40, 44, 48]], r: 21, mod: [4, 0] },
      { t: 'Ab hier nur noch rechts. Vor und nach der ersten Masche einen Markierer setzen: das wird der Daumen. In jeder 3. Runde nach dem ersten und vor dem zweiten Markierer 1 zunehmen. [6|7|7]-mal, bis zwischen den Markierern [13|15|15] Maschen liegen.', s: [[40, 44, 48], [52, 58, 62]], r: [18, 21, 21], d: [2, 3, [6, 7, 7]] },
      { t: 'Die [13|15|15] Daumenmaschen stilllegen. Über der Lücke 1 neue Masche anschlagen, zur Runde schließen: [40|44|48] Maschen. [18|20|24] Runden rechts.', tip: 'Anprobieren: Der kleine Finger soll gerade bedeckt sein.', s: [[40, 44, 48], [40, 44, 48]], r: [18, 20, 24], j: [12, 14, 14] },
      { t: 'Spitze: am Ende jeder der 4 Nadeln 2 zusammenstricken, also 4 weniger je Runde. Zuerst [4|5|5]-mal in jeder 2. Runde, dann [4|4|5]-mal in jeder Runde. 8 Maschen bleiben, zusammenziehen.', s: [[40, 44, 48], 8], r: [12, 14, 15], d: [-4, 1, [8, 9, 10]] }] },
      { n: 'Daumen', x: 2, m: 'rund', s: [{ t: 'Stillgelegte Maschen auf die Nadeln nehmen, an der Lücke 3 Maschen aufnehmen: [16|18|18]. [15|17|18] Runden rechts.', s: [[16, 18, 18], [16, 18, 18]], r: [15, 17, 18] }, { t: 'Eine Runde immer 2 zusammenstricken: [8|9|9] Maschen. Zusammenziehen.', s: [[16, 18, 18], [8, 9, 9]], r: 1 }] }],
    lay: [[0, 0, 0, 0], [1, 9, 8, 24]], fin: ['Kleine Löcher am Daumenansatz mit dem Anfangsfaden schließen.', 'Für gleiche Streifen: beim zweiten Handschuh an derselben Farbe im Verlauf beginnen.'] },
  nordic: { g: [11, 16], nd: '8 mm, Rundnadel 80 cm', meas: ['vor dem Filzen 55 × 40 cm, danach etwa 43 × 29 cm'], y: [['snow', '#3a302e']], ex: ['Reißverschluss-Wäschebeutel oder alte Jeans zum Mitwaschen'], gl: ['runde', 'zus', 'dreina', 'filz'], note: 'Reine Schurwolle nehmen, die nicht „superwash“ ist. Sonst filzt sie nicht.',
    pcs: [{ n: 'Tasche', m: 'rund', s: [
      { t: '120 Maschen anschlagen, zur Runde schließen. 64 Runden rechts.', tip: 'Je ein Markierer am Rundenanfang und nach 60 Maschen: das sind die Seiten.', s: [120, 120], r: 64 },
      { t: 'Öffnung: Vorn und hinten je die mittleren 28 Maschen abketten. An jeder Seite bleiben 32 Maschen (16 vorn, 16 hinten). Jede Seite einzeln glatt rechts: in jeder 4. Reihe an beiden Rändern 2 zusammenstricken, 7-mal, bis 18 Maschen da sind.', s: [32, 18], r: 28, k: 2, d: [-2, 4, 7], j: 56 },
      { t: 'Träger: 44 Reihen gerade über die 18 Maschen. Beide Träger oben zusammen abketten.', s: [18, 18], r: 44, k: 2 }] }],
    fin: ['Boden zunähen.', 'Für einen breiten Boden: Ecken innen zu einem Dreieck falten, 5 cm vor der Spitze quer nähen.', 'Filzen, bis keine Maschen mehr zu sehen sind.'] },
  sweater: { sz: ['S', 'M', 'L', 'XL'], g: [17, 22], nd: '5 mm (Bündchen 4,5 mm), Rundnadel 80 cm, Halsbündchen 40 cm', meas: ['Pulli-Umfang 108 cm, für Brust 80 bis 88', 'Pulli-Umfang 113 cm, für Brust 88 bis 96', 'Pulli-Umfang 122 cm, für Brust 96 bis 104', 'Pulli-Umfang 132 cm, für Brust 104 bis 114'], y: [['nepal', '#8d92a3']], ex: ['Maschenmarkierer', 'Wollnadel'], gl: ['zus', 'matr', 'aufn', 'runde'], note: 'Vier flache Teile, keine Rundungen am Ärmel. Lockerer Sitz mit überschnittener Schulter.',
    pcs: [{ n: 'Rücken', s: [
      { t: `Mit 4,5 mm [94|98|106|114] Maschen anschlagen. 14 Reihen ${RIP}, Beginn und Ende mit 2 rechts. Rückreihe wie die Maschen erscheinen.`, s: [[94, 98, 106, 114], [94, 98, 106, 114]], r: 14, mod: [4, 2] },
      { t: `Mit 5 mm [110|114|118|124] Reihen ${GLATT}. Alle Maschen abketten.`, tip: 'Die mittleren [30|30|32|34] Maschen sind der Hals, je Seite [32|34|37|40] Maschen die Schulter. Mit Markierern merken.', s: [[94, 98, 106, 114], [94, 98, 106, 114]], r: [110, 114, 118, 124] }] },
      { n: 'Vorderteil', s: [
        { t: 'Wie der Rücken: 14 Reihen Rippen mit 4,5 mm, dann mit 5 mm [92|96|100|106] Reihen glatt rechts.', s: [[94, 98, 106, 114], [94, 98, 106, 114]], r: [106, 110, 114, 120], mod: [4, 2] },
        { t: 'Hals: die mittleren [14|14|16|18] Maschen abketten. Jede Seite einzeln weiter. Am Halsrand in jeder 2. Reihe abketten: 3, 2, 1, 1, 1. Danach 8 Reihen gerade. Die [32|34|37|40] Schultermaschen abketten.', tip: 'Zweite Seite spiegelverkehrt.', s: [[40, 42, 45, 48], [32, 34, 37, 40]], r: 18, k: 2, j: [14, 14, 16, 18] }] },
      { n: 'Ärmel', x: 2, s: [
        { t: `Mit 4,5 mm [42|42|46|46] Maschen anschlagen. 16 Reihen ${RIP}, Beginn und Ende mit 2 rechts.`, s: [[42, 42, 46, 46], [42, 42, 46, 46]], r: 16, mod: [4, 2] },
        { t: 'Mit 5 mm glatt rechts. Nach der ersten und vor der letzten Masche je 1 zunehmen: [11|8|8|4]-mal in jeder 6. Reihe, dann [5|10|9|15]-mal in jeder 4. Reihe. Danach gerade bis [90|90|88|86] Reihen. [74|78|80|84] Maschen locker abketten.', s: [[42, 42, 46, 46], [74, 78, 80, 84]], r: [90, 90, 88, 86], d: [2, 4, [16, 18, 17, 19]] }] },
      { n: 'Halsbündchen', m: 'rund', s: [{ t: `Erst beide Schultern nähen. Mit 4,5 mm rund um den Hals aufnehmen: [30|30|32|34] hinten, 16 links, [14|14|16|18] vorn, 16 rechts, zusammen [76|76|80|84]. 8 Runden ${RIP}. Sehr locker abketten.`, tip: 'Vor dem Abketten den Kopf durchstecken.', s: [[76, 76, 80, 84], [76, 76, 80, 84]], r: 8, mod: [4, 0] }] }],
    lay: [[1, 0, 0, 0], [2, [-27.6, -28.8, -31.2, -33.5], [35, 35, 36, 37], 90, 1], [2, [27.6, 28.8, 31.2, 33.5], [35, 35, 36, 37], -90, 1]], fin: ['Schultern zusammennähen.', 'Halsbündchen stricken.', 'Ärmelmitte oben an die Schulternaht legen, Ärmel gerade an Vorder- und Rückenteil nähen.', 'Seiten und Ärmel in einer langen Naht im Matratzenstich schließen.', 'Einweichen, flach auf Maß legen, trocknen lassen.'] },
  lamm: { g: [22, 30], nd: '4 mm, Rundnadel 80 cm', meas: ['etwa 70 × 85 cm'], y: [['merino', '#f7a8b8', 'Decke'], ['merino', '#fffaf0', 'Lamm'], ['merino', '#3a302e', 'Ohr, Hufe, Auge']], add: [0, 20, 8], ex: ['2 Maschenmarkierer', 'Wollnadel', 'Stecknadeln'], gl: ['stick'], chart: 'lamm', note: 'Das Lamm wird hinterher aufgestickt. Sieht aus wie eingestrickt und ist viel leichter.',
    pcs: [{ n: 'Decke', s: [
      { t: '155 Maschen in Rosa anschlagen. 24 Reihen Perlmuster: 1 rechts, 1 links im Wechsel, in jeder Reihe versetzt. Jede Reihe beginnt und endet mit 1 rechts.', s: [155, 155], r: 24, mod: [2, 1] },
      { t: 'Markierer nach 15 Maschen und vor den letzten 15. 208 Reihen: am Rand 15 Maschen Perlmuster, Mitte 125 Maschen glatt rechts, Rand 15 Maschen Perlmuster.', tip: 'Lange Reihen: Podcast an.', s: [155, 155], r: 208 },
      { t: '24 Reihen Perlmuster über alle Maschen, wie am Anfang. Im Muster abketten.', s: [155, 155], r: 24 }] }],
    fin: ['Mitte der glatten Fläche mit Stecknadeln markieren.', 'Lamm nach dem Zählbild im Maschenstich aufsticken: 1 Kästchen = 1 Masche.', 'Fäden innen gut vernähen, damit keine Babyfinger hängen bleiben.', 'Anfeuchten, gerade stecken, trocknen lassen.'] },
  kapuze: { g: [13, 18], nd: '6,5 mm, Rundnadel 60 cm (Bündchen 6 mm)', meas: ['Erwachsene, Halsumfang 55 cm'], y: [['nepal', '#6d5348'], ['brushed', '#8a6a55', 'als zweiter Faden dazu']], ex: ['Maschenmarkierer'], gl: ['runde', 'dreina', 'aufn'],
    pcs: [{ n: 'Kapuze', m: 'rund', s: [
      { t: `Mit 6 mm und beiden Garnen 72 Maschen anschlagen, zur Runde schließen. 32 Runden ${RIP}.`, s: [72, 72], r: 32, c: [0, 1], mod: [4, 0] },
      { t: 'Mit 6,5 mm: 8 Maschen vorn abketten. Ab hier hin und her über 64 Maschen, 58 Reihen glatt rechts.', tip: 'Die 8 Maschen liegen unter dem Kinn.', s: [64, 64], r: 58, c: [0, 1], j: 8 },
      { t: 'Kapuze falten: je 32 Maschen auf zwei Nadeln, rechte Seiten innen. Oben zusammen abketten.', s: [64, 64], r: 1, c: [0, 1] }] },
      { n: 'Gesichtsrand', m: 'rund', s: [{ t: `Mit 6 mm rund ums Gesicht 96 Maschen aufnehmen: 44 je Seite, 8 unten. 6 Runden ${RIP}. Locker abketten.`, s: [96, 96], r: 6, c: [0, 1], mod: [4, 0] }] }],
    fin: ['Fäden vernähen. Feucht hinlegen, trocknen, leicht aufbürsten.'] },
  katzebeige: null, katzegrau: null,
  dumpling: { g: [21, 28], nd: '3,5 mm, Rundnadel 60 cm', meas: ['etwa 29 cm breit, 23 cm hoch'], y: [['cotton', '#cfc3ae']], ex: ['2 Maschenmarkierer'], gl: ['runde', 'dreina'], note: 'Der lange Träger wird durch den kurzen gezogen und schließt die Tasche.',
    pcs: [{ n: 'Beutel', m: 'rund', s: [{ t: '120 Maschen anschlagen, zur Runde schließen. Markierer am Anfang und nach 60 Maschen. 62 Runden rechts.', s: [120, 120], r: 62 }] },
      { n: 'Oberkante', x: 2, s: [{ t: 'An beiden Seiten je 10 Maschen abketten (5 vorn, 5 hinten). Vorn und hinten bleiben je 50. Jede Hälfte einzeln: 6 Reihen kraus rechts. Dann die mittleren 22 abketten, je Seite bleiben 14 Maschen.', s: [50, 50], r: 6 }] },
      { n: 'Langer Träger', x: 2, g: [21, 42], s: [{ t: 'Linke 14 Maschen vorn: 84 Reihen kraus rechts (20 cm). Hinten an derselben Seite genauso. Beide Enden zusammen abketten.', s: [14, 14], r: 84 }] },
      { n: 'Kurzer Träger', x: 2, g: [21, 42], s: [{ t: 'Rechte 14 Maschen vorn: 38 Reihen kraus rechts (9 cm). Hinten genauso. Enden zusammen abketten.', s: [14, 14], r: 38 }] }],
    fin: ['Boden von innen zunähen.', 'Fäden vernähen, feucht glatt ziehen.'] },
  patchwork: { sew: 1 },
  hundepulli: { sz: ['S', 'M', 'L'], g: [13, 18], nd: '6,5 mm, Nadelspiel und Rundnadel 40 cm (Bündchen 6 mm)', meas: ['Brust 34 bis 37 cm, Rücken 30 cm', 'Brust 40 bis 43 cm, Rücken 36 cm', 'Brust 46 bis 49 cm, Rücken 42 cm'], y: [['nepal', '#e9dcc4'], ['brushed', '#efe6d6', 'als zweiter Faden dazu']], ex: ['4 Maschenmarkierer', 'Maßband'], gl: ['spiel', 'zus', 'still', 'aufn'], note: 'Erst messen: Brust hinter den Vorderbeinen, Rücken vom Halsband bis zum Rutenansatz. Windspiele haben oft Brust M und Rücken L: dann im Körper mehr Runden stricken.',
    pcs: [{ n: 'Körper, vom Hals nach hinten', m: 'rund', s: [
      { t: `Mit 6 mm [32|36|40] Maschen anschlagen, zur Runde schließen. 12 Runden ${RIP}.`, s: [[32, 36, 40], [32, 36, 40]], r: 12, c: [0, 1], mod: [4, 0] },
      { t: 'Mit 6,5 mm rechts. 4 Markierer gleichmäßig verteilen. In jeder 2. Runde nach jedem Markierer 1 zunehmen, [5|6|7]-mal: [52|60|68] Maschen.', s: [[32, 36, 40], [52, 60, 68]], r: [10, 12, 14], c: [0, 1], d: [4, 2, [5, 6, 7]] },
      { t: '4 Runden gerade. Dann die Beinschlitze: Bauch [14|16|18] Maschen und Rücken [38|44|50] Maschen getrennt hin und her stricken, je [10|10|12] Reihen glatt rechts.', tip: 'Die nicht gestrickten Maschen stilllegen.', s: [[52, 60, 68], [52, 60, 68]], r: [14, 14, 16], c: [0, 1] },
      { t: 'Wieder zur Runde schließen. [14|18|22] Runden rechts.', s: [[52, 60, 68], [52, 60, 68]], r: [14, 18, 22], c: [0, 1] },
      { t: 'Bauch: die [14|16|18] Bauchmaschen abketten. Rücken weiter: [12|16|20] Reihen glatt rechts, dabei in den ersten 6 Hinreihen an beiden Rändern je 2 zusammenstricken: [26|32|38] Maschen, stilllegen.', s: [[38, 44, 50], [26, 32, 38]], r: [12, 16, 20], c: [0, 1], j: [14, 16, 18], d: [-2, 2, 6] }] },
      { n: 'Saum', m: 'rund', s: [{ t: `Rundum aufnehmen: Rückenmaschen, beide Schrägen und Bauch, zusammen [56|72|84]. 4 Runden ${RIP}, locker abketten.`, s: [[56, 72, 84], [56, 72, 84]], r: 4, c: [0, 1], mod: [4, 0] }] },
      { n: 'Beinchen', x: 2, m: 'rund', s: [{ t: `Um den Schlitz [16|16|20] Maschen aufnehmen. [9|12|14] Runden rechts, dann 3 Runden ${RIP}. Abketten.`, s: [[16, 16, 20], [16, 16, 20]], r: [12, 15, 17], c: [0, 1], mod: [4, 0] }] }],
    fin: ['Fäden vernähen, vorsichtig aufbürsten.', 'Anprobe: Der Hund soll sich hinsetzen und laufen können, nichts darf an den Achseln scheuern.'] },
  pfeilraupe: { g: [21, 42], nd: '3,5 mm, Rundnadel 100 cm', meas: ['etwa 110 cm lang, 57 cm tief'], y: [['alpaca', '#6f9a4c']], ex: ['Maschenmarkierer'], gl: ['loch', 'zus'], note: 'Ein schräges Tuch, das nur an einer Seite wächst.',
    pcs: [{ n: 'Tuch', al: 1, s: [
      { t: '3 Maschen anschlagen. Alle Reihen rechts. In jeder 4. Reihe die ersten 2 Maschen rechts, 1 zunehmen, Rest rechts. So weiter bis 60 Maschen.', tip: 'Markierer an die Zunahmeseite.', s: [3, 60], r: 228, d: [1, 4, 57] },
      { t: 'Genauso weiter bis 120 Maschen. Dazu nach jeder 6. Zunahmereihe eine Lochreihe: 2 rechts, dann *1 Umschlag, 2 zusammenstricken*, die letzten 1 oder 2 Maschen rechts. Die Maschenzahl bleibt dabei gleich.', s: [60, 120], r: 240, d: [1, 4, 60] }] }],
    fin: ['Sehr locker abketten, sonst rollt die Kante.', 'Einweichen, Spitzen mit Stecknadeln herausziehen, trocknen lassen.'] },
  huendchen: { g: [24, 32], nd: '3 mm', meas: ['etwa 28 cm lang, liegend'], y: [['tweed', '#a5714f'], ['tweed', '#efe6d6', 'Hufe und Flecken']], add: [6, 12], ex: ['Füllwatte, etwa 100 g', 'Schwarzes Garn für Auge und Nase', 'Wollnadel, Stecknadeln'], gl: ['dopp', 'zus', 'zieh', 'matr', 'stick'], note: `Fest stricken, damit keine Watte durchkommt. ${AUGE}.`,
    pcs: [{ n: 'Körper', m: 'ball', s: [
      { t: '10 Maschen anschlagen. Glatt rechts, in jeder Hinreihe zunehmen: jede Masche verdoppeln (20), jede 2. verdoppeln (30), jede 3. verdoppeln (40), jede 5. verdoppeln (48).', s: [10, 48], r: 8 },
      { t: '40 Reihen glatt rechts.', s: [48, 48], r: 40 },
      { t: 'In jeder Hinreihe 8 weniger: *4 rechts, 2 zusammen* (40), *3 rechts, 2 zusammen* (32), *2 rechts, 2 zusammen* (24). Rückreihen links.', s: [48, 24], r: 6, d: [-8, 2, 3] }, { t: 'Hals: 6 Reihen gerade, abketten.', s: [24, 24], r: 6 }] },
      { n: 'Kopf', m: 'ball', s: [
        { t: '10 Maschen anschlagen. In jeder Hinreihe zunehmen: jede verdoppeln (20), jede 2. (30), jede 5. (36).', s: [10, 36], r: 6 }, { t: '10 Reihen gerade.', s: [36, 36], r: 10 },
        { t: 'Hinreihen: *4 rechts, 2 zusammen* (30), *3 rechts, 2 zusammen* (24). 4 Reihen gerade. *2 rechts, 2 zusammen* (18).', s: [36, 18], r: 10 }, { t: 'Schnauze: 4 Reihen gerade. *1 rechts, 2 zusammen* (12), Rückreihe links, immer 2 zusammen (6). Zusammenziehen.', s: [18, 6], r: 7 }] },
      { n: 'Bein', x: 4, m: 'ball', s: [{ t: '14 Maschen in Braun anschlagen, 36 Reihen glatt rechts.', s: [14, 14], r: 36 }, { t: 'Huf in Creme: 6 Reihen, dann immer 2 zusammen (7). Zusammenziehen.', s: [14, 7], r: 7, c: [1] }] },
      { n: 'Ohr', x: 2, s: [{ t: '12 Maschen anschlagen, 14 Reihen glatt rechts.', s: [12, 12], r: 14 }, { t: 'In jeder Hinreihe am Anfang und Ende 2 zusammenstricken, 5-mal. 2 Maschen abketten.', s: [12, 2], r: 10, d: [-2, 2, 5] }] },
      { n: 'Schwänzchen', m: 'ball', s: [{ t: '8 Maschen anschlagen, 8 Reihen glatt rechts. Immer 2 zusammen (4), zusammenziehen.', s: [8, 4], r: 9 }] }],
    lay: [[4, 0, 1, -70], [2, 3, -2, 130], [2, 14, -2, 100], [0, 0, 0, 90], [1, 18, 1, 80], [2, 5, -1, 150], [2, 16, -1, 118], [3, 21, 3, -25]], fin: ['Körper, Kopf und Beine an der langen Kante schließen, dabei stopfen. Beine nur locker füllen, damit sie knicken.', 'Kopf schräg an den Hals nähen, als läge er auf den Vorderbeinen.', 'Ohren unten falten und seitlich annähen. Beine und Schwanz feststecken, anschauen, dann nähen.', 'Augen als geschlossene Bögen sticken, Nase in Schwarz. Creme-Flecken im Maschenstich auf den Rücken.'] },
  snuggle: { g: [15, 19], nd: '6 mm, Rundnadel 80 cm', meas: ['vor dem Filzen 44 × 25 cm, Träger 40 cm. Danach etwa 35 × 19 cm, Träger 30 cm'], y: [['nepal', '#3a302e', 'Farbe 1'], ['nepal', '#b9b4ae', 'Farbe 2']], ex: ['2 Maschenmarkierer', 'alte Jeans zum Mitwaschen'], gl: ['runde', 'zus', 'dreina', 'filz'], note: 'Alle 6 Runden die Farbe wechseln. Den anderen Faden innen mitführen, locker lassen.',
    pcs: [{ n: 'Tasche', m: 'rund', s: [
      { t: '132 Maschen in Farbe 1 anschlagen, zur Runde schließen. 48 Runden rechts, alle 6 Runden Farbe wechseln: 8 Streifen.', s: [132, 132], r: 48, c: [0, 1], sp: 1 },
      { t: 'Öffnung: vorn und hinten je die mittleren 26 abketten. An jeder Seite bleiben 40 Maschen. Jede Seite einzeln glatt rechts, Streifen weiter: in jeder 4. Reihe an beiden Rändern 2 zusammen, 12-mal, bis 16 Maschen da sind.', s: [40, 16], r: 48, k: 2, c: [0, 1], sp: 1, d: [-2, 4, 12], j: 52 },
      { t: '28 Reihen gerade. Beide Träger oben zusammen abketten.', s: [16, 16], r: 28, k: 2, c: [0, 1], sp: 1 }] }],
    fin: ['Boden zunähen, Ecken leicht rund nähen.', 'Fäden vernähen, dann filzen.'] },
  mohairtop: { sz: ['S', 'M', 'L'], g: [15, 20], nd: '5,5 mm, Rundnadel 80 cm', meas: ['Umfang 88 cm', 'Umfang 96 cm', 'Umfang 104 cm'], y: [['brushed', '#f7a8b8', 'unten'], ['brushed', '#c4122f', 'Band'], ['brushed', '#8fb4e8', 'oben']], ex: ['4 Maschenmarkierer', 'Rest Garn zum Stilllegen'], gl: ['zus', 'still', 'runde', 'aufn', 'matr'], note: 'Von unten nach oben. Die offenen Seiten entstehen, weil das rosa Teil oben schmaler wird. Etwas durchsichtig: ein Top drunter.',
    pcs: [{ n: 'Rosa Teil', x: 2, s: [
      { t: '[66|72|78] Maschen in Rosa anschlagen. 4 Reihen 1 rechts, 1 links. Dann 16 Reihen glatt rechts.', s: [[66, 72, 78], [66, 72, 78]], r: 20, mod: [2, 0] },
      { t: 'Ausschnitt an der Seite: in jeder Hinreihe am Anfang und Ende 2 zusammenstricken, 10-mal. [46|52|58] Maschen stilllegen. Zweites Teil genauso.', s: [[66, 72, 78], [46, 52, 58]], r: 20, d: [-2, 2, 10] }] },
      { n: 'Band und Brust', m: 'rund', s: [
        { t: 'In Rot: [46|52|58] Maschen Vorderteil rechts, 20 neue anschlagen, [46|52|58] Rückenteil, 20 neue anschlagen. Zur Runde schließen: [132|144|156]. 8 Runden rechts.', s: [[132, 144, 156], [132, 144, 156]], r: 8, c: [1] }, { t: 'In Hellblau 16 Runden rechts.', s: [[132, 144, 156], [132, 144, 156]], r: 16, c: [2] }] },
      { n: 'Rücken oben', s: [{ t: 'Arbeit in Vorder- und Rückenteil teilen, je [66|72|78]. An beiden Seiten 4 abketten: [58|64|70]. [36|38|40] Reihen glatt rechts, abketten.', s: [[58, 64, 70], [58, 64, 70]], r: [36, 38, 40], c: [2] }] },
      { n: 'Vorne oben', s: [{ t: 'Wie der Rücken, aber nur [24|26|28] Reihen.', s: [[58, 64, 70], [58, 64, 70]], r: [24, 26, 28], c: [2] }, { t: 'Hals: mittlere 18 abketten. Jede Seite einzeln: am Halsrand in jeder Hinreihe 2 zusammen, 4-mal. Dann gerade bis 12 Reihen. [16|19|22] Maschen abketten.', s: [[20, 23, 26], [16, 19, 22]], r: 12, k: 2, c: [2], d: [-1, 2, 4], j: 18 }] },
      { n: 'Ärmel', x: 2, m: 'rund', s: [{ t: 'Erst die Schultern nähen. Um das Armloch [60|64|68] Maschen aufnehmen, davon 8 unten. 13 Runden rechts, 3 Runden 1 rechts, 1 links. Locker abketten.', s: [[60, 64, 68], [60, 64, 68]], r: 16, c: [2], mod: [2, 0] }] }],
    fin: ['Die geraden 20 Reihen des rosa Teils seitlich zusammennähen. Darüber bleibt es offen.', 'Schultern schließen, dann die Ärmel stricken.', 'Fäden vernähen, aufbürsten. Halsrand rollt sich weich nach außen, das darf so.'] },
  ombre: { sz: ['S', 'M', 'L'], g: [17, 22], nd: '5 mm, Rundnadel 80 cm', meas: ['Hüfte bis 94 cm', 'Hüfte bis 100 cm', 'Hüfte bis 110 cm'], y: [['kid', '#fffaf0', 'Weiß'], ['kid', '#f7bfcb', 'Hellrosa'], ['kid', '#e07f95', 'Rosa']], ex: ['Gummiband 3 cm breit, Taille minus 4 cm', 'Unterrock oder kurze Leggings, der Stoff ist durchsichtig'], gl: ['runde', 'dopp'], note: 'Immer zwei Fäden zusammen. Der Verlauf entsteht, weil immer nur ein Faden die Farbe wechselt.',
    pcs: [{ n: 'Rock, vom Bund nach unten', m: 'rund', dn: 1, s: [
      { t: 'Zwei Fäden Weiß. [152|160|176] Maschen anschlagen, zur Runde schließen. 10 Runden rechts, 1 Runde links (Faltkante), 10 Runden rechts.', s: [[152, 160, 176], [152, 160, 176]], r: 21, c: [0, 0], mod: [8, 0] },
      { t: 'Zwei Fäden Weiß, 24 Runden. In jeder 12. Runde 8 Maschen gleichmäßig verteilt zunehmen.', s: [[152, 160, 176], [168, 176, 192]], r: 24, c: [0, 0], d: [8, 12, 2] },
      { t: '1 Faden Weiß und 1 Faden Hellrosa, 24 Runden. Weiter in jeder 12. Runde 8 zunehmen.', s: [[168, 176, 192], [184, 192, 208]], r: 24, c: [0, 1], d: [8, 12, 2] },
      { t: 'Zwei Fäden Hellrosa, 24 Runden, 2-mal 8 zunehmen. Dann 16 Runden gerade.', s: [[184, 192, 208], [200, 208, 224]], r: 40, c: [1, 1], d: [8, 12, 2] },
      { t: 'Rüsche: 1 Faden Hellrosa, 1 Faden Rosa. In einer Runde jede Masche verdoppeln: [400|416|448]. 10 Runden rechts.', s: [[400, 416, 448], [400, 416, 448]], r: 11, c: [1, 2], j: [-200, -208, -224] },
      { t: 'Zwei Fäden Rosa, 11 Runden rechts. Sehr locker abketten.', s: [[400, 416, 448], [400, 416, 448]], r: 11, c: [2, 2] }] }],
    fin: ['Bund an der Faltkante nach innen legen, annähen, 4 cm offen lassen. Gummi einziehen, zusammennähen, Lücke schließen.', 'Feucht aufhängen, Rüsche mit den Fingern in Wellen legen.'] },
  hase: { g: [24, 32], nd: '3 mm', meas: ['etwa 24 cm hoch, Ohren 9 cm'], y: [['merino', '#e9dcc4']], add: [6], ex: ['Füllwatte, etwa 50 g', 'Garnrest für Augen und Nase', 'Wollnadel'], gl: ['dopp', 'zus', 'zieh', 'matr'], note: `Flach gestrickt, dann zugenäht. ${AUGE}.`,
    pcs: [{ n: 'Körper mit Kopf', m: 'ball', s: [
      { t: '10 Maschen anschlagen. Glatt rechts, in jeder Hinreihe zunehmen: jede verdoppeln (20), jede 2. (30), jede 5. (36).', s: [10, 36], r: 6 }, { t: '28 Reihen gerade: der Bauch.', tip: 'In die letzte Reihe einen andersfarbigen Faden legen: das wird der Hals.', s: [36, 36], r: 28 }, { t: '18 Reihen gerade: der Kopf.', s: [36, 36], r: 18 },
      { t: 'Hinreihen: *1 rechts, 2 zusammen* (24), immer 2 zusammen (12), immer 2 zusammen (6). Rückreihen links. Zusammenziehen.', s: [36, 6], r: 6 }] },
      { n: 'Schlappohr', x: 2, s: [{ t: '5 Maschen anschlagen. In jeder Hinreihe an beiden Rändern 1 zunehmen, 3-mal: 11 Maschen.', s: [5, 11], r: 6, d: [2, 2, 3] }, { t: '18 Reihen glatt rechts.', s: [11, 11], r: 18 }, { t: 'In jeder Hinreihe an beiden Rändern 2 zusammen, 3-mal. 5 Maschen abketten.', s: [11, 5], r: 6, d: [-2, 2, 3] }] },
      { n: 'Arm', x: 2, m: 'ball', s: [{ t: '12 Maschen anschlagen, 20 Reihen glatt rechts. Immer 2 zusammen (6), zusammenziehen.', s: [12, 12], r: 20 }] },
      { n: 'Bein', x: 2, m: 'ball', s: [{ t: '14 Maschen anschlagen, 24 Reihen glatt rechts. Immer 2 zusammen (7), zusammenziehen.', s: [14, 14], r: 24 }] }],
    lay: [[0, 0, 0, 0], [1, -2.2, 17, 205], [1, 2.2, 17, 155], [2, -2, 9.5, 215], [2, 2, 9.5, 145], [3, -1.4, 1, 185], [3, 1.4, 1, 175]], fin: ['Rückennaht schließen, stopfen, unten zunähen. Faden am Hals durch alle Maschen ziehen, festziehen, verknoten.', 'Arme und Beine zunähen und füllen, annähen.', 'Ohren oben am Kopf annähen, sie hängen von selbst.', 'Gesicht sticken: zwei Punkte, ein kleines Y als Nase.'] }
};
const katze = (g, nd, y, body, limb, ex, note) => ({ g, nd, y, craft: 'haekeln', meas: [`etwa ${g[1] === 15 ? 44 : 50} cm lang mit Beinen`], ex, note, gl: ['ring', 'fm', 'zun', 'abn', 'zieh'], pcs: [
  { n: 'Körper, von unten', m: 'ball', s: [
    { t: 'Fadenring mit 6 festen Maschen. Runde 2: jede verdoppeln (12). Runde 3: jede 2. verdoppeln (18). Runde 4: jede 3. (24). Runde 5: jede 4. (30). Runde 6: jede 5. (36).', tip: 'Markierer in die erste Masche jeder Runde. Es wird eine Spirale, nie schließen.', s: [6, 36], r: 6, c: [body] },
    { t: 'Runde 7 bis 16: 36 feste Maschen.', s: [36, 36], r: 10, c: [body] }, { t: 'Runde 17: *4 Maschen, 1 Abnahme* (30). Runde 18 bis 21: 30 feste Maschen. Jetzt anfangen zu stopfen.', s: [36, 30], r: 5, c: [body] }, { t: 'Runde 22: *3 Maschen, 1 Abnahme* (24). Runde 23 bis 27: 24 feste Maschen.', s: [30, 24], r: 6, c: [body] },
    { t: 'Runde 28: *2 Maschen, 1 Abnahme* (18). Runde 29 bis 33: 18 feste Maschen. Runde 34: *1 Masche, 1 Abnahme* (12). Runde 35 bis 38: 12 feste Maschen. Langer Faden zum Annähen.', tip: 'Den Hals nur weich füllen, dann schlackert der Kopf.', s: [24, 12], r: 11, c: [body] }] },
  { n: 'Kopf', m: 'ball', s: [{ t: 'Runde 1 bis 6 wie beim Körper: 6 bis 36 Maschen.', s: [6, 36], r: 6, c: [limb] }, { t: 'Runde 7 bis 11: 36 feste Maschen. Augen zwischen Runde 8 und 9 setzen, 9 Maschen Abstand.', s: [36, 36], r: 5, c: [limb] }, { t: 'Runde 12: *4, 1 Abnahme* (30). Runde 13: *3, 1 Abnahme* (24). Runde 14: *2, 1 Abnahme* (18). Runde 15: *1, 1 Abnahme* (12). Stopfen.', s: [36, 12], r: 4, d: [-6, 1, 4], c: [limb] }] },
  { n: 'Ohr', x: 2, m: 'ball', s: [{ t: 'Fadenring mit 4 festen Maschen. Runde 2: jede verdoppeln (8). Runde 3: 8 feste Maschen. Flach drücken.', s: [4, 8], r: 3, c: [limb] }] },
  { n: 'Bein', x: 2, m: 'ball', s: [{ t: 'Fadenring mit 6 festen Maschen. 17 Runden mit 6 festen Maschen. Nicht stopfen.', s: [6, 6], r: 18, c: [limb] }] },
  { n: 'Arm', x: 2, m: 'ball', s: [{ t: 'Fadenring mit 6 festen Maschen. 13 Runden mit 6 festen Maschen.', s: [6, 6], r: 14, c: [limb] }] },
  { n: 'Schwanz', m: 'ball', s: [{ t: 'Fadenring mit 5 festen Maschen. 21 Runden mit 5 festen Maschen.', s: [5, 5], r: 22, c: [limb] }] }],
lay: [[0, 0, 0, 0], [1, 0, 24, 0], [2, -3, 32, -15], [2, 3, 32, 15], [3, -2, 1, 185], [3, 2, 1, 175], [4, -2, 19, 200], [4, 2, 19, 160]], fin: ['Offene Kante des Kopfes auf den Hals nähen, zweimal rundum.', 'Ohren oben an die Ecken, Arme direkt unter den Hals, Beine unten, Schwanz hinten.', 'Gesicht: kleine Nase sticken. Alles kräftig ziehen: Nichts darf sich lösen.'] });
G.katzebeige = katze([14, 15], 'Häkelnadel 5 mm', [['nepal', '#c99a86']], 0, 0, ['2 Sicherheitsaugen 10 mm', 'Füllwatte, etwa 100 g', 'Maschenmarkierer'], `Zuerst diese Katze, dann die flauschige. ${AUGE}.`);
G.katzegrau = katze([12, 13], 'Häkelnadel 6 mm', [['boucle', '#5f6f98', 'Körper, zwei Fäden zusammen'], ['brushed', '#7f8aa6', 'Kopf, Arme, Beine, zwei Fäden zusammen']], 0, 1, ['2 Sicherheitsaugen 18 mm, bernsteinfarben', 'Füllwatte, etwa 120 g', 'Maschenmarkierer', 'weiche Bürste'], `Maschen mit dem Finger ertasten, man sieht sie kaum. ${AUGE}.`);
G.katzegrau.pcs.forEach(p => p.s.forEach(s => s.c = [s.c[0], s.c[0]])); G.katzegrau.fin.push('Kopf und Pfoten kräftig aufbürsten.');

/* ---------- Rechnen ---------- */
const at = (v, z) => Array.isArray(v) ? v[z] : v, zs = g => g.sz ? g.sz.length : 1;
const ballsFor = (need, bm) => Math.ceil(need / bm); // Reserve steckt schon im Bedarf
const perM = (g, craft) => 100 / g[0] * (craft === 'haekeln' ? 6.5 : 3.17) / 1000; // Meter Faden je Masche
function calc(g, z) { // Meter je Garn, 15 % Reserve, auf 10 gerundet
  if (g.sew) return []; const m = g.y.map((_, i) => at(g.add?.[i], z) || 0);
  for (const p of g.pcs) for (const s of p.s) { const n = (at(s.s[0], z) + at(s.s[1], z)) / 2 * at(s.r, z) * (s.k || 1) * (p.x || 1) * perM(p.g || g.g, g.craft), c = s.c || [0]; c.forEach(i => m[i] += n / (s.sp ? c.length : 1)); }
  return g.y.map(([k, col, role], i) => { const [n, w, gr, bm, tex] = GARN[k], need = Math.ceil(m[i] * 1.15 / 10) * 10; return { n, w, g: gr, bm, tex, c: col, role, need, balls: ballsFor(need, bm) }; });
}
const txt = (t, z) => t.replace(/\[([^\]]*\|[^\]]*)\]/g, (_, l) => l.split('|')[z]);
const LAMM = [ // x = Weiß, o = Dunkel
  '..................oo................................',
  '.................oooo...............................',
  '................ooooo...............................',
  '...............oooooo...............................',
  '.........xxxxxoooooo................................',
  '........xxxxxoooooo.................................',
  '.......xxxxxxoooo...................................',
  '.......xxoxxxxoo............................xxx.....',
  '......xxxooxxxxxx...........................xxx.....',
  '......xxxoxxxxxxx..........................xxxx.....',
  '....xxxxxxxxxxxxx..........................xxx......',
  '...ooxxxxxxxxxxxxx.......xxxxxxx..........xxxx......',
  '...oooxxxxxxxxxxxxx...xxxxxxxxxxxxxxx.....xxx.......',
  '...oooxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx.xxxx.......',
  '...xoxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx........',
  '....xx....xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx........',
  '..............xxxxxxxxxxxxxxxxxxxxxxxxxxxxx.........',
  '..............xxxxxxxxxxxxxxxxxxxxxxxxxxxxx.........',
  '...............xxxxxxxxxxxxxxxxxxxxxxxxxxxx.........',
  '................xxxxxxxxxxxxxxxxxxxxxxxxxxx.........',
  '.................xxxxxxxxxxxxxxxxxxxxxxxxxx.........',
  '.................xxxxxxxxxxxxxxxxxxxxxxxxx..........',
  '.................xxxxxxxxxxxxxxxxxxxxxxxxx..........',
  '.................xxxxxxxxxxxxxxxxxxxxxxxxx..........',
  '..................xxxxxxxxxxxxxxxxxxxxxxxxx.........',
  '.................xxxxxxxxxxxxxxxxxxxxxxxxxxx........',
  '......oo........xxxxxxxxxxxxx.....xxxx.xxxxxxxxxo...',
  '.....ooooox....xxxxxxxxxxxx........xxxx.xxxxxxxooo..',
  '.....oooooxxxxxxxxxxxxx............xxxx..xxxxxxoooo.',
  '......ooooxxxxxxxx.xxxx.............xxxx..xxxxxooooo',
  '.......oooxxxxxxx..xxx..............xxxx...xxxxxoooo',
  '.........xxxxxxx..xxxx...............xxx.........ooo',
  '.............xx...xxx................xxxx.........o.',
  '.................xxxx.................xxxxx.........',
  '................xxxx..................xxxxxxx.......',
  '...............xxxxx...................xxxxxoo......',
  '.............oxxxxx......................xxoooo.....',
  '...........ooooxxxx.......................xooooo....',
  '..........oooooxx...........................oooo....',
  '..........ooooox............................ooooo...',
  '..........oooox..............................ooo....',
  '..........ooo.......................................'
];

/* ---------- Schnittmuster Hündchen: Maße in cm, Nahtlinien ---------- */
const SCHNITT = (() => {
  const curve = (pts, closed) => { const n = pts.length, o = [], q = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; if (b[2] && c[2]) { o.push([b[0], b[1]]); continue; } for (let k = 0; k < 8; k++) { const t = k / 8, f = j => .5 * (2 * b[j] + (c[j] - (b[2] ? b[j] : a[j])) * t + (2 * (b[2] ? b[j] : a[j]) - 5 * b[j] + 4 * c[j] - (c[2] ? c[j] : d[j])) * t * t + (3 * b[j] - (b[2] ? b[j] : a[j]) - 3 * c[j] + (c[2] ? c[j] : d[j])) * t * t * t); o.push([f(0), f(1)]); } }
    if (!closed) o.push(pts[n - 1].slice(0, 2)); return o; };
  const len = l => l.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - l[i][0], p[1] - l[i][1]), 0);
  // Seitenteil, Nase links. 1 am Ende = Ecke
  const kopf = curve([[.4, 6.4, 1], [1.6, 4.9], [3.6, 3.9], [5.4, 1.6], [8, .7], [10.2, 2], [10.9, 4.4], [10.6, 7, 1]]);        // Nase bis Nacken
  const ruecken = curve([[10.6, 7, 1], [12, 8.6], [15, 9.2], [17.6, 10.2], [18.4, 12, 1]]);                                    // Nacken bis Schwanz
  const unten = curve([[18.4, 12, 1], [18.3, 15.5], [18, 20.5, 1], [15.4, 20.5, 1], [15.2, 17], [13.6, 15], [11.4, 15.1], [9.6, 16.4], [9.4, 20.5, 1], [6.8, 20.5, 1], [6.9, 15], [6.6, 11.6, 1]]); // Schwanz, Beine, Brust
  const kehle = curve([[6.6, 11.6, 1], [6.4, 9.6], [4.4, 8.4], [1.6, 8], [.4, 6.4, 1]]);
  let steg = len(kopf); const bw = [.35, 1, 1.5, 2.3, 2.6, 2, .35];
  const rand = () => curve(bw.map((w, i) => [3 - w, i / 6 * steg, i === 0 || i === 6 ? 1 : 0])); for (let i = 0; i < 6; i++) steg *= len(kopf) / len(rand()); // Kante genau so lang wie am Kopf
  const li = rand(), re = curve(bw.map((w, i) => [3 + w, i / 6 * steg, i === 0 || i === 6 ? 1 : 0])).reverse();
  const bauch = curve([[6.6, 11.6, 1], [10, 12.9], [14.6, 12.9], [18.4, 12, 1]]);
  return { teile: [
    { n: 'Seite', x: '2-mal, einmal gespiegelt', p: [...kopf, ...ruecken, ...unten, ...kehle], w: 19, h: 21, m: [[...kopf.at(-1), 'Nacken'], [6.6, 11.6, 'Brust'], [18.4, 12, 'Schwanz']], auge: [4.6, 4.9] },
    { n: 'Bauch mit Innenbeinen', x: '2-mal, einmal gespiegelt', p: [...bauch, ...unten], w: 19, h: 21, m: [[6.6, 11.6, 'Brust'], [18.4, 12, 'Schwanz']], off: [6, 11] },
    { n: 'Kopfstreifen', x: '1-mal', p: [...li, ...re], w: 6, h: steg, m: [[3, 0, 'Nase'], [3, steg, 'Nacken']] },
    { n: 'Ohr', x: '4-mal', p: curve([[0, 6.6, 1], [.5, 2.6], [2.4, 0, 1], [4.3, 2.4], [4.4, 6.6, 1]], true), w: 5, h: 7, m: [] },
    { n: 'Schwanz', x: '2-mal', p: curve([[0, 0, 1], [3.4, .3], [6.4, 1.1, 1], [3.2, 1.9], [0, 2.2, 1]], true), w: 7, h: 3, m: [] }], check: { kopf: len(kopf), streifen: len(li) } };
})();
Object.assign(G.patchwork, { craft: 'naehen', meas: ['etwa 19 cm lang, 20 cm hoch'], stoff: 'Stoffreste, zusammen etwa 60 × 50 cm', nd: 'Nähmaschine, Nadel 80, Stich 2 mm', ex: ['Stoffreste in 4 bis 6 Mustern', 'Füllwatte, etwa 100 g', '2 große Knopfaugen', 'kleine schwarze Nase', 'Nähgarn, Stecknadeln, Stift'], note: AUGE + '. Dünne, feste Baumwolle franst wenig und lässt sich gut in Rundungen legen.', gl: [], y: [], pcs: [],
  steps: ['Schnitt ausdrucken oder auf Karopapier übertragen: 1 Kästchen = 1 cm. Teile ausschneiden.', 'Patchwork: Reste zu zwei Flächen von etwa 25 × 25 cm zusammennähen, Nähte flach bügeln. Daraus die beiden Seiten schneiden.', 'Alle Teile auf die Stoffrückseite legen und umranden. Mit 0,7 cm Nahtzugabe ausschneiden. Seiten und Bauchteile je einmal spiegeln.', 'Die 2 Bauchteile rechts auf rechts an der oberen Kante zusammennähen. In der Mitte 6 cm zum Wenden offen lassen.', 'Kopfstreifen an die erste Seite stecken: Nase auf Nase, Nacken auf Nacken. Nähen, dann an die zweite Seite.', 'Rücken vom Nacken bis zum Schwanz schließen. Schwanz nähen, wenden, füllen und dabei mitfassen. Kehle von der Nase bis zur Brust schließen.', 'Bauchteil einsetzen: Brust auf Brust, Schwanz auf Schwanz. Rund um die Beine nähen. In Rundungen bis kurz vor die Naht einschneiden.', 'Durch die Bauchöffnung wenden. Zuerst Schnauze und Pfoten fest stopfen, dann den Rest. Öffnung von Hand schließen.', 'Je 2 Ohrteile zusammennähen, unten offen lassen, wenden, unten einmal falten, von Hand annähen.', 'Augen und Nase fest annähen, Krallen mit drei Stichen aufsticken.'] });
