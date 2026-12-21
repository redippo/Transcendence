from fastapi import APIRouter, HTTPException
import httpx

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.ollama_service import generate_response

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):

    try:
        answer = await generate_response(request.message)
        return ChatResponse(response=answer)

    except httpx.ConnectError:
        raise HTTPException(
            status_code=503,
            detail="Ollama is unavailable"
        )

    except httpx.TimeoutException:
        raise HTTPException(
            status_code=504,
            detail="The AI model took too long to respond"
        )

    except httpx.HTTPStatusError:
        raise HTTPException(
            status_code=502,
            detail="Ollama returned an error"
        )