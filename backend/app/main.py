
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import auth, profiles, matches, interests, chat, admin, subscription
from . import models
from .database import engine

# Create Tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

origins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(profiles.router, prefix="/api/profiles", tags=["profiles"])
app.include_router(matches.router, prefix="/api/matches", tags=["matches"])
app.include_router(interests.router, prefix="/api/interests", tags=["interests"])
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])
app.include_router(subscription.router, prefix="/api/subscription", tags=["subscription"])

@app.get("/")
def read_root():
    return {"message": "Welcome to Matrimony API"}
