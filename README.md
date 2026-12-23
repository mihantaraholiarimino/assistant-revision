# Assistant de révision

Application mobile qui répond aux questions à partir d'un cours en PDF et cite les pages.

## Fonctionnalités
- Réponses avec pages sources et extraits
- Quiz avec explications et révision des erreurs
- Historique par cours

## Technologies
React Native (Expo), Python, FastAPI, ChromaDB, Sentence Transformers, Gemini

## Lancement
1. `pip install -r requirements.txt`
2. Créer `.env` avec `GEMINI_API_KEY=...`
3. `uvicorn api:app --host 0.0.0.0 --port 8000`
4. Dans `mobile` : mettre l'IP du PC dans `App.js`, puis `npm install` et `npx expo start`


## Aperçu

<img src="captures/reponse.png" width="250"> <img src="captures/extrait.png" width="250"> <img src="captures/quiz.png" width="250">