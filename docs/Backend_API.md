Project Overview
LocalRagAPI is a sophisticated, AI-driven backend service designed to power a Retrieval-Augmented Generation (RAG) platform. By ingesting user-uploaded documents (like PDFs), generating vector embeddings using Jina, and storing them in an optimized vector database (Qdrant), the API enables users to query their document datasets securely. Final generative responses are synthesized using state-of-the-art LLMs (powered by Groq).

Business Problem
Enterprises and users often have large swathes of unstructured data across disconnected documents. General-purpose AI models are unaware of this private business data and frequently hallucinate. There is a critical need for a secure, isolated knowledge management solution that operates strictly on the data provided by the user.

Solution
The system allows users to explicitly upload data which is chunked, processed, and embedded. When a user creates a chat session and asks a question, the semantic search queries the vector store (Qdrant). The top results are reranked (via Jina Reranker) for precision, and injected into a carefully crafted prompt for the LLM (Groq) to generate an accurate, localized answer.

Target Audience
Data-heavy organizations (Legal, Healthcare, Finance) requiring fast internal search.
SaaS businesses wanting to integrate AI assistants into their document management solutions.
Individual power users.
Business Goals
Provide extremely fast time-to-first-token (TTFT) streaming responses leveraging Groq.
Maintain strict multi-tenant data boundaries so User A cannot search User B's documents.
Decouple frontend from backend completely allowing headless API consumption.
Revenue Model
Freemium: Limits on total document storage or query volume.
Pro Tier: Higher limits, larger token context window, dedicated fast lanes for inference.
Enterprise: Bring Your Own Key (BYOK), localized LLM inference.
MVP Scope
User Registration & JWT Authentication.
Document upload and ingestion queueing.
Multi-session chat conversations (soft delete, pagination).
Realtime Server-Sent Events (SSE) AI streaming.
Future Scope
Cross-document synthesis (Multi-agent RAG).
Webhook integrations.
Support for images/Video via multi-modal embeddings.
Team-based RBAC (sharing sessions/documents).
2 Technology Stack
Backend
Technology: .NET 8 (C# 12) Purpose: Core API application server. Why chosen: Extremely performant, highly scalable async I/O, enterprise-grade dependency injection, and native streaming support. Alternatives considered: Node.js/Express (less CPU-bound efficiency), Python/FastAPI (slower concurrent I/O). Pros: Strongly typed, high execution speed, robust ecosystem. Cons: Steeper learning curve for pure frontend devs.

Database
Technology: PostgreSQL & Entity Framework Core Purpose: Relational storage for Accounts, Sessions, Messages, and metadata. Why chosen: ACID compliance, proven reliability. EF Core enables rapid data modeling via Code-First migrations. Alternatives considered: MySQL, MongoDB. Pros: Excellent EF support, JSONB capabilities if ever needed. Cons: Requires careful connection management.

Vector Database
Technology: Qdrant Purpose: Stores and indexes high-dimensional vectors representing document chunks. Why chosen: Extremely fast vector search, native support for metadata filtering. Alternatives considered: Pinecone (Costly), Weaviate. Pros: Open-source, fast.

AI / LLM / Embeddings
Language Model: Groq (Llama 3 / Mixtral variants via Groq API) - Chosen for sub-second inference speeds. Embeddings: Jina AI Embeddings - High semantic accuracy. Reranking: Jina Reranker - Overcomes "lost in the middle" problems in standard dense retrieval.

Authentication
Technology: ASP.NET Core JWT Bearer Auth & Microsoft.AspNetCore.Identity (PasswordHasher) Purpose: Stateless auth allowing external mobile/web clients to securely attach identity.

3 High Level Architecture
HTTPS / REST

JWT Auth

Ingestion Request

API Call

Upsert

Semantic Query

Rerank

Prompt generation

Streaming response

Read/Write

Client App

ASP.NET 8 API

EF Auth Context

Background Worker

Jina Embedding Service

Qdrant Vector DB

Jina Reranker

Groq LLM Service

PostgreSQL DB

4 Folder Structure
/Controllers: Standard MVC REST Controllers exposing the API surface (AITestController.cs, AuthController.cs, etc.).
/Data: EF Core Database context (ApplicationDbContext.cs).
/Middleware: Custom ASP.NET pipelines (ErrorHandlingMiddleware.cs, RequestLoggingMiddleware.cs).
/Migrations: Auto-generated EF code defining SQL schema upgrades.
/Models: DTOs and Database Entities (User.cs, Message.cs, ChatSession.cs).
/Repositories: Abstraction layer wrapping EF Core to keep business logic decoupled from data logic.
/Services: Core business logic providers (LLM, Embedding, Background Work, Vector logic).
/wwwroot: Static files representing a vanilla JS frontend prototype (index.html, app.js).
5 Database Documentation
uploads

owns

runs

contains

USER

uuid

Id

PK

string

Email

UK

string

PasswordHash

DOCUMENT

uuid

Id

PK

uuid

UserId

FK

string

FileName

string

FilePath

datetime

UploadedAt

CHAT_SESSION

uuid

Id

PK

uuid

UserId

FK

string

Title

datetime

CreatedAt

datetime

ExpiresAt

datetime

DeletedAt

QUERY_LOG

MESSAGE

uuid

Id

PK

uuid

SessionId

FK

string

Role

text

Content

datetime

CreatedAt

Table: Users
Purpose: Identify individuals using the system.
Columns: Id (Guid, PK), Email (string, Unique), PasswordHash (string).
Table: Documents
Purpose: Tracks files users have uploaded.
Columns: Id (Guid, PK), UserId (Guid, FK to Users), FileName (string), FilePath (string).
Table: ChatSessions
Purpose: Groups prompts and replies together.
Columns: Id (Guid, PK), UserId (Guid, FK), Title (string, nullable), CreatedAt, ExpiresAt, DeletedAt (nullable, Soft Delete).
Table: Messages
Purpose: Individual conversation blocks.
Columns: Id (Guid, PK), SessionId (Guid, FK to ChatSessions), Role (string: "user", "assistant"), Content (text).
6 Authentication
Flows

Registration: Client sends POST /api/auth/register with { email, password }. Backend hashes via PasswordHasher<User>, stores in DB.
Login: POST /api/auth/login. Validates hash. Generates a JWT signed with HmacSha256. Token is valid for 7 days.
Session Management: Purely stateless on the server side. The client stores the JWT (localStorage or HTTP-only cookies) and sends it in the Authorization: Bearer <T> header.
Security:

Endpoint endpoints check User?.Identity?.IsAuthenticated.
SSE (Server-Sent Events) streaming uses a custom OnMessageReceived hook in Program.cs that extracts access_token from the query string (since EventSource APIs cannot send custom headers).
7 Backend Architecture
Dependency Injection: Registered in Program.cs.
Repositories: IUserRepository, IChatSessionRepository, etc. Scoped lifetime (one per HTTP request).
Background Worker: DocumentIngestionWorker runs asynchronously processing items from DocumentIngestionQueue as a Singleton.
Resilience: SocketsHttpHandler with max connections set on HttpClient factories for Jina/Groq to prevent port exhaustion.
8 API Documentation
Auth Controller
POST /api/auth/login
Purpose: Authenticate user and issue JWT. Auth: No Request Body:

{ "email": "test@example.com", "password": "password123" }
Success Response (200 OK):

{ "token": "eyJh..." }
Errors:

400 Bad Request: Missing fields.
401 Unauthorized: Invalid credentials.
POST /api/auth/register
Purpose: Create new user. Auth: No Request Body:

{ "email": "test@example.com", "password": "password123" }
Success Response (200 OK):

{ "id": "uuid", "email": "test@example.com" }
Errors:

409 Conflict: User already exists.
Sessions Controller
GET /api/sessions
Purpose: List all user active sessions. Auth: Yes (Bearer) Success Response (200 OK):

[
  {
    "id": "uuid",
    "title": "Chat",
    "createdAt": "2026-10-10T12:00:00Z",
    "expiresAt": "2026-11-10T12:00:00Z"
  }
]
POST /api/sessions
Purpose: Create a new session manually. Request Body: { "title": "New Project", "expiresInDays": 30 } Success Response (200 OK): Created session object.

GET `/api/sessions/
Purpose: Load message history for a session. Validation: Verifies session UserId matches JWT Sub claim. Returns 403 Forbid if mismatched. Success Response:

{
  "session": { "id": "uuid", "title": "Chat" },
  "messages": [
    { "id": "uuid", "role": "user", "content": "Hello", "createdAt": "..." }
  ]
}
DELETE `/api/sessions/
Purpose: Soft deletes a session (sets DeletedAt). No longer returned in lists.

AI RAG Controller
GET /api/aitest/ask-rag-stream
Purpose: SSE Endpoint for streaming a RAG answer. Query Parameters:

question (string, required): User's prompt.
doc (string, optional): Specific document ID/Name filter.
sessionId (string, optional): Existing session ID.
access_token (string, required for auth via EventSource). Response type: text/event-stream Flow:
Checks if Qdrant has points (documents) for user.
Resolves session (creates one if missing).
Embeds user question logically.
Queries Qdrant.
Streams token by token back to client prefixed with data: strings.
GET /api/aitest/ingest-status
Purpose: Poll for document processing completion. Query Parameters: jobId (string). Response: { "jobId": "...", "status": "processing", "progress": 50 }

9 Business Logic
Document Ingestion Flow
User uploads a PDF.
File is saved to local /uploads directory mapped to a Document record.
System queues a job ID into DocumentIngestionQueue.
DocumentIngestionWorker reads from queue.
Text is extracted, split into sentences, grouped into chunks (Sentence size: 6, Overlap: 2).
Forwarded to JinaEmbeddingService in batches of 256.
Vectors inserted directly to Qdrant tagged with userId and documentId.
Chat RAG Flow
User provides question in UI.
Connected via SSE.
Chat History loaded by ChatMemory.
LLM optionally rewrites user question based on history to make semantic sense in isolation.
Search Qdrant via Jina embeddings.
Return context, build prompt via PromptBuilderService.
GroqLLMService is called, streaming chunks back over SSE.
10 Frontend Architecture & Integration Guide
The frontend must handle Token-based auth and standard JSON REST fetch behavior, but Crucially, it must support Server-Sent Events (SSE) using the native JS EventSource or HTTP fetch streaming.

API Dependency Map:

Login View: POST /auth/login → AuthController.
Home View:
GET /sessions → SessionsController.
GET /documents → DocumentsController.
Chat View:
GET /sessions/:id → Loads chat history.
GET /ask-rag-stream?question=...&sessionId=...&access_token=... → Triggers SSE.
Realtime Implementation (SSE) Because standard browser EventSource doesn't support adding HTTP headers like Authorization: Bearer T, you must pass the token in the URL:

const sse = new EventSource(`/api/aitest/ask-rag-stream?question=${encodeURIComponent(q)}&sessionId=${sid}&access_token=${token}`);

sse.onmessage = (e) => {
    // Append e.data to chat UI
};
21 Replace Frontend Guide
To completely rebuild the frontend (e.g., in React, Vue, or Flutter):

Auth Storage: Store the JWT securely. (SecureStorage in Flutter, HTTPOnly if adapted, or LocalStorage for SPAs).
Session Fetching: Call GET /api/sessions immediately after login to populate sidebar.
SSE Connection:
For React Native / Mobile where EventSource might be spotty, utilize libraries like react-native-sse or polyfills.
Chat State:
Maintain a local UI list of [{role: 'user', content: '...'}, {role: 'assistant', content: '...'}].
On SSE response stream, update the last assistant message's content iteratively to create a typewriter effect.
Document Uploading:
Must use multipart/form-data to submit file uploads (assuming a standard controller exists in full source). Then poll /api/aitest/ingest-status to show a progress bar.
Example React Native Integration Note:
import EventSource from "react-native-sse";
// setup connection
const es = new EventSource(`url?access_token=${token}`);
es.addEventListener("message", (event) => {
    if (event.data === "[DONE]") { es.close(); }
    else { appendToMessageList(event.data); }
});
27 Portfolio Review
Ratings
Architecture: 8/10 (Solid Decoupled EF/Repo pattern).
Code Quality: 8/10 (Clean C# structures, utilizes background services).
Scalability: 7/10 (Local file system for uploads limits horizontal scaling. Needs S3 integration).
Security: 7/10 (Standard JWT, but lacks Refresh Tokens).
Backend / DB / RAG: 9/10 (Excellent usage of modern Vector DB pipelines).
Overall Strength
This is a very strong Mid-to-Senior level SaaS backend. It correctly implements advanced AI RAG patterns (embedding chunking, worker queues, SSE pipelines) rather than naive direct API calls.

Weaknesses & Missing Pieces
Local file storage prevents scaling across multiple servers (Docker clusters).
Lack of a refresh-token strategy requires users to login via password frequently.
Frontend appears to be vanilla JS rather than a modern component-based framework (React/Next).
28 Production Readiness Audit
Production Readiness %: 70%

Critical requirements before Production Deploy:

Move Document Uploads to Azure Blob Storage / AWS S3.
Implement CORS accurately.
HTTPS Enforcement (done via JWT RequireHttpsMetadata = true).
Rate Limiting Middleware (missing, prevents abuse on expensive Groq/Jina APIs).
Logging to Application Insights or DataDog (currently only primitive console logging).
Final Verdict
If I were an Engineering Manager, I would strongly appreciate the clean separation of concerns and the correctness of the RAG ingestion pipeline. It demonstrates a salary level of $120k-$150k (Mid-Level to Senior backend logic).

Biggest Strengths: Accurate async SSE implementation, robust chunking logic, decoupled services. What would make it world-class: Cloud blob storage, OAuth integrations (Google/GitHub), Redis for session caching, and a polished frontend using Next.js/React.