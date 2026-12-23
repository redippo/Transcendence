
from uuid import uuid4

from fastapi import APIRouter, HTTPException
import httpx

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.ollama_service import generate_response

router = APIRouter()

# Temporary in-memory conversation storage
conversations = {}

# Keep the last 10 messages per conversation
MAX_HISTORY = 10


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):

    # 1. Get or generate a conversation ID
    conversation_id = request.conversation_id or str(uuid4())

    # 2. Create a conversation if it doesn't exist
    if conversation_id not in conversations:
        conversations[conversation_id] = []

    history = conversations[conversation_id]

    # 3. Add the user's message
    history.append({
        "role": "user",
        "content": request.message
    })

    # 4. Keep only the latest 10 messages
    history[:] = history[-MAX_HISTORY:]

    try:
        # 5. Send the conversation history to Ollama
        answer = await generate_response(history)

        # 6. Store the AI response
        history.append({
            "role": "assistant",
            "content": answer
        })

        return ChatResponse(
            response=answer,
            conversation_id=conversation_id
        )

    except httpx.ConnectError:
        history.pop()
        raise HTTPException(
            status_code=503,
            detail="Ollama is unavailable"
        )

    except httpx.TimeoutException:
        history.pop()
        raise HTTPException(
            status_code=504,
            detail="The AI model took too long to respond"
        )

    except httpx.HTTPStatusError:
        history.pop()
        raise HTTPException(
            status_code=502,
            detail="Ollama returned an error"
        )
