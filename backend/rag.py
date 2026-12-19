from functools import lru_cache
from pathlib import Path

from backend.config import get_settings

KNOWLEDGE_DIRECTORY = Path(__file__).parent / "knowledge"


@lru_cache(maxsize=1)
def get_cricket_retriever():
    settings = get_settings()
    if not settings.gemini_api_key:
        raise RuntimeError("Set GEMINI_API_KEY in backend/.env to enable the grounded AI coach.")
    try:
        from langchain_community.vectorstores import FAISS
        from langchain_google_genai import GoogleGenerativeAIEmbeddings
        from langchain_text_splitters import RecursiveCharacterTextSplitter
        from langchain_core.documents import Document
    except ImportError as error:
        raise RuntimeError("RAG dependencies are missing. Install backend/requirements.txt.") from error

    documents = []
    for path in sorted(KNOWLEDGE_DIRECTORY.glob("*.md")):
        documents.append(Document(page_content=path.read_text(encoding="utf-8"), metadata={"source": path.stem}))
    if not documents:
        raise RuntimeError("No cricket coaching knowledge documents were found.")

    chunks = RecursiveCharacterTextSplitter(chunk_size=700, chunk_overlap=100).split_documents(documents)
    embeddings = GoogleGenerativeAIEmbeddings(
        model=settings.google_embedding_model,
        google_api_key=settings.gemini_api_key,
    )
    return FAISS.from_documents(chunks, embeddings).as_retriever(search_kwargs={"k": 4})


def retrieve_cricket_context(question: str) -> tuple[str, list[str]]:
    retriever = get_cricket_retriever()
    results = retriever.invoke(question)
    context = "\n\n".join(document.page_content for document in results)
    sources = sorted({document.metadata.get("source", "cricket knowledge") for document in results})
    return context, sources
