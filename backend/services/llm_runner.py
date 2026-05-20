import os
import httpx
from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")


async def run_llm_step(provider: str, model: str, system_prompt: str, user_input: str) -> str:
    if provider == "openai":
        return await _call_openai(model, system_prompt, user_input)
    elif provider == "anthropic":
        return await _call_anthropic(model, system_prompt, user_input)
    else:
        raise ValueError(f"Unknown provider: {provider}")


async def _call_openai(model: str, system_prompt: str, user_input: str) -> str:
    headers = {
        "Authorization": f"Bearer {OPENAI_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": model or "gpt-4o-mini",
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_input},
        ],
    }
    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post("https://api.openai.com/v1/chat/completions", json=payload, headers=headers)
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"]


async def _call_anthropic(model: str, system_prompt: str, user_input: str) -> str:
    headers = {
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
    }
    payload = {
        "model": model or "claude-haiku-4-5-20251001",
        "max_tokens": 1024,
        "system": system_prompt,
        "messages": [{"role": "user", "content": user_input}],
    }
    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post("https://api.anthropic.com/v1/messages", json=payload, headers=headers)
        resp.raise_for_status()
        data = resp.json()
        return data["content"][0]["text"]


async def execute_workflow_nodes(nodes: list, edges: list, initial_input: str) -> dict:
    results = {}
    current_input = initial_input
    ordered_nodes = sorted(nodes, key=lambda n: n.get("data", {}).get("order", 0))

    for node in ordered_nodes:
        node_data = node.get("data", {})
        node_type = node_data.get("type", "llm")

        if node_type == "input":
            results[node["id"]] = current_input
            continue

        if node_type == "output":
            results[node["id"]] = current_input
            break

        provider = node_data.get("provider", "openai")
        model = node_data.get("model", "gpt-4o-mini")
        system_prompt = node_data.get("systemPrompt", "You are a helpful assistant.")

        output = await run_llm_step(provider, model, system_prompt, current_input)
        results[node["id"]] = output
        current_input = output

    return results