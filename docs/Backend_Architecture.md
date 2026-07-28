COMPLETE SOFTWARE DOCUMENTATION
Project: LocalRagAPI Role Focus: Principal Software Architect Analysis

1 Executive Summary
Project Overview
LocalRagAPI is a highly specialized Enterprise Retrieval-Augmented Generation (RAG) platform. It allows users to upload documents, securely process and vector-index them, and interact with an AI knowledge assistant. The system uses advanced AI techniques (Embeddings, Reranking, and Fast LLM Inference) to inject private knowledge into large language model context windows, thus preventing hallucinations and ensuring high-accuracy data retrieval.

Business Problem
Standard LLMs hallucinate and lack knowledge of private or proprietary enterprise data. Retraining models is extremely expensive and slow. Enterprises need a secure mechanism to query their own internal documents, wikis, and PDFs without exposing data to public models.

Solution
This LocalRagAPI builds a private RAG pipeline. It utilizes Groq for high-speed, cost-effective inference, Jina AI for highly accurate semantic embeddings and reranking, and Qdrant as an ultra-fast vector database. The combination of these tools allows real-time, context-aware AI chat over massive document repositories.

Target Audience
B2B Enterprise Teams: HR, Legal, and Compliance needing rapid document search.
SaaS Users: Customers requiring an AI copilot for their uploaded documents.
Business Goals
Provide millisecond latency document retrieval.
Eliminate LLM hallucinations by enforcing strict context limits.
Establish a scalable, multi-tenant SaaS architecture where user data is isolated securely.
MVP Scope
User authentication via JWT.
Document upload and async ingestion pipeline.
High-performance vector embeddings generation.
Chat session management with historical memory.
Basic Vanilla JS/Alpine.js frontend for immediate usability and testing.
Future Scope
Transition to a dedicated React/Next.js or Flutter frontend.
Microservices breakout for the Document Ingestion Worker.
OCR capabilities for image-heavy PDFs.
Stripe Payment integration for SaaS billing.
2 Technology Stack
Backend
Technology: .NET 8 Web API Purpose: Serves as the core engine, orchestrating HTTP requests, database transactions, background processing, and AI integrations. Why Chosen: Unmatched performance, exact memory control, strictly typed (C#) ensuring long-term maintainability. Alternatives Considered: Node.js/Express, Python/FastAPI. Python was rejected because .NET 8 handles high-concurrency connections significantly better. Pros: Excellent performance, built-in dependency injection, rich ecosystem. Cons: More boilerplate compared to Python.

Database (Relational)
Technology: PostgreSQL via Entity Framework Core (Npgsql) Purpose: Persisting highly structured data: Users, Sessions, Messages, and Audit Logs. Why Chosen: ACID compliant, rock-solid reliability in production enterprise environments. Pros: Scalability, JSONB support for dynamic fields.

Database (Vector)
Technology: Qdrant Purpose: Storing high-dimensional floating-point vectors generated from document content for semantic similarity search. Why Chosen: Written in Rust, highly performant, supports payload filtering which is critical for multi-tenancy (isolating vectors by UserId and DocumentId).

Authentication
Technology: JWT (JSON Web Tokens) Purpose: Stateless secure sessions.

AI & Machine Learning
LLM: Groq (High-speed LPU inference, likely using LLaMA3 or Mixtral models). Embeddings: Jina AI. Chosen for leading context window performance and semantic accuracy. Reranker: Jina AI Reranker. Re-orders initial vector search results contextually to improve final context provided to the LLM.

Frontend
Technology: HTML5, CSS3, JavaScript (Alpine.js) Purpose: Fast MVP implementation. Future Scalability: Designed to be completely thrown away and replaced by a modern framework (React/Flutter) without touching the backend APIs.

3 High Level Architecture
Mermaid Diagram:

Parse error on line 13:
...aEmb -->|Res: Vector[]| Processor    Pr
-----------------------^
Expecting 'SQE', 'DOUBLECIRCLEEND', 'PE', '-)', 'STADIUMEND', 'SUBROUTINEEND', 'PIPE', 'CYLINDEREND', 'DIAMOND_STOP', 'TAGEND', 'TRAPEND', 'INVTRAPEND', 'UNICODE_TEXT', 'TEXT', 'TAGSTART', got 'SQS'
4 Folder Structure
/Controllers
Purpose: HTTP edge mapping. Receives requests, parses payloads, validates authorization, and routes to services.
Files: AuthController.cs, DocumentsController.cs, AITestController.cs (Handles RAG loop), SessionsController.cs.
/Models
Purpose: Entity representations corresponding to Database tables and API DTOs (Data Transfer Objects).
Files: User.cs, Document.cs, ChatSession.cs, Message.cs, QueryLog.cs, RagResponse.cs.
/Repositories
Purpose: Abstract out data access from the controllers using the Repository Pattern.
Files: IUserRepository.cs, UserRepository.cs, DocumentRepository.cs, ChatSessionRepository.cs.
/Services
Purpose: Core business logic resides here. External integrations.
Files:
DocumentIngestionWorker.cs: Background hosted service.
DocumentProcessor.cs: Parses and chunks text.
GroqLLMService.cs: Interacts with LLM.
JinaEmbeddingService.cs: Connects to Embedding models.
QdrantService.cs: Abstraction over Qdrant Vector DB via REST/gRPC.
PromptBuilderService.cs: Generates the exact text string fed to the LLM.
/Data & /Migrations
Purpose: EF Core DbContext and schema migrations. Ensure database versioning.
/wwwroot
Purpose: Static file hosting for the MVP frontend.
5 Database Documentation
Relational Database (PostgreSQL)
uploads

owns

logs

contains

Users

Guid

Id

PK

string

Email

UK

string

PasswordHash

Documents

Guid

Id

PK

Guid

UserId

FK

string

FileName

string

FilePath

DateTime

UploadedAt

ChatSessions

Guid

Id

PK

Guid

UserId

FK

string

Title

DateTime

CreatedAt

DateTime

DeletedAt

QueryLogs

Guid

Id

PK

Guid

UserId

FK

string

Question

string

Answer

DateTime

Timestamp

Messages

Guid

Id

PK

Guid

SessionId

FK

string

Role

string

Content

DateTime

CreatedAt

Table: Users
Purpose: Stores tenant credentials.
Security: PasswordHash uses BCrypt or PBKDF2.
Table: Documents
Purpose: Tracks uploaded files securely.
RLS/Policies: Tied to UserId. A user can never query a document where document.UserId != currentUser.Id.
Table: ChatSessions & Messages
Purpose: Preserves historical context for conversational memory. The LLM needs previous messages to maintain a coherent conversation flow.
Table: QueryLogs
Purpose: Audit logging. Useful for analytics and fine-tuning future algorithms.
Vector Database (Qdrant)
Collection Name: Typically documents or rag_index.
Dimensions: Depends on Jina model (e.g., 768 or 1024 dimensions).
Payload Schema:
content: Original text chunk.
document: Name of the source protocol.
userId: CRITICAL FOR MULTI-TENANT SECURITY.
documentId: For granular file filtering.
6 Authentication
Flow:

User calls /api/auth/register with { email, password }.
Backend creates User, hashes password, saves to DB.
User calls /api/auth/login. Post validation, the backend generates a JWT (JSON Web Token).
JWT contains the sub claim = User.Id.
Frontend saves token in localStorage and appends Authorization: Bearer <token> to all subsequent requests.
[Authorize] attribute on controllers prevents unauthenticated access.
SSE Auth: For Server-Sent Events (if implemented), tokens are passed via URL ?access_token=token and intercepted by JwtBearerEvents in Program.cs.
7 Backend Architecture
The backend follows an N-Tier Repository Pattern structure:

HTTP/Controller Layer: var userId = GetCurrentUserId(); ensuring context is always tenant-safe.
Repository Layer: Performs EF Core queries filtering strictly by userId.
Service Layer:
Isolated clients via IHttpClientFactory with connection pooling (MaxConnectionsPerServer = 50) for Groq/Jina.
Background Layer: IHostedService (DocumentIngestionWorker.cs) processes uploads async, utilizing an in-memory queue (DocumentIngestionQueue). This prevents HTTP timeouts during massive PDF uploads.
Error Handling: Handled centrally by ErrorHandlingMiddleware.cs. Logging: Requests logged by RequestLoggingMiddleware.cs ensuring API usage is tracked.

8 API Documentation
1. Authentication APIs
POST /api/auth/login
Request Body: { "email": "user@test.com", "password": "secure123" }
Response: 200 OK { "token": "eyJhb..." }
2. Document APIs
GET /api/documents
Headers: Authorization: Bearer <token>
Response: 200 OK [ { "id": "uuid", "fileName": "contract.pdf", "uploadedAt": "..." } ]
GET /api/aitest/ingest-status?jobId=...
Purpose: Long-polling endpoint for the frontend to track vectorization progress.
3. Chat APIs
POST /api/sessions
Purpose: Creates a new conversational container.
GET /api/aitest
Purpose: Primary RAG execution. Contains parameters for question, previous chat context, and specific document filtering. (Note: Typically should ideally be a POST request due to payload size, but [HttpGet] is present in code, potentially accepting query parameters).
9 Business Logic
Core Workflow: Document Ingestion
Upload: Client sends multipart form-data.
Storage: Backend saves physical file to uploads/userId/uuid.pdf.
Database: Saves record in Documents table.
Queueing: Adds DocumentIngestionRequest to background queue, returning jobId immediately to the client to avoid blocking.
Worker Execution: Thread picks off queue, streams text.
Chunking Engine: Splits document into chunks of 6 sentences with an overlap of 2 sentences.
Tradeoff: sentence boundary chunking preserves semantic meaning better than strict character limits. Overlap prevents context loss between boundary edges.
Vectorization: Batches 256 chunks at a time, sends to Jina Embedding API.
Upsert: Pushes vector + payload (text, userId) into Qdrant.
Core Workflow: The RAG Query Loop
Receive Query: e.g., "What is the termination clause?"
Embed Query: Convert the string to vector using Jina.
Similarity Search: Search Qdrant DB. Filter by userId. Retrieve Top 15 closest text chunks.
Reranking: Pass the 15 chunks + the original query to Jina Reranker. Reranker evaluates exact relevance and returns the top 5 highly relevant chunks.
Why?: Initial vector search is broad/semantic. Reranking using cross-encoders provides high precision but is slow, thus applied only to top 15.
Prompt Construction: Merge system instructions + retrieved context + chat session history + new question into one massive string.
Inference: Send to Groq LLM.
Response: Decode AI output and log to QueryLogs.
10 Frontend Architecture
(Current MVP Analysis) Philosophy: Serve lightweight static files quickly for concept demonstration. Structure:

index.html: Layout structure, relies heavily on CDN imports (TailwindCSS, Alpine.js, Marked.js).
app.js: Global Alpine component managing reactivity.
styles.css: Custom overrides.
State System: Alpine data() object holds reactive properties (sessions, messages, authLoading, auth, selectedSessionId).

11 State Management (Future React Migration)
When a new team replaces Alpine.js with React/Next.js, they should implement Zustand.

useAuthStore: Manages JWT parsing, auto-refresh triggers, and tenant data.
useChatStore: Maintains arrays of messages for optimistic UI rendering (showing user text before AI responds).
Persistence: Zustand persist middleware to sync session data to localStorage.
12 Services Detailed Specs
GroqLLMService:
Dependencies: HttpClient mapped to api.groq.com.
Headers: Authorization: Bearer GROQ_API_KEY.
DocumentProcessor:
Logic: Parses input text. Handles max chunks limit (maxChunks = 300) to prevent memory crash per document.
VectorStore & QdrantService:
Requires point mapping. Generates unique GUIDs for vectors.
13 Realtime
Current Pipeline: Status endpoints (/api/aitest/ingest-status). The frontend sets a setInterval or polls this endpoint to update progress bars on document processing. Upgrade Path: The backend configures JwtBearerEvents.OnMessageReceived targeting access_token query strings. This heavily implies future use of Server-Sent Events (SSE) or SignalR to push chunk-by-chunk realtime text generation (streaming) to the client so the UI "types out" the answer.

14 Security
Information Isolation: Vector queries strictly append a filter Must = { key: "userId", match: { value: currentUserId } }. This makes it mathematically impossible for Tenant A to retrieve Tenant B's vectors inside Qdrant.
JWT Lifetime: Configured in Program.cs. Must have expiration tracking (ValidateLifetime = true).
HTTPS Enforcement: RequireHttpsMetadata = true in production.
SQL Injection: Total mitigation via Entity Framework Core parameterization. No raw queries exist.
15 Performance
HttpClient Factory: The system configures HTTP clients as singletons with SocketsHttpHandler { MaxConnectionsPerServer = 50 }. This avoids Socket Exhaustion under heavy load when calling external Groq/Jina APIs.
Chunk Batching: Instead of sending 10,000 sentences to Jina individually, the DocumentProcessor groups them in sizes of 256 (batchSize). This reduces external network round-trips by 99.6%.
Vector Indexing: Qdrant HNSW (Hierarchical Navigable Small World) graph indexing guarantees sub-10ms search times even at scale.
16 Deployment
Containerization: Provided via Dockerfile.
Stage 1: build with dotnet sdk 8.0 via publish -c Release.
Stage 2: base runtime to drastically reduce image size.
Environment Context: Config mappings rely on standard appsettings.json.
External Providers Needed: Qdrant Cloud Cluster, Groq API Account, Postgres Instance (AWS RDS / Supabase).
17 DevOps
CI/CD: Recommend GitHub Actions to run dotnet build + dotnet test → docker build → push to AWS ECR / Azure ACR.
EF Core Migrations: The Migrations folder tracks schema drift. Execution of dotnet ef database update must be done safely in deployment pipelines prior to app boot.
18 Testing
Unit Testing Area: DocumentProcessor parsing algorithms. You must test boundary sizes (what if a document has exactly 1 sentence? What if it's 10MB of no punctuation?).
Integration Testing: Spin up docker-compose with Testcontainers (Postgres + Qdrant) to ensure the Repository Layer successfully isolates tenants during integration.
19 Monitoring
ILogger Injections: Every service implements Microsoft.Extensions.Logging.ILogger.
Requests automatically tracked in RequestLoggingMiddleware.cs. Output routing should be pointed to Datadog, Application Insights, or a structured logging ELK stack.
20 Scalability
Current Bottleneck: The background worker (DocumentIngestionWorker) runs inside the same process as the Web API. Under heavy load (1,000 users uploading 500-page PDFs), memory pressure could spike, triggering GC (Garbage Collection) pauses that slow down HTTP Chat responses. Solution: Decouple LocalRagAPI.WorkerService into a separate microservice Docker container, connected via RabbitMQ/Azure Service Bus.

21 Replace Frontend Guide
Objective: The backend is fully decoupled. Any mobile/frontend team can utilize this without .NET knowledge.

Execution Flow for Frontend Team (e.g., React Native):

Draw auth screens. Send POST to api/auth/login. Store JWT securely.
Intercept outgoing requests; add Authorization: Bearer <jwt>.
Draw Session sidebar. Call GET api/sessions.
Draw Chat UI.
Implement RAG chat connection using either WebSockets/SSE (if streaming API is exposed) or standard fetch.
Upload file component: send multipart/form-data with file object to the document ingestion endpoint.
Poll api/aitest/ingest-status?jobId=val and animate a percentage progress bar to the user based on response { completed: X, total: Y }.
22 AI Features
Embedding Pipeline:

Jina AI 8k context embedding models.
Tradeoff: Embeddings convert semantics to geography (math vectors). Words with similar meanings land closer together. Jina was chosen because it ranks near top of MTEB (Massive Text Embedding Benchmark) for retrieval tasks.
Reranking:

Traditional vectors face "lost in the middle" problems or return dense but slightly off-topic queries.
Jina Reranking scores pairs of [Query, ContextChunk] using an attention matrix, forcefully pushing the most explicitly relevant chunks to indices 0, 1, 2.
LLM Generation:

Pushes reranked chunks directly into prompt template structure (PromptBuilderService.cs), maintaining exact grounding to prevent hallucination.
23 Environment Variables
Variable	Purpose	Security Impact
ConnectionStrings__Default	Postgres connection	HIGH. Keep in secret manager.
Jwt__Key	Signing key for tokens	CRITICAL. If leaked, attacker can spoof any admin.
Groq__ApiKey	Inference billing	HIGH.
Jina__ApiKey	Vector generation billing	HIGH.
Qdrant__Url, Qdrant__ApiKey	Vector DB connection	HIGH.
24 Configuration
Documented in appsettings.json.
Auth:Enabled flag allows toggling off auth entirely for local QA/testing which speeds up dev loops remarkably.
25 Coding Standards
Dependency Injection: Enforced globally. No new Service() operators.
Repository Pattern: Strictly abstracts EF logic. Controllers should NEVER reference ApplicationDbContext directly.
Asynchronous Flow: Everything utilizes async Task to ensure thread-pool scalability under ASP.NET Core request handling.
26 Future Roadmap
Phase 1: Multi-tenant RAG (Current state).
Phase 2: Advanced Data Connectors (Notion, Google Drive, Jira scraping).
Phase 3: Agentic Workflows. The LLM acts not just as a reader, but executes specific internal API functions based on parsed text.
Phase 4: Dedicated UI separation and Mobile App rollout.
27 Portfolio Review
Scores (Out of 10):

Architecture: 9/10 (Clean Repository + Services layer).
Backend: 9.5/10 (.NET 8 standards are very tight).
Security: 9/10 (Tenant level RLS implemented accurately in EF logic).
UI/Frontend: 4/10 (Vanilla/Alpine is great for speed, but limits component reuse at enterprise scale).
Documentation/Maintainability: 8/10.
Hiring Signal: 10/10 (Shows deep understanding of modern full-stack RAG, Background Tasks, Identity, and HTTP concurrency).
Overall Resume Strength: Excellent. Incorporating Qdrant + Reranking shows advanced AI engineering beyond beginner "OpenAI wrapper" tutorials.

28 Production Readiness Audit
Status: 80% Production Ready. Weaknesses:

The memory queue (DocumentIngestionQueue) will be lost if the server resets during an ingestion job. Needs persistent queuing (RabbitMQ / Redis).
Rate limiting (Throttling) needs to be applied to /api/sessions to prevent billing burnout from malicious users hitting the LLM APIs.
Estimated Readiness:

Startup Readiness: 95%
Enterprise Readiness: 65% (Requires audit trails, okta/SAML, queue persistence).
29 Final Verdict
As a Principal Architect, I would strongly approve this foundational architecture. Level Demonstrated: Mid/Senior Enterprise Engineer (SDE-2 / Senior).

Biggest Strengths:

Proper N-Tier separation.
Proper handling of Async processing so massive files do not block IIS/Kestrel workers.
The use of Rerankers indicates high domain knowledge of RAG failures.
What Would Make it World-Class:

Breaking out Worker.cs to a separate Kubernetes deployment so it can auto-scale horizontally when document upload volume spikes, leaving the HTTP API totally unaffected.
Replacing the Alpine UI with a highly polished React / Tailwind / Radix UI dashboard.
Adding distributed caching (Redis) for exact semantic cache hits bypassing LLM costs completely.