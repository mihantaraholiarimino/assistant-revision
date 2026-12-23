from dotenv import load_dotenv
from google import genai

load_dotenv()
client = genai.Client()
reponse = client.models.generate_content(
    model="gemini-3.6-flash",
    contents="Dis bonjour en une phrase."
)
print(reponse.text)