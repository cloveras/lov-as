"""Build site/org.html, the 3D organisation chart, and the English pages in site/en/.

site/org.html is three pieces put end to end: src/org-head.html (head, CSS and markup),
the title list copied out of site/org-2d.html, and src/org-app.js (the 3D app).
The title list has one home, site/org-2d.html, so the 2D fallback and the 3D page
never disagree.

The English pages are the Norwegian ones with their words exchanged: the titles from
src/titles-en.tsv (Norwegian, tab, English) and everything else from the lists below.
Never edit a file in site/en/. Run: python3 src/build.py
"""
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
read = lambda path: (root / path).read_text(encoding="utf-8")
flat = read("site/org-2d.html")
first, last = "/* The organisation.", "const RANDOM_DOTTED = 40;"
assert flat.count(first) == 1 and flat.count(last) == 1, "the title list has lost its first or last line"
data = flat[flat.index(first):flat.index(last) + len(last)]
assert data.count("const ORG = `") == 1 and "forceSimulation" not in data, "the slice is not the title list"
org = read("src/org-head.html") + data + "\n" + read("src/org-app.js")


def write(path, page):
    (root / path).parent.mkdir(exist_ok=True)
    (root / path).write_text(page, encoding="utf-8")
    print(f"{path}: {len(page.encode('utf-8'))} bytes")


def swap(page, pairs):
    """Exchange each Norwegian piece for its English one. A piece that is gone from the page stops the build."""
    for old, new in pairs:
        assert old in page, "not on the page any more: " + old
        page = page.replace(old, new)
    return page


def english_titles(data):
    """The title list with every title in English: the tree, and the names in the lists after it."""
    en = dict(line.split("\t") for line in read("src/titles-en.tsv").splitlines())
    assert len(set(en.values())) == len(en), "two titles share one English title in src/titles-en.tsv"
    start = data.index("const ORG = `") + len("const ORG = `")
    end = data.index("`", start)
    used = set()

    def title(nb):
        assert nb in en, "no English title in src/titles-en.tsv for: " + nb
        used.add(nb)
        return en[nb]

    tree = "\n".join(line[:len(line) - len(line.lstrip())] + title(line.strip()) if line.strip() else line for line in data[start:end].split("\n"))
    rest = re.sub(r'"([^"\n]+)"', lambda m: '"' + title(m[1]) + '"', data[end:])
    assert used == set(en), "src/titles-en.tsv has titles the list no longer has: " + ", ".join(sorted(set(en) - used))
    return data[:start] + tree + rest


# What every English page has in common: the language, the files one folder up, and the link back to Norwegian.
COMMON = [
    ('<html lang="nb">', '<html lang="en">'),
    ('src="stats.js"', 'src="../stats.js"'),
]
ICONS = [('href="favicon.png"', 'href="../favicon.png"')]
TOUCH = [('href="apple-touch-icon.png"', 'href="../apple-touch-icon.png"')]
norwegian = lambda en, nb: (f'href="en/{en}" hreflang="en" lang="en" title="English">EN<', f'href="../{nb}" hreflang="nb" lang="nb" title="Norsk">NO<')
REPORTS = [
    ('"Rapporterer til "', '"Reports to "'),
    ('"Rapporterer ikke til noen"', '"Reports to no one"'),
    ('" forbindelse" : " forbindelser"', '" connection" : " connections"'),
]
CHART = COMMON + ICONS + TOUCH + REPORTS + [
    ("<title>Løv AS · Organisasjon</title>", "<title>Løv AS · Organisation</title>"),
    ("Organisasjonskart for Løv AS: et nettverk av titler", "Organisation chart for Løv AS: a network of titles"),
    ('href="personvern.html">Personvern<', 'href="privacy.html">Privacy<'),
]

write("site/org.html", org)

write("site/en/index.html", swap(read("site/index.html"), COMMON + ICONS + TOUCH + [
    norwegian("", ""),
    ('href="favicon.ico"', 'href="../favicon.ico"'),
    ('href="manifest.json"', 'href="../manifest.json"'),
    ("Løv AS · Privat investeringsselskap", "Løv AS · Private investment company"),
    ("Løv AS er et privat investeringsselskap i Oslo. Org.nr. 938 636 087.", "Løv AS is a private investment company in Oslo, Norway. Organisation number 938 636 087."),
    ("Løv AS. Privat investeringsselskap.", "Løv AS. Private investment company."),
    ('"description": "Privat investeringsselskap."', '"description": "Private investment company."'),
    ('<link rel="canonical" href="https://xn--lv-lka.net/">', '<link rel="canonical" href="https://xn--lv-lka.net/en/">'),
    ('<meta property="og:url" content="https://xn--lv-lka.net/">', '<meta property="og:url" content="https://xn--lv-lka.net/en/">'),
    ('content="nb_NO"', 'content="en_GB"'),
    ('#webpage",\n      "url": "https://xn--lv-lka.net/"', '#webpage",\n      "url": "https://xn--lv-lka.net/en/"'),
    ('"https://xn--lv-lka.net/#webpage"', '"https://xn--lv-lka.net/en/#webpage"'),
    ('"inLanguage": "nb"', '"inLanguage": "en"'),
    ("<p>Privat investeringsselskap</p>", "<p>Private investment company</p>"),
    ("</a>.nr. 938", "</a>.&nbsp;no. 938"),
    ("1176&nbsp;Oslo<", "1176&nbsp;Oslo, Norway<"),
    ('href="personvern.html">Personvern<', 'href="privacy.html">Privacy<'),
]))

