from fastapi import FastAPI, UploadFile, HTTPException
from pydantic import BaseModel
from lire import lire_pdf
from recherche import utiliser, chercher
from reponse import repondre
from quiz import creer_quiz

app = FastAPI()

class Question(BaseModel):
    texte: str

@app.post("/cours")
def deposer(fichier: UploadFile):
    with open("depot.pdf", "wb") as f:
        f.write(fichier.file.read())
    if not lire_pdf("depot.pdf"):
        raise HTTPException(400, "Aucun texte trouvé dans ce PDF.")
    utiliser("depot.pdf")
    return {"message": "Cours prêt"}

@app.post("/question")
def demander(q: Question):
    extraits = [{"page": p, "texte": t} for p, t in chercher(q.texte)]
    return {"reponse": repondre(q.texte), "extraits": extraits}

@app.get("/quiz")
def quiz():
    questions = creer_quiz()
    if not questions:
        raise HTTPException(503, "Quiz indisponible")
    return {"questions": questions}