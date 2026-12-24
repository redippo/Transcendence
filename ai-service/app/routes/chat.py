
import json
import logging
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Request
from app.limiter import limiter
from fastapi.responses import StreamingResponse

from app.schemas.chat import ChatRequest
from app.services.ollama_service import (
    generate_response,
    OllamaUnavailableError,
    OllamaTimeoutError,
    OllamaUpstreamError
)

router = APIRouter()

conversations = {}
MAX_HISTORY = 10


@router.post("/chat")
@limiter.limit("10/minute")
async def chat(request: Request, body: ChatRequest):
    conversation_id = body.conversation_id or str(uuid4())
    message = body.message.strip()

    if not message:
        raise HTTPException(status_code=422, detail="Message is required")

    if conversation_id not in conversations:
        conversations[conversation_id] = []

    history = conversations[conversation_id]
    user_message = {"role": "user", "content": message}

    history.append(user_message)
    history[:] = history[-MAX_HISTORY:]

    messages = list(history)

    async def stream_answer():
        answer = ""

        try:
            async for chunk in generate_response(messages):
                answer += chunk

                yield json.dumps({
                    "type": "token",
                    "content": chunk
                }) + "\n"

            history.append({
                "role": "assistant",
                "content": answer
            })

            history[:] = history[-MAX_HISTORY:]

            yield json.dumps({
                "type": "done",
                "conversation_id": conversation_id
            }) + "\n"

        except OllamaUnavailableError:
            if user_message in history:
                history.remove(user_message)

            yield json.dumps({
                "type": "error",
                "code": "OLLAMA_UNAVAILABLE",
                "message": "The AI service is temporarily unavailable."
            }) + "\n"

        except OllamaTimeoutError:
            if user_message in history:
                history.remove(user_message)

            yield json.dumps({
                "type": "error",
                "code": "OLLAMA_TIMEOUT",
                "message": "The AI response took too long."
            }) + "\n"

        except OllamaUpstreamError:
            if user_message in history:
                history.remove(user_message)

            yield json.dumps({
                "type": "error",
                "code": "OLLAMA_ERROR",
                "message": "The AI service returned an invalid response."
            }) + "\n"

        except Exception:
            logging.exception("Unexpected error while streaming chat response")

            if user_message in history:
                history.remove(user_message)

            yield json.dumps({
                "type": "error",
                "code": "INTERNAL_ERROR",
                "message": "An unexpected error occurred. Please try again later."
            }) + "\n"

    return StreamingResponse(
        stream_answer(),
        media_type="application/x-ndjson"
    )
