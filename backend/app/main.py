from dotenv import load_dotenv
load_dotenv()

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import translate, contribution, auth
from app.services.translator import Translator
from app.services.memory import TranslationMemory


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.translator = Translator()
    app.state.memoire = TranslationMemory("traductions.db")
    yield


app = FastAPI(title="API de traduction en langues locales", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8081"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(translate.router, prefix="/v1")
app.include_router(contribution.router, prefix="/v1")
app.include_router(auth.router, prefix="/v1")   # ← ajout


@app.get("/")
def accueil():
    return {"message": "API de traduction en ligne"}