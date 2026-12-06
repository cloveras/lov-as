# Løv AS

Nettsiden til Løv AS, et privat investeringsselskap i Oslo, og organisasjonskartet som ligger gjemt bak den: [løv.net](https://xn--lv-lka.net/).

![Organisasjonskartet til Løv AS i 3D, sett utenfra](docs/img/org-oversikt.jpg)

Tolv av lederne, slik kartet ser ut når hver av dem er valgt:

![Galleri: tolv valgte titler i organisasjonskartet](docs/img/galleri.jpg)

## Innhold

- [Selskapet](#selskapet)
- [Forsiden](#forsiden)
- [Organisasjonen](#organisasjonen)
- [Slik brukes kartet](#slik-brukes-kartet)
- [Teknikken](#teknikken)
- [Mappene](#mappene)
- [Bygge, endre og publisere](#bygge-endre-og-publisere)
- [Logo og bannere](#logo-og-bannere)
- [Tredjepartskode](#tredjepartskode)
- [Lisens](#lisens)
- [In English](#in-english)

## Selskapet

| | |
|---|---|
| Navn | Løv AS |
| Virksomhet | Privat investeringsselskap |
| Organisasjonsnummer | 938 636 087 |
| Adresse | Kastellhagen 2, 1176 Oslo |
| Nettsted | [løv.net](https://xn--lv-lka.net/) |
| LinkedIn | [linkedin.com/company/løv-as](https://www.linkedin.com/company/l%C3%B8v-as/) |

Dette er alt nettsiden sier om selskapet. Organisasjonskartet lenger ned er oppdiktet.

## Forsiden

Forsiden er svart, med navnet, én linje om hva selskapet er, og organisasjonsnummer og adresse nederst. Et mykt lys driver over flaten, én runde på 40 sekunder. Lyset tegnes én gang med støy i, så overgangen fra lyst til mørkt blir jevn og uten ringer, og siden bare flyttes det. Navnet får et langsomt skinn hvert 14. sekund. Når musen er på siden, følger lyset pekeren, og på en telefon kommer det straks dit fingeren trykker, følger den, og blir stående i to sekunder etter at den slipper.

<p>
  <img src="docs/img/forside.jpg" alt="Forsiden på skjerm, med «Org» midt i et blink" width="68%">
  <img src="docs/img/forside-mobil.jpg" alt="Forsiden på telefon, med «Org» midt i et blink" width="20%">
</p>

Lenkene på forsiden har ingen understrek eller annen merking. Når musen peker på en, blir den invers: lys bakgrunn og svart tekst. Ordet «Org» i «Org.nr.» nederst på siden er en slik lenke. Den går til organisasjonskartet. Etter tre sekunder begynner ordet å blinke, slik det ser ut når musen peker på det: ett kort blink annethvert sekund. Med «reduser bevegelse» slått på blinker det bare hvis bevegelse er slått på i organisasjonskartet.

Forsiden er den eneste siden søkemotorer får indeksere. Den har beskrivelse, kanonisk adresse, Open Graph-bilde, strukturerte data (`Organization`, `WebSite` og `WebPage` i JSON-LD), og ved siden av ligger `robots.txt`, `sitemap.xml`, `llms.txt` og `manifest.json`. Organisasjonskartet er merket `noindex` og står ikke i nettstedskartet.

<p>
  <img src="site/og.png" alt="Bildet som vises når lenken deles" width="55%">
  <img src="site/icon-512.png" alt="Ikonet" width="18%">
</p>

## Organisasjonen

Organisasjonen er fiksjon. Ingen av titlene er stillinger i Løv AS, og ingen av dem viser til virkelige personer.

Kartet ligger på [løv.net/org.html](https://xn--lv-lka.net/org.html). Hver kule er en tittel, hver hel linje er «rapporterer til», og hver stiplet linje er en forbindelse på tvers.

### Nøkkeltall

| | |
|---|---|
| Titler | 1176 |
| Ulike titler | 1054 |
| Ledere, altså titler med noen under seg | 265 |
| Titler uten noen under seg | 911 |
| Nivåer fra Eier og ned | 9 |
| Rapporteringslinjer | 1175 |
| Stiplede forbindelser på tvers | 277 |
| Titler med forbehold i parentes | 150 |

Forbeholdene i parentes er slike som `(vikar)`, `(fungerende)`, `(påtroppende)`, `(i permisjon)`, `(på prøve)`, `(innleid)`, `(avviklet)`, `(med opprykk)`, `(med nedrykk)`, `(på papiret)`, `(i teorien)` og `(uten portefølje)`. Lengst ned i hierarkiet, på niende nivå, sitter Troisième secrétaire, Omgangsskolelærer, Praktikant (ulønnet) og én Analytiker.

### Toppen

Eier sitter øverst og har egen Sjåfør, Åndelig veileder og Personlig assistent. Under Eier står Tyrann, Eierens nevø med Arving (påtroppende), Eier (på papiret) og Styreleder. Styret har Styreleder (påtroppende), Nestleder i styret (fungerende), Styremedlem (sovende), Styremedlem (våken), Varamedlem og Æresmedlem, og dessuten Ordstyrer og Protokollfører. Alt annet ligger under Administrerende direktør (CEO), som har 27 ledere under seg, og i tillegg egen Sjåfør, Mental trener og Personlig assistent.

Tallene i figuren er antall titler under hver leder.

```mermaid
flowchart LR
  eier["Eier"] --> tyrann["Tyrann"]
  eier --> nevo["Eierens nevø"]
  nevo --> arving["Arving (påtroppende)"]
  eier --> styreleder["Styreleder"]
  styreleder --> styret["Styret: 8"]
  styreleder --> ceo["Administrerende direktør (CEO)"]
  ceo --> oldermann["Oldermann: 138"]
  ceo --> cto["Teknologidirektør (CTO): 110"]
  ceo --> arr["Arrangementsdirektør (CEvO): 98"]
  ceo --> cio["Investeringsdirektør (CIO): 94"]
  ceo --> coo["Driftsdirektør (COO): 80"]
  ceo --> cino["Innovasjonsdirektør (CINO): 78"]
  ceo --> gruve["Gruvedirektør: 70"]
  ceo --> cfo["Finansdirektør (CFO): 47"]
  ceo --> rektor["Rector magnificus: 47"]
  ceo --> chro["Personaldirektør (CHRO): 38"]
  ceo --> amb["Ambassadeur extraordinaire et plénipotentiaire: 32"]
  ceo --> eiendom["Eiendomsdirektør: 31"]
  ceo --> hoff["Hoffmarskalk: 31"]
  ceo --> andre["16 andre ledere: 229"]
```

### Lederne under administrerende direktør

| Leder | Titler under | Direkte under | Noen av dem |
|---|---:|---:|---|
| Oldermann | 138 | 56 | Bergmester, Havnefogd med Skipsreder og Fisker, Grovsmed, Boktrykker, Husholderske, Laugsmester, Skipper |
| Teknologidirektør (CTO) | 110 | 24 | Chief AI Officer (CAIO), Sikkerhetsdirektør (CISO), Utviklingssjef, Plattformsjef, Distinguished Engineer |
| Arrangementsdirektør (CEvO) | 98 | 10 | Executive Vice President of Fest, Dansegulv, Bar, Stemning og Gjester, Leder av festkomiteen, Bryllupsplanlegger, Russepresident |
| Investeringsdirektør (CIO) | 94 | 11 | Managing Partner, Engleinvestor, Såkorninvestor, Fondsforvalter, Due diligence-leder, Porteføljeforvalter, Exit-ansvarlig |
| Driftsdirektør (COO) | 80 | 8 | Ekspedisjonssjef, Mellomleder med Døgenikt, Fusentast og Tomsemikkel, Vaktmester, Chauffør, Resepsjonist, Direksjonssekretær |
| Innovasjonsdirektør (CINO) | 78 | 19 | Innovasjonssjef, Head of Innovation, Corporate Venture Lead, Tjenestedesigner, Fremtidsforsker, Chief Disruption Officer |
| Gruvedirektør | 70 | 10 | Sjefsgeolog, Gruvesjef, Sjef for sjeldne jordarter, Oppredningssjef, Batterimineralsjef |
| Finansdirektør (CFO) | 47 | 15 | Regnskapsfører, Controller, Kapitalforvalter, Sjeføkonom, Skattefut, Myntmester |
| Rector magnificus | 47 | 18 | Dekan, Prorektor, Bibliotekar, Første opponent, Evig student, og Filosof under Dekan |
| Personaldirektør (CHRO) | 38 | 7 | Personalsjef, Chief Happiness Officer, Evil Director of Human Resources med Chief Bearer of Grudge (CBG), Kontorkatt, Kontorplante |
| Ambassadeur extraordinaire et plénipotentiaire | 32 | 14 | Ministre plénipotentiaire, Chargé d'affaires, Consul général, Chef du protocole, Ambassadør med Aspirant |
| Eiendomsdirektør | 31 | 4 | Eiendomsbesitter med Gårdeier, Grunneier og Godseier, Arkitekt, Byggherre, Eiendomsmegler |
| Hoffmarskalk | 31 | 18 | Dirigent, Hoffnarr, Trubadur, Livlege, Stallmester, Kammerherre, Amtmann |
| Sportssjef | 30 | 14 | Lagkaptein, Lagets lege, Personlig trener, Upersonlig trener, Mekaniker i følgebilen |
| Forskningssjef (fungerende) | 24 | 7 | Seniorforsker, Fysiker, Kjemiker, Data scientist |
| Markedsdirektør (CMO) | 28 | 18 | Thought leader, Tankeleder, Growth Hacker, Evangelist, Selger med Støvsugerselger |
| Juridisk direktør (CLO) | 21 | 12 | Advokat, Sakfører, Sorenskriver, Personvernombud, Compliance-direktør |
| Pointy-Haired Boss | 20 | 11 | Engineer, Intern, Consultant (overpriset), Head of Marketing (rotte) |
| Chef de cuisine | 20 | 6 | Souschef, Chef, Sommelier, Maître d'hôtel, Kaffekoker |
| Ansvarlig redaktør | 12 | 10 | Avismann, Sykkelreparatør, Oljesjeik, Ornitolog, Racerfører |
| Rådgiver | 12 | 6 | Rådgiver (innleid), Seniorrådgiver, Spesialrådgiver, Utredningsleder, Besserwisser, Rådgiverens rådgiver |
| Høvding | 11 | 11 | Sachem, Sagamore, Krigshøvding, Fredshøvding, Stifinner |
| Risikodirektør (CRO) | 10 | 9 | Hufsa, Dommedagsprofet, Bekymringsansvarlig, Varsler |
| Overdirektør | 9 | 4 | Direktør (fungerende), Direktør (uten portefølje), Underdirektør, Disponent |
| People and Operations | 8 | 8 | Chief of Staff, Head of People, People Partner, Onboarding-ansvarlig, Offboarding-ansvarlig |
| Visekonsernsjef | 8 | 5 | Konsernsjef (i permisjon), Konstituert nestleder, Bærekraftsdirektør, Transformasjonsdirektør |
| Chief Vision Officer | 6 | 6 | Chief Synergy Officer, Senior Vice President of Buzzwords, Direktør for direktører |
| Produktdirektør (CPO) | 6 | 3 | Senior produktsjef, Veikartansvarlig, Kravspesifikatør |
| Supreme Ruler, Dogbert's New Ruling Class | 4 | 4 | Network Administrator (hund), Tech Support (hund) |

Flest direkte under seg har Oldermann (56), Administrerende direktør (30) og Teknologidirektør (24). Innovasjonsdirektør har 19. Rector magnificus, Markedsdirektør og Hoffmarskalk har 18 hver.

### Gruver og sjeldne jordarter

Gruvedirektør leder geologi, gruvedrift, oppredning, batterimineraler, dyphavsmineraler, konsesjoner, geopolitikk og deponi, og en Asteroidegruvedirektør (påtroppende) som ikke har noen under seg ennå.

<p>
  <img src="docs/img/org-gruvedirektor.jpg" alt="Gruvedirektør valgt" width="49%">
  <img src="docs/img/org-gruvesjef.jpg" alt="Gruvesjef valgt" width="49%">
</p>

Gruvesjef har to skift med fire Gruvearbeidere hver, Skytebas med Lunteholder, og Kanarifugl med Kanarifugl (vikar). Sjef for sjeldne jordarter har blant andre Neodym-ansvarlig, Dysprosium-jeger, Terbium-megler, Fensfeltet-entusiast og Den eneste som kan stave praseodym.

![Sjef for sjeldne jordarter valgt](docs/img/org-sjeldne-jordarter.jpg)

### Teknologi og kunstig intelligens

Teknologidirektør (CTO) har den største moderne avdelingen. Chief AI Officer (CAIO) leder Head of AI Safety, AI-forsker, Maskinlæringsingeniør og Agentorkestrator, og har LLM-hvisker, Context engineer, Vibe-koder og Chief Prompt Officer direkte under seg. Agentorkestrator har Agent (autonom), Agent (under oppsyn) og Agent (venter på godkjenning).

<p>
  <img src="docs/img/org-teknologidirektor.jpg" alt="Teknologidirektør valgt" width="49%">
  <img src="docs/img/org-chief-ai-officer.jpg" alt="Chief AI Officer valgt" width="49%">
</p>

Utviklingssjef har tre Prosjektledere med hvert sitt team av Utviklere og innleide Konsulenter, der det første teamet også har en Innvikler, og dessuten Overtrykker, som har Undertrykker over Tastaturtrykker og Knapptrykker. Plattformsjef har Chaos Gorilla med Chaos Monkey, Brannslukker, Flaskehals og Syndebukk. Produktdirektør (CPO) rapporterer rett til administrerende direktør og har Senior produktsjef med tre Produktsjefer.

![Utviklingssjef valgt, med tre prosjektledere](docs/img/org-utviklingssjef.jpg)

### Økonomi, personal og drift

Sjeføkonom har to Seniorøkonomer med tre Økonomer hver. People and Operations rapporterer rett til administrerende direktør.

<p>
  <img src="docs/img/org-sjefokonom.jpg" alt="Sjeføkonom valgt" width="49%">
  <img src="docs/img/org-people-and-operations.jpg" alt="People and Operations valgt" width="49%">
</p>

### Innovasjon

Innovasjonsdirektør (CINO) har 78 titler under seg. Innovasjonssjef og Head of Innovation har samme jobb på hvert sitt språk, og Leder for digital transformasjon har Head of Digital Transformation under seg. Corporate Venture Lead har Inkubatorleder, Akseleratorleder og Enhjørningsrøkter. Tjenestedesigner har Design Thinking-fasilitator med Forvalter av gule lapper, Tusjansvarlig og Isbryter. Chief Disruption Officer har både Disruptør og Disruptør (disruptert), og Leder for innovasjonslaben har Pilotprosjektleder (evig), Sakkosekkforvalter og Bordtennisansvarlig.

![Innovasjonsdirektør (CINO) valgt](docs/img/org-innovasjonsdirektor.jpg)

### Venture og oppstart

Investeringsdirektør (CIO) har 94 titler under seg. Managing Partner har General Partner, Limited Partner og Kommandittist, og nederst en Praktikant (ulønnet). Engleinvestor har Superengel, Erkeengel, Skytsengel og Engel (fallen). Såkorninvestor har Pre-såkorninvestor med Pre-pre-såkorninvestor, og dessuten Rik onkel. Porteføljeforvalter har selskapene: Gründer (lovende) med Medgründer (utvannet), Seriegründer (fjerde forsøk) med Pivotør, Sologründer med Kontorhund, og Daglig leder i zombieselskap med Siste ansatt. Rundt dem står Pitchetrener med Hockeykølletegner og Økosystembygger med Mentor (uoppfordret) og LinkedIn-profet.

![Investeringsdirektør (CIO) valgt](docs/img/org-investeringsdirektor.jpg)

### Eiendom

Eiendomsdirektør har 31 titler under seg. Eiendomsbesitter har Gårdeier med Husvert, Vicevert og Leieboer (oppsagt), Grunneier med Bortfester, Tomtespekulant og Nabo (i tvist), og Godseier med Proprietær, Forpakter og Skogeier, som igjen har Arborist og Trepleier (ufaglært). Arkitekt har Landskapsarkitekt, Byplanlegger, Luftslottarkitekt og Arkitekt (uten oppdrag). Byggherre og Eiendomsmegler har tre titler hver.

![Eiendomsdirektør valgt](docs/img/org-eiendomsdirektor.jpg)

### Arrangement

Arrangementsdirektør (CEvO) har 98 titler under seg, og de fleste lederne er visepresidenter. Fem Executive Vice Presidents deler festen mellom seg: Fest, Dansegulv, Bar, Stemning og Gjester. Under dem sitter 14 Senior Vice Presidents, blant dem Senior Vice President of Vorspiel, of Nachspiel og of Dagen derpå, og under dem igjen Vice President of Bare én til, of Anger, of Champagne, of Potetgull, of Ballonger og of Tomgods. Senior Vice President of Musikk har DJ med DJ (tar ikke ønsker) og DJ (onkel med spilleliste), Kapellmester med Saksofonist (uoppfordret), og Karaokevert med Karaokesanger (overmodig). Senior Vice President of Dans har Koreograf, Danser, Danser (motvillig), Limbodanser, Poloneseleder, Veggpryd og Luftgitarist. Ellers finnes Toastmaster (ufrivillig), Taler (for lang), Gjest (ubuden), Dørvakt (streng), Finner av gjenglemte jakker og Medlem av festkomiteen (meldt på av andre).

![Arrangementsdirektør (CEvO) valgt](docs/img/org-arrangementsdirektor.jpg)

### Laug, hoff, universitet og sport

Oldermann leder de gamle håndverkene og embetene, og er den lederen i kartet som har flest under seg.

<p>
  <img src="docs/img/org-oldermann.jpg" alt="Oldermann valgt" width="49%">
  <img src="docs/img/org-hoffmarskalk.jpg" alt="Hoffmarskalk valgt" width="49%">
</p>
<p>
  <img src="docs/img/org-rector-magnificus.jpg" alt="Rector magnificus valgt" width="49%">
  <img src="docs/img/org-sportssjef.jpg" alt="Sportssjef valgt" width="49%">
</p>

### Titler som flere har

24 titler finnes flere steder i kartet. Til sammen har 146 kuler en slik tittel. Alle andre titler er unike.

| Tittel | Antall | Hvor |
|---|---:|---|
| Analytiker | 12 | Tre under Senioranalytiker, resten én og én rundt i avdelingene |
| Utvikler | 9 | Tre team under hver sin Prosjektleder |
| Forsker | 8 | Under tre Seniorforskere |
| Gruvearbeider | 8 | Fire på dagskift, fire på nattskift |
| Optimist | 8 | Markedsdirektør, Chief Happiness Officer, Chief Vision Officer, Innovasjonsdirektør og Investeringsdirektør |
| Personlig assistent | 8 | Eier, Styreleder og seks direktører |
| Konsulent | 7 | Fire under Seniorkonsulent, tre innleid i utviklerteamene |
| Sekretær | 7 | Tre under Direksjonssekretær, resten hos hver sin leder |
| Sjåfør | 7 | Fire under Chauffør, og én hver for Eier, administrerende direktør og Mekaniker i følgebilen |
| Assistent | 6 | Én hver hos seks ledere |
| Kontorist | 6 | Under Kontorsjef |
| Misantrop | 6 | To under Evil Director of Human Resources, resten spredt |
| Pessimist | 6 | Tre under Risikodirektør, resten hos revisjon, controller og jus |
| Prosjektleder | 6 | Tre under Utviklingssjef, tre under Mellomleder |
| Økonom | 6 | Under to Seniorøkonomer |
| Jurist | 5 | Fire under Advokat, én under Personvernombud |
| Mental trener | 5 | To under Sportssjef, resten hos hver sin leder |
| Åndelig veileder | 5 | Eier, Tyrann, Chief Happiness Officer, Kirkeverge og Risikodirektør |
| Soussjef | 5 | Nestleder hos Disponent, Gruvesjef, Plattformsjef, Kontorsjef og Personalsjef |
| Geolog | 4 | Under Sjefsgeolog |
| Ortoped | 4 | Tre under Lagets lege, én under Livlege |
| Seniorforsker | 3 | Under Forskningssjef (fungerende) |
| Produktsjef | 3 | Under Senior produktsjef |
| Seniorøkonom | 2 | Under Sjeføkonom |

### Forbindelser på tvers

De stiplede linjene kommer fra tre kilder. 278 er definert, og 277 tegnes. En forbindelse faller bort hvis den treffer en som finnes fra før, eller går fra en tittel til den selv, og det skjer én gang med dagens liste.

**111 par som er valgt for hånd.** Noen av dem:

| Fra | Til |
|---|---|
| Kanarifugl | Varsler |
| Kanarifugl | Kontorkatt |
| Kontorkatt | Head of Marketing (rotte) |
| Sjef for sjeldne jordarter | GPU-innkjøper |
| Direktør for dyphavsmineraler | Ubåtkaptein |
| Gruvedirektør | Bergmester |
| Optimist | Pessimist |
| Misantrop | Chief Happiness Officer |
| Mental trener | Åndelig veileder |
| Tyrann | Evil Director of Human Resources |
| Undertrykker | Tyrann |
| Soussjef | Souschef |
| Enhjørningsrøkter | Stallmester |
| Idéknuser | Finansdirektør (CFO) |
| Rik onkel | Eierens nevø |
| Kontorhund | Kontorkatt |
| Holder of the Negatives from Last Year's Christmas Party | Juleborddirektør |
| Luftslottarkitekt | Chief Vision Officer |
| Chaos Monkey | Site Reliability Engineer (på vakt) |
| Accounting Troll | Kreativ bokfører |
| Sufflør | Den som alltid sitter på mute |
| Gullgraver | Growth Hacker |

**Ti knutepunkter** som alle later til å ha noe med. Hvem de kobles til, trekkes tilfeldig.

| Tittel | Forbindelser |
|---|---:|
| Kaffeansvarlig | 30 |
| Hufsa | 28 |
| Han som vet hvor nøkkelen er | 14 |
| Mellomleder | 12 |
| Evil Director of Human Resources | 10 |
| Finansdirektør (CFO) | 10 |
| Rådgiver | 8 |
| Varsler | 6 |
| Hoffnarr | 5 |
| Eierens nevø | 4 |

**40 helt tilfeldige.** Tilfeldighetene har organisasjonsnummeret som frø, så kartet er likt hver gang siden lastes.

## Slik brukes kartet

| Du gjør | Kartet gjør |
|---|---|
| Ingenting | Skyen snur seg mot venstre, én runde på 55 sekunder, og gløden puster. Lyspulser går mellom titlene, og de best forbundne kulene popper én og én |
| Drar | Ruller skyen fritt i alle retninger, også over toppen og rundt igjen |
| Ruller eller kniper | Zoomer |
| Peker på en kule med musen | Viser tittelen, hvem den rapporterer til og antall forbindelser. Kulen blir stående stille under pekeren. Det gjelder bare når musen selv flyttes bort på kulen: en kule som driver inn under en mus som ligger i ro, teller ikke, så dreiingen går jevnt. Med hele skyen i bildet dreier resten sakte videre rundt den, og kulene i bakgrunnen popper fortsatt; nærmere inn stopper dreiingen |
| Klikker eller trykker på en kule | Flyr inn, lyser opp tittelen, dem den er knyttet til og linjen opp til Eier, og sender en puls nedover til alle under |
| Trykker Esc eller klikker på bakgrunnen | Flyr ut igjen |
| Trykker dele-ikonet i boksen med den valgte tittelen | Deler en lenke til tittelen: på telefon åpnes delingsarket, ellers kopieres lenken |
| Trykker portrett-ikonet i boksen med den valgte tittelen | Lar deg velge et bilde som settes på akkurat den tittelen |
| Trykker «Visualiser» nederst og velger et bilde | Gir bildet en tittel, flyr dit og viser bildet rundt og i gråtoner der tittelen sitter. Dele-ikonet lager da ett bilde av det hele |
| Drar i det runde bildet, og kniper eller ruller på det | Flytter og zoomer bildet i sirkelen, så du bestemmer hva som vises. Tittelen blir den samme |
| Trykker «Søk» nederst, eller tasten / | Åpner et søkefelt øverst. Opptil seks titler som passer, vises mens du skriver, og den du velger, flyr kartet til |

<p>
  <img src="docs/img/org-mobil.jpg" alt="Kartet på telefon" width="30%">
  <img src="docs/img/org-mobil-valgt.jpg" alt="En valgt tittel på telefon, med portrett-ikon og dele-ikon i boksen" width="30%">
  <img src="docs/img/org-mobil-sok.jpg" alt="Søk på telefon" width="30%">
</p>

Slik ser «Visualiser» ut: boksen som ber om et bilde, bildet der tittelen sitter, det samme bildet beskåret, og bildet som deles. Det delte bildet har «LØV AS» og «Privat investeringsselskap» øverst, som på forsiden, og løv.net nederst. Bildet i eksempelet er en tegnet figur.

<p>
  <img src="docs/img/org-mobil-bildeboks.jpg" alt="Boksen som ber om et bilde" width="24%">
  <img src="docs/img/org-mobil-visualiser.jpg" alt="Et bilde har fått tittelen Asteroidegruvedirektør (påtroppende), og boksen sier hvordan det beskjæres" width="24%">
  <img src="docs/img/org-mobil-beskaret.jpg" alt="Det samme bildet, zoomet inn og flyttet" width="24%">
  <img src="docs/img/org-delebilde.jpg" alt="Bildet som deles: Løv AS øverst, kartet, portrettet og tittelen" width="24%">
</p>

På telefon står skyen på høykant, kulene er større, gløden svakere og skriften i boksen med den valgte tittelen større. Et trykk velger tittelen, og et trykk til slipper den.

## Teknikken

Kartet er én HTML-fil og ett JavaScript-bibliotek som ligger på samme server. Det eneste som hentes fra et annet nettsted, er statistikkskriptet fra Google, se [Statistikk](#statistikk).

| Del | Hva |
|---|---|
| [three.js](https://threejs.org/) 0.187 | WebGL, glød (`UnrealBloomPass`), tåke og støv |
| [3d-force-graph](https://github.com/vasturiano/3d-force-graph) 1.80.3 | Grafen, kamerastyringen og partiklene langs linjene |
| [d3-force-3d](https://github.com/vasturiano/d3-force-3d) 3.0.8 | Kreftene som legger ut grafen |
| [esbuild](https://esbuild.github.io/) 0.28 | Pakker det over til `graph3d.min.js`, 921 kB, 250 kB komprimert |
| [d3](https://d3js.org/) 7.9.0 | Den flate reserveutgaven, `org-2d.html` |

Det som er laget for denne siden, ligger i [`src/org-app.js`](src/org-app.js):

- **Kuler og lys.** Hver tittel er en kule uten skyggelegging. Størrelsen og lysstyrken følger antall forbindelser, og gløden puster langsomt.
- **Dybde.** Tåken følger kameraet, så forsiden av skyen er lys og baksiden mørk uansett avstand. Bak ligger 1600 støvkorn.
- **Kamera.** Siden velger selv én avstand som holder hele skyen i bildet gjennom hele runden og hele nikket, så skyen ikke vokser og krymper mens den snur seg. På en bred skjerm fyller skyen rundt to tredeler av bredden og fire femdeler av høyden. Til en valgt tittel flyr den inn så tittelen og naboene fyller bildet. Skyen kan rulles fritt, uten stopp rett over eller under, og «opp» følger med; den langsomme dreiingen og nikkingen går rundt det opp-et. Tilbake til hele skyen retter kameraet seg opp igjen og legger seg i starthøyden.
- **Navn.** Titlene tegnes på et eget lerret over grafen, de med flest forbindelser først, og et navn som ville dekket et annet, tegnes ikke. Rundt en valgt tittel får også noen av kulene som driver forbi, navnet sitt: opptil tre foran den valgte og tre bak, omtrent like svake som kulene selv. Et navn blir stående så lenge kulen er i bildet, og samme tittel vises ikke to ganger.
- **Form.** På brede skjermer er skyen en flat skive, på høye skjermer en søyle.
- **Søk.** Feltet har samme utseende som boksen med den valgte tittelen. Treffene rangeres etter om tittelen begynner med det som er skrevet, så om et ord i den gjør det, og til slutt etter antall forbindelser. Aksenter spiller ingen rolle, så `secretaire` finner «Deuxième secrétaire». En tittel flere har, vises med sjefen bak.
- **Lenke til en tittel.** Adressen følger den valgte tittelen, for eksempel `org.html#direktor-fungerende`, uten å legge noe i nettleserens historikk. En tittel flere har, får sjefen med: `org.html#soussjef/disponent`. Den som åpner en slik lenke, ser først hele skyen og flys så inn til tittelen. En lenke som ikke passer med noen tittel, åpner kartet som vanlig.
- **Visualiser.** Bildet åpnes og behandles i nettleseren og sendes ingen steder; siden har ingen tjener som tar imot noe. Bildet beskjæres til et kvadrat fra midten og gjøres om til gråtoner. Etterpå kan utsnittet flyttes og zoomes inntil åtte ganger ved å dra, knipe eller rulle i det runde bildet; tittelen følger det første utsnittet og endres ikke. Tittelen regnes ut fra bildet: det deles i 8 × 8 felt, hvert felt er lysere eller mørkere enn snittet, og det mønsteret peker ut én av titlene. Samme bilde gir derfor alltid samme tittel, også etter at telefonen har lagret det på nytt. Fra portrett-ikonet i tittelboksen er tittelen gitt, og bildet settes på den. Kameraet går nær nok til at sjefen og de under kommer klar av bildet, og tittelen med bildet står en tidel av høyden under midten, så det er plass til lederne over. Bildet som deles, settes sammen av kartet slik det ser ut i øyeblikket, portrettet og tittelen: på telefon åpnes delingsarket, og sammen med bildet går en tekst med tittelen og lenken til den, ellers lagres bildet som fil.
- **Myke overganger.** Rotasjonen bremser og tar seg opp over omtrent ett sekund, og kameraet flyr til og fra en tittel med myk start og myk stopp.
- **Hensyn.** Med «reduser bevegelse» slått på står skyen stille, og kameraet flytter seg uten flyturer. Bunnteksten får da lenken «Slå på bevegelse», som slår bevegelsen på i den nettleseren.
- **Feilsøking.** `org.html?debug` skriver sidens tilstand i hjørnet: redusert bevegelse, pekertype, valgt tittel, rotasjon, bilder per sekund og skriptfeil. Nederst telles rutene som kom for sent (`late`), den lengste av dem, og antall geometrier i grafikkminnet, som skal stå stille. De åtte siste sene rutene står under, hver med tidspunkt, lengde, pulser underveis (`p`), sekunder siden siste dekret (`d`) og skriptets tid i ruten før (`js`).
- **Reserve.** Uten WebGL sender siden deg til `org-2d.html`, som viser de samme titlene flatt.

![Den flate reserveutgaven](docs/img/org-2d.jpg)

### Statistikk

Alle sidene laster [`site/stats.js`](site/stats.js), som sender sidevisninger til Google Analytics 4 uten å lagre noe på den besøkendes enhet. Oppskriften er [mySociety sin](https://github.com/mysociety/cookieless_ga4) (MIT): kapslene Googles kode skriver, når aldri nettleserens lager. Skriptet holder dem i sidens minne, så treffene fra én sidevisning hører sammen, og de er borte når siden lukkes. Hver sidevisning får dermed en ny, tilfeldig klient-ID. Derfor betyr «brukere» i rapportene sidevisninger, og ingen kjennes igjen fra én sidevisning til den neste.

Organisasjonskartet sender i tillegg to hendelser. `select_content` sendes når en tittel blir valgt, med tittelen i `content_id` og måten i `content_type`: `tittel` (klikk, søk eller endret adresse), `delt lenke` (siden ble åpnet med en lenke til tittelen) eller `bilde` (tittelen ble gitt til et bilde under «Visualiser»). `share` sendes når en tittel er delt, med tittelen i `content_id` og måten i `method`: `delingsark`, `lenke kopiert`, `bilde delt` eller `bilde lagret`. Et delingsark som lukkes uten å dele, telles ikke. Bildet selv sendes aldri.

Måle-ID-en står øverst i filen og hører til eiendommen «løv.net» i Analytics-kontoen «Løv AS». [`personvern.html`](site/personvern.html) forklarer dette for dem som besøker nettstedet.

## Mappene

| Mappe | Innhold |
|---|---|
| [`site/`](site/) | Det som ligger på serveren, fil for fil |
| [`src/`](src/) | Kildene til `site/org.html` og de engelske sidene: [`org-head.html`](src/org-head.html), [`org-app.js`](src/org-app.js), [`titles-en.tsv`](src/titles-en.tsv) og [`build.py`](src/build.py) |
| [`src/bundle/`](src/bundle/) | Oppskriften på `site/graph3d.min.js` |
| [`design/`](design/) | HTML-sidene logo, bannere, delebilde og galleriet øverst er laget fra |
| [`design/linkedin/`](design/linkedin/) | Ferdige bilder til LinkedIn |
| [`docs/`](docs/) | Skjermbildene i dette dokumentet (`img/`) og skriptet som tar dem (`shoot.mjs`) |
| [`tools/`](tools/) | [`figures.mjs`](tools/figures.mjs) regner ut tallene om tittellisten, [`publish.sh`](tools/publish.sh) laster opp og sjekker |

Filene i `site/`:

| Fil | Hva |
|---|---|
| `index.html` | Forsiden |
| `org.html` | Organisasjonskartet i 3D. Bygges, endres ikke for hånd |
| `personvern.html` | Hva nettstedet registrerer om besøk. Lenket fra alle sidene, indekseres ikke |
| `stats.js` | Statistikk til Google Analytics uten informasjonskapsler |
| `org-2d.html` | Den flate reserveutgaven. Her ligger tittellisten |
| `graph3d.min.js` | three.js og 3d-force-graph i én fil. Bygges |
| `d3.min.js` | d3, til reserveutgaven |
| `og.png`, `favicon.ico`, `favicon.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` | Delebilde og ikoner |
| `manifest.json`, `robots.txt`, `sitemap.xml`, `llms.txt` | For nettlesere, søkemotorer og språkmodeller |
| `.htaccess` | Setter UTF-8 som tegnsett |
| `en/index.html`, `en/org.html`, `en/org-2d.html`, `en/privacy.html` | De samme sidene på engelsk. Bygges, endres ikke for hånd |

## Bygge, endre og publisere

### Legge til eller endre titler

Tittellisten har ett hjem: blokken `const ORG` i [`site/org-2d.html`](site/org-2d.html). Én tittel per linje, og to mellomrom innrykk betyr «rapporterer til linjen over med mindre innrykk».

```text
Gruvedirektør
  Gruvesjef
    Skiftleder (dag)
      Gruvearbeider
      Gruvearbeider
```

- En tittel kan bare stå ett sted, med mindre den er ført opp i `SEVERAL` rett under listen.
- Forbindelser på tvers legges i `DOTTED_PAIRS`, og knutepunktene i `DOTTED_HUBS`.
- Står en tittel to steder uten å være i `SEVERAL`, eller viser et par til en tittel som ikke finnes, stopper siden med en feilmelding i konsollen.

Bygg så 3D-siden på nytt:

```sh
python3 src/build.py
```

Skriptet setter sammen `src/org-head.html`, tittellisten fra `site/org-2d.html` og `src/org-app.js` til `site/org.html`. Det bygger også de engelske sidene i `site/en/`, se [Engelsk utgave](#engelsk-utgave). En ny eller endret tittel må derfor ha en linje i [`src/titles-en.tsv`](src/titles-en.tsv), ellers stopper skriptet og sier hvilken tittel som mangler.

Regn så ut tallene i dette dokumentet på nytt, og før dem inn under Nøkkeltall, i figuren og i tabellen over lederne:

```sh
node tools/figures.mjs
```

Skriptet kjører sidens egen kode, så tallene er det sidene tegner. Det stopper med en feilmelding hvis to titler ville fått samme lenke.

### Engelsk utgave

Forsiden, organisasjonskartet, reserveutgaven og personvernsiden finnes på engelsk under [løv.net/en/](https://xn--lv-lka.net/en/). Lenken «EN» står sist på linjen nederst på hver norske side, og «NO» på de engelske.

De engelske sidene skrives ikke for hånd. `python3 src/build.py` lager dem av de norske ved å bytte ut ordene:

- Titlene kommer fra [`src/titles-en.tsv`](src/titles-en.tsv): norsk tittel, tabulator, engelsk tittel, én linje per tittel. Ordspill er skrevet på nytt, ikke oversatt ord for ord. To titler kan ikke dele én engelsk tittel.
- All annen tekst står som par av norsk og engelsk i [`src/build.py`](src/build.py). Endres en norsk tekst som har et slikt par, stopper skriptet til paret er rettet.

En delt lenke til en tittel hører til språket den ble delt fra: `org.html#fusentast` og `en/org.html#harum-scarum`.

### Endre utseende eller oppførsel i 3D-kartet

Endre `src/org-head.html` (markup og CSS) eller `src/org-app.js` (alt annet), og kjør `python3 src/build.py`. Åpne `site/org.html` rett fra disk for å se resultatet.

### Bygge biblioteket på nytt

Trengs bare når three.js eller 3d-force-graph skal oppgraderes.

```sh
cd src/bundle
npm install
npm run build
```

Med versjonene i `package-lock.json` gir dette en `site/graph3d.min.js` som er lik den som ligger på serveren, byte for byte.

### Ta skjermbildene på nytt

[`docs/shoot.mjs`](docs/shoot.mjs) tar alle skjermbildene i dette dokumentet i én omgang: én Chrome uten vindu, én fane, side for side. Skriptet trenger Node 22 eller nyere og Google Chrome på en Mac, og ingen pakker.

```sh
(cd site && python3 -m http.server 8765 --bind 127.0.0.1) &
node docs/shoot.mjs docs/img http://127.0.0.1:8765 /tmp/lov-chrome
```

Galleriet øverst lages etterpå fra [`design/galleri.html`](design/galleri.html), som henter tolv av bildene:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
  --window-size=2400,1267 --screenshot=galleri.png "file://$PWD/design/galleri.html"
sips -s format jpeg -s formatOptions 86 galleri.png --out docs/img/galleri.jpg
```

Kameraet står ikke helt likt fra gang til gang, så bildene blir aldri identiske med de forrige.

### Publisere

Nettstedet ligger i mappen `www-lov` på et webhotell hos Domeneshop. Publisering er å kopiere de endrede filene fra `site/` dit og sjekke at filene på [løv.net](https://xn--lv-lka.net/) er like de lokale:

```sh
tools/publish.sh index.html en/org.html   # laster opp og sjekker disse
tools/publish.sh                       # sjekker alle filene i site/ mot løv.net
```

Skriptet henter brukeren og vertsnavnet til webhotellet fra filen `.publish-host`, som ikke ligger i git. Hele gangen fra endring til publisering står i [PROCESS.md](PROCESS.md), og reglene i [CLAUDE.md](CLAUDE.md).

## Logo og bannere

Laget fra HTML-sidene i [`design/`](design/) med en nettleser uten vindu. Logoene er 1200 × 1200 piksler, bannerne 4512 × 764.

<p>
  <img src="design/linkedin/logo.png" alt="Logo: LØV" width="24%">
  <img src="design/linkedin/logo-lov-as.png" alt="Logo: LØV AS" width="24%">
</p>

![Banner på norsk](design/linkedin/banner.png)

![Banner på engelsk](design/linkedin/banner-english.png)

![Banner uten tekst](design/linkedin/banner-no-text.png)

![Helsvart banner](design/linkedin/banner-black.png)

## Tredjepartskode

`site/graph3d.min.js` inneholder [three.js](https://github.com/mrdoob/three.js), [3d-force-graph](https://github.com/vasturiano/3d-force-graph), [three-forcegraph](https://github.com/vasturiano/three-forcegraph), [three-render-objects](https://github.com/vasturiano/three-render-objects) og [d3-force-3d](https://github.com/vasturiano/d3-force-3d), alle under MIT-lisens, og det de selv bygger på. `site/d3.min.js` er [d3](https://github.com/d3/d3) 7.9.0 under ISC-lisens.

## Lisens

Alt i dette repoet som ikke er tredjepartskode, er under [MIT-lisens](LICENSE).

## In English

This is the website of Løv AS, a private investment company in Oslo, Norway (organisation number 938 636 087). The front page states the company's name, what it is and where it is registered. Behind the word "Org" in the footer, which winks every other second, sits a 3D organisation chart with 1176 titles, from Owner down to Third Secretary, with departments for mining, technology, innovation, venture investing, property, parties and much else. A title can be searched for, linked to and shared. "Visualiser" lets a visitor choose a picture, which gets a title and can be cropped and shared as one image; the picture never leaves the browser. The chart is fiction: none of the titles is a position in the company. `site/` holds what is on the server, `src/` the sources of the 3D page, and `python3 src/build.py` rebuilds it. Everything here that is not third-party code is under the [MIT licence](LICENSE).
