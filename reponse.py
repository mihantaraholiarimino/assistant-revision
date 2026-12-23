import time
from dotenv import load_dotenv
from google import genai
from google.genai import errors
from recherche import chercher

load_dotenv()
client = genai.Client()
MODELES = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.6-flash", "gemini-3.7-flash"]

def repondre(question):
    passages = chercher(question)
    contexte = "\n\n".join(f"[Page {page}]\n{texte}" for page, texte in passages)
    consigne = f"""Tu es un assistant de révision.
Réponds en français, simplement, uniquement à partir des extraits ci-dessous.
Indique entre parenthèses les pages utilisées.
Si la réponse n'y est pas, dis : "Je ne trouve pas cette information dans le cours."

EXTRAITS :
{contexte}

QUESTION : {question}"""
    for essai in range(2):
        for modele in MODELES:
            try:
                return client.models.generate_content(model=modele, contents=consigne).text
            except errors.APIError as e:
                print(f"{modele} indisponible (erreur {e.code})")
        if essai == 0:
            time.sleep(5)
    return "Le service ne répond pas, réessayez dans quelques minutes."

if __name__ == "__main__":
    while True:
        question = input("\nVotre question (Entrée pour quitter) : ").strip()
        if not question:
            break
        print(repondre(question))