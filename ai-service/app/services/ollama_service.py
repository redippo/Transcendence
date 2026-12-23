
import os
import json
import httpx
from dotenv import load_dotenv

load_dotenv()

OLLAMA_URL = os.getenv("OLLAMA_URL")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL")


class OllamaUnavailableError(Exception):
    pass


class OllamaTimeoutError(Exception):
    pass


class OllamaUpstreamError(Exception):
    pass


async def generate_response(messages: list[dict]):
    timeout = httpx.Timeout(
        connect=10.0,
        read=None,
        write=10.0,
        pool=10.0
    )

    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            async with client.stream(
                "POST",
                f"{OLLAMA_URL}/api/chat",
                json={
                    "model": OLLAMA_MODEL,
                    "messages": messages,
                    "stream": True
                }
            ) as response:

                response.raise_for_status()

                async for line in response.aiter_lines():
                    if not line:
                        continue

                    try:
                        data = json.loads(line)
                    except json.JSONDecodeError:
                        raise OllamaUpstreamError()

                    if "error" in data:
                        raise OllamaUpstreamError()

                    content = data.get("message", {}).get("content", "")

                    if content:
                        yield content

    except httpx.ConnectError:
        raise OllamaUnavailableError()

    except httpx.TimeoutException:
        raise OllamaTimeoutError()

    except httpx.HTTPStatusError:
        raise OllamaUpstreamError()

    except httpx.RequestError:
        raise OllamaUpstreamError()
