import pymupdf

def lire_pdf(chemin):
    pages = []
    with pymupdf.open(chemin) as document:
        for numero, page in enumerate(document, start=1):
            texte = page.get_text().strip()
            if texte:
                pages.append({"page": numero, "texte": texte})
    return pages

if __name__ == "__main__":
    pages = lire_pdf("cours.pdf")
    print("Pages avec du texte :", len(pages))
    if pages:
        print("--- Page", pages[0]["page"], "---")
        print(pages[0]["texte"][:500])
    else:
        print("Aucun texte : ce PDF est probablement un scan.")