write("site/en/privacy.html", swap(read("site/personvern.html"), COMMON + ICONS + [
    norwegian("privacy.html", "personvern.html"),
    ('href="favicon.ico"', 'href="../favicon.ico"'),
    ("<title>Personvern · Løv AS</title>", "<title>Privacy · Løv AS</title>"),
    ("Hva løv.net registrerer om besøk, og hva som ikke lagres.", "What løv.net records about visits, and what is not stored."),
    ("<h1>Personvern</h1>", "<h1>Privacy</h1>"),
    ("Vi bruker Google Analytics for å se hvor mange som besøker løv.net, hvilke sider de åpner, hvor de kommer fra, og hva slags enhet de bruker. I organisasjonskartet ser vi også hvilke titler som blir valgt og delt.",
     "We use Google Analytics to see how many people visit løv.net, which pages they open, where they come from, and what kind of device they use. In the organisation chart we also see which titles are chosen and shared."),
    ("Statistikken lagrer ingenting på enheten din. Vi bruker ikke informasjonskapsler, og hver sidevisning får et nytt, tilfeldig nummer. Derfor kjenner ikke statistikken deg igjen fra én sidevisning til den neste.",
     "The statistics store nothing on your device. We use no cookies, and every page view gets a new, random number. So the statistics cannot recognise you from one page view to the next."),
    ("Når en side lastes, sender nettleseren din IP-adressen til Google, slik den gjør til alle nettsteder du besøker. Ifølge Google brukes den til å anslå land og by, og lagres ikke.",
     "When a page loads, your browser sends your IP address to Google, as it does to every website you visit. According to Google it is used to estimate country and city, and is not stored."),
    ("Det eneste nettstedet selv lagrer i nettleseren din, er valget ditt hvis du slår bevegelsen på siden av eller på.",
     "The only thing the website itself stores in your browser is your choice if you turn the motion on the page off or on."),
    ("Bilder du velger under «Visualiser», behandles i nettleseren din og sendes ingen steder.",
     "Pictures you choose under “Visualise” are processed in your browser and are sent nowhere."),
    ("Behandlingsansvarlig er Løv AS, org.nr. 938&nbsp;636&nbsp;087, Kastellhagen&nbsp;2, 1176&nbsp;Oslo. Grunnlaget er vår berettigede interesse i å vite hvordan nettstedet brukes. Du kan klage til Datatilsynet.",
     "The data controller is Løv AS, organisation number 938&nbsp;636&nbsp;087, Kastellhagen&nbsp;2, 1176&nbsp;Oslo, Norway. The legal basis is our legitimate interest in knowing how the website is used. You can complain to Datatilsynet, the Norwegian Data Protection Authority."),
]))

write("site/en/org-2d.html", swap(flat.replace(data, english_titles(data)), CHART + [
    norwegian("org-2d.html", "org-2d.html"),
    ('src="d3.min.js"', 'src="../d3.min.js"'),
]))

write("site/en/org.html", swap(read("src/org-head.html") + english_titles(data) + "\n" + read("src/org-app.js"), CHART + [
    norwegian("org.html", "org.html"),
    (" i tre dimensjoner", " in three dimensions"),
    ('src="graph3d.min.js"', 'src="../graph3d.min.js"'),
    (">Velg bilde<", ">Choose picture<"),
    ("Sett et bilde på tittelen", "Put a picture on the title"),
    ("Del lenke til tittelen", "Share a link to the title"),
    ("Søk etter tittel", "Search for a title"),
    ('id="seek">Søk<', 'id="seek">Search<'),
    ('id="see">Visualiser<', 'id="see">Visualise<'),
    ('"Ingen treff"', '"No matches"'),
    ('"Lenken er kopiert"', '"Link copied"'),
    ('"Kopier lenken"', '"Copy the link"'),
    ('"Velg et bilde, så finner kartet tittelen din. Bildet blir i nettleseren din og sendes ingen steder."',
     '"Choose a picture and the chart finds your title. The picture stays in your browser and is sent nowhere."'),
    ('"Det bildet lot seg ikke åpne. Prøv et annet."', '"That picture could not be opened. Try another."'),
    ('"PRIVAT INVESTERINGSSELSKAP"', '"PRIVATE INVESTMENT COMPANY"'),
    ('"Dra i bildet for å flytte det. " + (coarse ? "Knip" : "Rull") + " for å zoome."', '"Drag the picture to move it. " + (coarse ? "Pinch" : "Scroll") + " to zoom."'),
    ('"Slå på bevegelse" : "Slå av bevegelse"', '"Turn motion on" : "Turn motion off"'),
    ('"Dra for å snu · Knip for å zoome · Trykk på en tittel"', '"Drag to turn · Pinch to zoom · Tap a title"'),
    ('"Dra for å snu · Rull for å zoome · Klikk på en tittel"', '"Drag to turn · Scroll to zoom · Click a title"'),
]))
