import json
import random
from google.genai import errors
import recherche
from reponse import client, MODELES

def creer_quiz(nombre=5):
    if recherche.collection.count() == 0:
        recherche.indexer()
    d = recherche.collection.get()
    passages = [(m["page"], t) for m, t in zip(d["metadatas"], d["documents"]) if len(t) > 300]
    choisis = random.sample(passages, min(8, len(passages)))
    contexte = "\n\n".join(f"[Page {p}]\n{t}" for p, t in choisis)
    consigne = f"""Crée {nombre} questions à choix multiples en français, uniquement à partir des extraits.
Réponds en JSON : une liste d'objets avec les clés
"question", "bonne" (texte), "fausses" (liste de 3 textes), "page" (nombre),
"explication" (une ou deux phrases simples disant pourquoi la réponse est juste).

EXTRAITS :
{contexte}"""
    for modele in MODELES:
        try:
            r = client.models.generate_content(
                model=modele, contents=consigne,
                config={"response_mime_type": "application/json"})
            quiz = []
            for q in json.loads(r.text):
                choix = [q["bonne"]] + q["fausses"]
                random.shuffle(choix)
                quiz.append({"question": q["question"], "choix": choix,
                             "bonne": choix.index(q["bonne"]), "page": q["page"],
                             "explication": q["explication"]})
            return quiz
        except (errors.APIError, ValueError, KeyError, TypeError) as e:
            print(f"Quiz impossible avec {modele} : {e}")
    return []