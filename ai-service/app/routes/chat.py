
import json
from uuid import uuid4

import httpx
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from app.schemas.chat import ChatRequest

from app.services.ollama_service import generate_response

router = APIRouter()

# Temporary in-memory conversation storage
conversations = {}

# Keep the last 10 messages
MAX_HISTORY = 10


@router.post("/chat")
async def chat(request: ChatRequest):

    # 1. Get or generate conversation ID
    conversation_id = request.conversation_id or str(uuid4())
    message = request.message

    if not isinstance(message, str) or not message.strip():
        from fastapi import HTTPException
        raise HTTPException(status_code=422, detail="Message is required")

    # 2. Create conversation if necessary
    if conversation_id not in conversations:
        conversations[conversation_id] = []

    history = conversations[conversation_id]

    # 3. Add user message
    history.append({
        "role": "user",
        "content": message
    })

    # 4. Keep only the latest 10 messages
    history[:] = history[-MAX_HISTORY:]

    # Snapshot the history for this request
    messages = list(history)

    async def stream_answer():
        answer = ""

        try:
            # 5. Generate and forward chunks
            async for chunk in generate_response(messages):
                answer += chunk

                yield json.dumps({
                    "type": "token",
                    "content": chunk
                }) + "\n"

            # 6. Save the complete AI response
            history.append({
                "role": "assistant",
                "content": answer
            })

            history[:] = history[-MAX_HISTORY:]

            # 7. Send conversation ID at the end
            yield json.dumps({
                "type": "done",
                "conversation_id": conversation_id
            }) + "\n"

        except (httpx.ConnectError, httpx.TimeoutException, httpx.HTTPStatusError, RuntimeError) as error:
            history.pop()

            yield json.dumps({
                "type": "error",
                "message": str(error)
            }) + "\n"

    return StreamingResponse(
        stream_answer(),
        media_type="application/x-ndjson"
    )
