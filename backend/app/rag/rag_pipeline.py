import os
import glob
import re
from typing import List, Dict, Any

# Vector store and embedding setup with lazy loading & fallback
_COLLECTION = None
_EPISODES_CACHE = []

def load_transcripts_from_disk(limit: int = 50) -> List[Dict[str, str]]:
    """
    Scans the cloned transcripts repository for markdown transcripts.
    """
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    repo_path = os.path.join(base_dir, "transcripts_repo", "episodes")
    
    docs = []
    if not os.path.exists(repo_path):
        return docs
    
    episode_dirs = os.listdir(repo_path)[:limit]
    for ep in episode_dirs:
        ep_path = os.path.join(repo_path, ep)
        if os.path.isdir(ep_path):
            md_files = glob.glob(os.path.join(ep_path, "*.md"))
            for md in md_files:
                try:
                    with open(md, "r", encoding="utf-8", errors="ignore") as f:
                        content = f.read()
                        if content.strip():
                            docs.append({
                                "episode": ep,
                                "source": os.path.basename(md),
                                "content": content
                            })
                except Exception as e:
                    print(f"[RAG] Error reading transcript {md}: {e}")
    return docs

def chunk_text(text: str, chunk_size: int = 800, overlap: int = 150) -> List[str]:
    """Splits document text into overlapping chunks."""
    paragraphs = text.split("\n\n")
    chunks = []
    current_chunk = ""
    
    for p in paragraphs:
        p = p.strip()
        if not p:
            continue
        if len(current_chunk) + len(p) <= chunk_size:
            current_chunk += "\n" + p if current_chunk else p
        else:
            if current_chunk:
                chunks.append(current_chunk)
            current_chunk = p
    if current_chunk:
        chunks.append(current_chunk)
    return chunks

def init_vector_store():
    """Initializes ChromaDB or local fallback index."""
    global _COLLECTION, _EPISODES_CACHE
    if _COLLECTION is not None or _EPISODES_CACHE:
        return

    print("[RAG] Indexing Lenny Podcast Transcripts...")
    raw_docs = load_transcripts_from_disk()
    
    chunked_docs = []
    for doc in raw_docs:
        chunks = chunk_text(doc["content"])
        for idx, chk in enumerate(chunks):
            chunked_docs.append({
                "id": f"{doc['episode']}_{idx}",
                "episode": doc["episode"],
                "text": chk
            })
    
    _EPISODES_CACHE = chunked_docs
    print(f"[RAG] Successfully indexed {len(chunked_docs)} transcript chunks across {len(raw_docs)} episodes.")

    try:
        import chromadb
        client = chromadb.Client()
        collection = client.create_collection(name="lenny_transcripts")
        
        ids = [doc["id"] for doc in chunked_docs[:500]]
        documents = [doc["text"] for doc in chunked_docs[:500]]
        metadatas = [{"episode": doc["episode"]} for doc in chunked_docs[:500]]
        
        if ids:
            collection.add(documents=documents, metadatas=metadatas, ids=ids)
            _COLLECTION = collection
            print("[RAG] ChromaDB vector index loaded.")
    except Exception as e:
        print(f"[RAG] ChromaDB standard init notice (using fast fallback search): {e}")

def search_transcripts(query: str, top_k: int = 5) -> List[Dict[str, Any]]:
    """
    Retrieves top matching context chunks for a given query from Lenny Podcast transcripts.
    """
    init_vector_store()
    
    if _COLLECTION is not None:
        try:
            results = _COLLECTION.query(query_texts=[query], n_results=top_k)
            retrieved = []
            if results and "documents" in results and results["documents"]:
                docs = results["documents"][0]
                metas = results["metadatas"][0] if "metadatas" in results else [{}]*len(docs)
                for doc, meta in zip(docs, metas):
                    retrieved.append({
                        "content": doc,
                        "episode": meta.get("episode", "Lenny Podcast Episode")
                    })
                return retrieved
        except Exception as e:
            print(f"[RAG] Vector search exception: {e}")
            
    # Lightweight TF-IDF / Keyword Relevance Fallback
    query_words = set(re.findall(r'\w+', query.lower()))
    scored_chunks = []
    
    for doc in _EPISODES_CACHE:
        text_lower = doc["text"].lower()
        score = 0
        for word in query_words:
            if len(word) > 2:
                count = text_lower.count(word)
                score += count * 2
                if word in doc["episode"].lower():
                    score += 5
        if score > 0:
            scored_chunks.append((score, doc))
            
    scored_chunks.sort(key=lambda x: x[0], reverse=True)
    top_matches = scored_chunks[:top_k]
    
    return [
        {
            "content": item[1]["text"],
            "episode": item[1]["episode"].replace("-", " ").title()
        }
        for item in top_matches
    ]
