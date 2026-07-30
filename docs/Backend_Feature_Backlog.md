# Backend Feature Backlog

## Delete Document
- **Priority**: High
- **Reason**: Users need to be able to remove sensitive or outdated documents from their RAG vector namespace and SQL database to manage storage limits and knowledge base accuracy.
- **Backend limitation**: `DocumentsController.cs` only exposes `[HttpGet]` for `List()`. There is no `[HttpDelete("{id}")]` endpoint defined.
- **Suggested API**: `DELETE /api/documents/{id}`
- **Frontend impact**: Allows us to render a trash icon and confirmation modal on `/dashboard/documents`.

## Document Preview API
- **Priority**: Medium
- **Reason**: Users want to visually verify the contents of the PDFs they have uploaded directly inside the application.
- **Backend limitation**: No endpoint serves the physical file binaries or thumbnails back to the authenticated user.
- **Suggested API**: `GET /api/documents/{id}/preview`
- **Frontend impact**: Allows us to open the PDF in an embedded iframe viewer or modal.

## Download Document API
- **Priority**: Medium
- **Reason**: Users may need to retrieve the original source document from the platform for offline reading.
- **Backend limitation**: No endpoint exposes the raw file stream for download securely.
- **Suggested API**: `GET /api/documents/{id}/download`
- **Frontend impact**: We can provide a download button on the document card.

## Document Metadata Expansion
- **Priority**: Low
- **Reason**: Users need context about their documents, such as file size, page count, and exact processing status (Failed, Processing, Ready).
- **Backend limitation**: The `Documents` table only stores `Id`, `UserId`, `FileName`, `FilePath`, and `UploadedAt`. It does not store file sizes or granular chunking status.
- **Suggested API**: Expand `GET /api/documents` to include `{ size, status, pageCount }` properties.
- **Frontend impact**: Allows for a richer UI card showing processing status badges and storage consumption metrics.

## Enterprise Health Metrics
- **Priority**: High
- **Reason**: The Health Dashboard requires granular telemetry to provide a production-grade monitoring experience.
- **Backend limitation**: `HealthController.cs` currently only exposes `status`, `timestamp`, and `version`. It lacks granular sub-system health statuses.
- **Suggested API**: Expand `GET /api/health` to include:
  - `uptime` (Time since process start)
  - `memoryUsage` (Process memory telemetry)
  - `cpuUsage` (Process CPU telemetry)
  - `PostgreSQL Status` (Database connectivity)
  - `Qdrant Status` (Vector DB connectivity)
  - `Groq Status` (LLM connectivity)
  - `Jina Embeddings Status` (Embeddings provider connectivity)
  - `Background Worker Status` (Ingestion pipeline health)
  - `Queue Length` (Jobs pending in processing queue)
  - `Build SHA` & `Git Commit` (For version tracking)
  - `Deployment Timestamp` (For uptime tracking)
  - `Application Environment` (Development, Staging, Production)
  - `Database Response Time` (Internal latency)
- **Frontend impact**: Allows the dashboard to render individual service cards, uptime metrics, and precise bottleneck indicators rather than a single generic 'Healthy' badge.
