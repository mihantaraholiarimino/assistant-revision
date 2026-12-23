import hashlib
import chromadb
from sentence_transformers import SentenceTransformer
from lire import lire_pdf

modele = SentenceTransformer("intfloat/multilingual-e5-small")
base = chromadb.PersistentClient(path="index")
collection = base.get_or_create_collection("cours", metadata={"hnsw:space": "cosine"})

def decouper(pages, taille=800, recul=150):
    passages = []
    for p in pages:
        for debut in range(0, len(p["texte"]), taille - recul):
            passages.append({"page": p["page"], "texte": p["texte"][debut:debut + taille]})
    return passages

def indexer(chemin="cours.pdf"):
    passages = decouper(lire_pdf(chemin))
    textes = [p["texte"] for p in passages]
    vecteurs = modele.encode(["passage: " + t for t in textes], show_progress_bar=True)
    collection.add(
        ids=[str(i) for i in range(len(passages))],
        documents=textes,
        embeddings=vecteurs.tolist(),
        metadatas=[{"page": p["page"]} for p in passages],
    )

def chercher(question, nombre=4):
    if collection.count() == 0:
        indexer()
    vecteur = modele.encode("query: " + question)
    r = collection.query(query_embeddings=[vecteur.tolist()], n_results=nombre)
    return [(m["page"], t) for m, t in zip(r["metadatas"][0], r["documents"][0])]

def utiliser(chemin):
    global collection
    with open(chemin, "rb") as f:
        nom = "cours_" + hashlib.md5(f.read()).hexdigest()
    collection = base.get_or_create_collection(nom, metadata={"hnsw:space": "cosine"})
    if collection.count() == 0:
        indexer(chemin)

if __name__ == "__main__":
    question = input("Votre question : ")
    for page, texte in chercher(question):
        print(f"\n--- Page {page} ---\n{texte[:300]}")