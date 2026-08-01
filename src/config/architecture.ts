import { 
  FileText, Scissors, Binary, Database, 
  Search, ArrowRightLeft, Cpu, MessageSquare, ListTree, Share2
} from 'lucide-react';

export const architectureFacts = {
  ingestion: {
    title: "Ingestion",
    description: "Turn uploaded documents into searchable knowledge.",
    steps: [
      {
        id: "extraction",
        title: "Text Extraction",
        icon: FileText,
        description: "KineticLogic supports only PDF and TXT files. The backend utilizes PdfPig to reliably parse text out of complex PDF layouts, discarding formatting but preserving the raw informational content."
      },
      {
        id: "chunking",
        title: "Semantic Chunking",
        icon: Scissors,
        description: "We use a sentence-based overlapping chunking strategy. Text is split by punctuation (., !, ?) into discrete sentences. The backend groups exactly 6 sentences per chunk with a 2-sentence overlap, capped at 300 chunks per document, to ensure context remains locally complete without blowing up token limits."
      },
      {
        id: "embedding",
        title: "Jina Embeddings",
        icon: Binary,
        description: "Each text chunk is converted into a 768-dimensional numerical vector using the 'jina-embeddings-v2-base-en' model. This translates human language into a spatial map where conceptually similar text is physically closer. Processing is batched 256 chunks at a time for maximum throughput."
      }
    ]
  },
  storage: {
    title: "Storage",
    description: "Specialized databases handle distinct types of data.",
    systems: [
      {
        id: "postgres",
        title: "PostgreSQL",
        icon: Database,
        description: "The primary relational database. It stores structured application state: Users, Documents metadata, ChatSessions, Messages, and QueryLogs. It does not store the raw document files or vectors."
      },
      {
        id: "qdrant",
        title: "Qdrant Vector DB",
        icon: ListTree,
        description: "The semantic vector store. It holds the 768-dimensional chunk embeddings in a 'documents' collection using cosine distance. It also stores metadata payloads (content, document_id, user_id) for scoped filtering during search."
      },
      {
        id: "filesystem",
        title: "Local File Storage",
        icon: FileText,
        description: "Physical uploaded files (PDF/TXT) are stored on disk in isolated 'uploads/{userId}/' directories with a 5MB size limit. These are used only for file downloads and previews."
      }
    ]
  },
  generation: {
    title: "Generation",
    description: "Retrieve relevant context and generate an accurate response.",
    steps: [
      {
        id: "conversation",
        title: "Conversation Context",
        icon: Share2,
        description: "Before searching, the backend retrieves up to the last 10 messages of the chat session. If the user's question is short (≤3 words) or pronoun-heavy, it's contextually rewritten."
      },
      {
        id: "retrieval",
        title: "Hybrid Search",
        icon: Search,
        description: "We combine two parallel searches in Qdrant: Vector similarity search (semantic meaning) and Keyword search (exact text matching). Both return their top 50 candidates, which are then merged and deduplicated into a final candidate pool of up to 60 chunks."
      },
      {
        id: "reranking",
        title: "Jina Reranker",
        icon: ArrowRightLeft,
        description: "Initial retrieval brings back many 'possibly relevant' chunks. The 'jina-reranker-v1-base-en' model performs a cross-attention evaluation between the question and candidates. We require a relevance_score > 0.2 and select only the absolute top 5 chunks."
      },
      {
        id: "generation",
        title: "Groq LLM",
        icon: Cpu,
        description: "The top 4 chunks are injected into a prompt template alongside the user's question and conversation history. This grounded prompt is sent to the 'llama-3.1-8b-instant' model on Groq, ensuring the answer is based entirely on the provided context."
      },
      {
        id: "streaming",
        title: "SSE Streaming",
        icon: MessageSquare,
        description: "As Groq generates the answer, it is streamed back to the frontend token-by-token using Server-Sent Events (SSE), offering a sub-second time-to-first-token. The backend also persists the interaction to the QueryLogs and Messages tables."
      }
    ]
  }
};
