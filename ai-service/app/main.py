from fastapi import FastAPI
from app.routes.chat import router

app = FastAPI(title="Marketplace AI Service")

app.include_router(router)


@app.get("/health")
async def health():
    return {"status": "AI service is running"}