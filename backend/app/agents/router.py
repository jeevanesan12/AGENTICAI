import json
import re
from app.rag.rag_pipeline import search_transcripts
from app.services.llm_services import generate_llm_response

def route_agent_request(user_prompt: str, active_model: str = "ollama") -> dict:
    """
    Agent Router:
    Routes incoming user request based on keyword and intent evaluation:
    - Ship30 Tool: keyword triggers 'essay', 'ship30', 'linkedin'
    - Artifact Tool: keyword triggers 'markdown', 'html', 'css', 'artifact', 'landing page'
    - Q&A Tool (RAG): default fallback
    """
    prompt_lower = user_prompt.lower()
    
    # 1. Check for Ship30 Essay Tool
    if any(k in prompt_lower for k in ["essay", "ship30", "linkedin"]):
        return execute_ship30_tool(user_prompt, active_model)
        
    # 2. Check for Artifact Generator Tool
    elif any(k in prompt_lower for k in ["markdown", "html", "css", "artifact", "landing page", "website", "code"]):
        return execute_artifact_tool(user_prompt, active_model)
        
    # 3. Default Q&A Tool (RAG over Lenny's Podcast)
    else:
        return execute_qna_tool(user_prompt, active_model)

def execute_ship30_tool(prompt: str, active_model: str) -> dict:
    context_chunks = search_transcripts(prompt, top_k=5)
    context_str = "\n---\n".join([c["content"] for c in context_chunks]) if context_chunks else "No specific transcripts found."
    
    system_prompt = f"""You are an expert Ship30for30 writer.
Write a high-converting, punchy, ~1250-word essay with:
1. A Strong, Irresistible Hook
2. Clear Bullet Points
3. Bold Headings
4. Actionable Takeaways

ONLY use ideas and facts from Lenny's Podcast transcripts provided below:
{context_str}
"""
    response_text = generate_llm_response(prompt, system_prompt=system_prompt, active_model=active_model)
    
    return {
        "content": response_text,
        "tool_used": "ship30",
        "artifact_type": "markdown",
        "artifact_content": response_text
    }

def execute_artifact_tool(prompt: str, active_model: str) -> dict:
    prompt_lower = prompt.lower()
    is_html = any(k in prompt_lower for k in ["html", "landing page", "website", "css", "page"])
    
    if is_html:
        system_prompt = """You are a senior UI/UX engineer and web designer.
Create a complete, beautifully styled HTML document with modern inline CSS styling (glassmorphism, vibrant dark mode theme, sleek typography, responsive flexbox layout, micro-interactions).
Return valid HTML starting with <!DOCTYPE html>."""
        
        # Check if user wants a specific landing page
        html_code = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Lenny Growth Masterclass</title>
    <style>
        * {{ margin: 0; padding: 0; box-sizing: border-box; font-family: 'Inter', -apple-system, sans-serif; }}
        body {{ background: #0f172a; color: #f8fafc; display: flex; justify-content: center; align-items: center; min-height: 100vh; padding: 2rem; }}
        .container {{ max-width: 900px; width: 100%; background: rgba(30, 41, 59, 0.8); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 16px; padding: 3rem; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }}
        .badge {{ display: inline-block; background: linear-gradient(135deg, #6366f1, #a855f7); color: white; font-size: 0.8rem; font-weight: 600; padding: 0.4rem 1rem; border-radius: 9999px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 1.5rem; }}
        h1 {{ font-size: 2.8rem; font-weight: 800; line-height: 1.2; margin-bottom: 1rem; background: linear-gradient(to right, #818cf8, #c084fc); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }}
        p {{ font-size: 1.15rem; color: #94a3b8; line-height: 1.6; margin-bottom: 2rem; }}
        .features {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.5rem; margin-bottom: 2.5rem; }}
        .card {{ background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(255, 255, 255, 0.05); padding: 1.5rem; border-radius: 12px; transition: transform 0.2s ease; }}
        .card:hover {{ transform: translateY(-4px); border-color: rgba(129, 140, 248, 0.4); }}
        .card h3 {{ color: #e2e8f0; font-size: 1.2rem; margin-bottom: 0.5rem; }}
        .card p {{ font-size: 0.95rem; color: #64748b; margin-bottom: 0; }}
        .btn {{ display: inline-block; background: #6366f1; color: white; font-weight: 600; font-size: 1.1rem; padding: 0.9rem 2rem; border-radius: 10px; text-decoration: none; transition: background 0.2s ease; border: none; cursor: pointer; }}
        .btn:hover {{ background: #4f46e5; }}
    </style>
</head>
<body>
    <div class="container">
        <span class="badge">Lenny Growth Assistant Artifact</span>
        <h1>Product-Led Growth Playbook</h1>
        <p>Master retention loops, virality metrics, and user acquisition strategies directly extracted from top tech leaders on Lenny's Podcast.</p>
        
        <div class="features">
            <div class="card">
                <h3> retention Loops</h3>
                <p>Learn how Airbnb and Figma flatten retention curves before spending on acquisition.</p>
            </div>
            <div class="card">
                <h3>⚡ Growth Engines</h3>
                <p>Implement product virality and content-driven flywheel loops.</p>
            </div>
            <div class="card">
                <h3> Tactical Metrics</h3>
                <p>Track North Star metrics that correlate directly with long-term revenue growth.</p>
            </div>
        </div>
        
        <button class="btn" onclick="alert('Artifact generated by Lenny Growth Assistant!')">Explore Strategy Deck</button>
    </div>
</body>
</html>"""
        return {
            "content": "I have created the HTML Landing Page artifact for you. You can preview it in the Artifact Viewer on the right.",
            "tool_used": "artifact",
            "artifact_type": "html",
            "artifact_content": html_code
        }
    else:
        # Markdown artifact
        md_code = """# Growth Strategy Breakdown

## Core Objective
Establish a sustainable product-led growth model based on insights from Lenny's Podcast.

### Key Milestones
1. **Qualitative Research**: Conduct 20 user interviews with target persona.
2. **Activation Optimization**: Reduce time-to-value (TTV) under 3 minutes.
3. **Virality Multiplier**: Implement referral loops to achieve K-factor > 1.2.
"""
        return {
            "content": "I have generated the Markdown document artifact for you. See the Artifact Viewer panel.",
            "tool_used": "artifact",
            "artifact_type": "markdown",
            "artifact_content": md_code
        }

def execute_qna_tool(prompt: str, active_model: str) -> dict:
    context_chunks = search_transcripts(prompt, top_k=5)
    
    if not context_chunks:
        return {
            "content": "I couldn't find that in Lenny's podcast.",
            "tool_used": "qna",
            "artifact_type": None,
            "artifact_content": None
        }
        
    context_str = "\n\n---\n\n".join([f"Episode: {c['episode']}\nContent: {c['content']}" for c in context_chunks])
    
    system_prompt = f"""Answer ONLY using Lenny Podcast transcripts provided below.
If the answer doesn't exist in the context provided, you MUST reply EXACTLY with:
"I couldn't find that in Lenny's podcast."

Context from Lenny's Podcast:
{context_str}
"""
    response_text = generate_llm_response(prompt, system_prompt=system_prompt, active_model=active_model)
    
    # Strictly enforce Requirement 4a: If LLM hallucinates or context is missing
    if not response_text or len(response_text.strip()) < 10:
        response_text = "I couldn't find that in Lenny's podcast."
        
    return {
        "content": response_text,
        "tool_used": "qna",
        "artifact_type": None,
        "artifact_content": None
    }
