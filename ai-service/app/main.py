
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.routes.chat import router

app = FastAPI(title="Marketplace AI Service")

app.include_router(router)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "error": "INTERNAL_SERVER_ERROR",
            "message": "An unexpected error occurred. Please try again later."
        }
    )


@app.get("/health")
async def health():
    return {"status": "AI service is running"}
