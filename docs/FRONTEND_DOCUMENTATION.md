# Frontend Documentation — KineticLogic RAG Platform

> **Generated**: 2026-08-01  
> **Framework**: Next.js 16.2.12 (App Router)  
> **React**: 19.2.4  
> **State**: Zustand 5.0.14  
> **Styling**: Tailwind CSS v4 + shadcn/ui (base-nova)  
> **Language**: TypeScript 5.x

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Folder Structure](#2-folder-structure)
3. [Routing](#3-routing)
4. [Navigation Map](#4-navigation-map)
5. [Page Documentation](#5-page-documentation)
6. [Components](#6-components)
7. [State Management](#7-state-management)
8. [API Consumption](#8-api-consumption)
9. [Forms](#9-forms)
10. [Authentication UI](#10-authentication-ui)
11. [Authorization UI](#11-authorization-ui)
12. [Layout System](#12-layout-system)
13. [Theme](#13-theme)
14. [Assets](#14-assets)
15. [Performance](#15-performance)
16. [Accessibility](#16-accessibility)
17. [SEO](#17-seo)
18. [Error Boundaries](#18-error-boundaries)
19. [Code Quality](#19-code-quality)
20. [Architecture Diagram](#20-architecture-diagram)

---

## 1. Project Overview

**KineticLogic** is an enterprise Retrieval-Augmented Generation (RAG) platform frontend. It provides a dark-themed, brutalist-style web interface for:

- **Document Ingestion**: Upload PDF/TXT files → backend chunks, embeds, and indexes them in Qdrant.
- **RAG Chat**: Query uploaded documents via streaming Server-Sent Events (SSE) powered by Groq Llama 3.
- **Session Management**: Create, rename, and delete persistent conversation contexts.
- **System Health Monitoring**: Real-time health dashboard with auto-refresh showing backend service statuses.
- **Demo Mode**: Full offline fallback when the .NET 8 backend is unreachable, serving mock data so recruiters/reviewers can explore the UI without a live API.

### Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.2.12 (App Router) |
| Language | TypeScript 5.x |
| UI Library | React 19.2.4 |
| State Mgmt | Zustand 5.0.14 |
| Styling | Tailwind CSS v4 + shadcn/ui (base-nova) |
| Forms | react-hook-form 7.83, zod 3.25.76 (installed but not actively used in pages yet) |
| Animation | Framer Motion 12.42.2 |
| Icons | Lucide React 1.27.0 |
| Markdown | react-markdown 10.1, rehype-highlight, remark-gfm |
| PDF Viewer | react-pdf 10.4.1 (installed, used via iframe preview) |
| Dropzone | react-dropzone 19.1.1 |
| Toasts | react-hot-toast 2.6.0 |
| Date Utils | date-fns 4.4.0 |
| Theming | next-themes 0.4.6 (installed, not actively used — app is dark-only) |

### Environment Variables

| Variable | Purpose | Example |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Backend API root URL | `http://localhost:5000/api` |

Defined in `src/config/env.ts`. The app throws at startup if this variable is missing.

---

## 2. Folder Structure

```
d:\rag frontend\
├── docs/                           # Project documentation
│   ├── Backend_API.md
│   ├── Backend_Architecture.md
│   ├── Backend_Feature_Backlog.md
│   ├── Design.md
│   └── FRONTEND_DOCUMENTATION.md   # THIS FILE
├── public/                         # Static assets
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
├── src/
│   ├── app/                        # Next.js App Router pages & layouts
│   │   ├── layout.tsx              # Root layout (fonts, Toaster)
│   │   ├── page.tsx                # Landing page (/)
│   │   ├── globals.css             # Global styles + CSS vars
│   │   ├── login/
│   │   │   └── page.tsx            # Login / Register page
│   │   ├── try-demo/
│   │   │   └── page.tsx            # Demo initialization flow
│   │   ├── architecture/
│   │   │   └── page.tsx            # Architecture stub page
│   │   ├── features/
│   │   │   └── page.tsx            # Features stub page
│   │   └── dashboard/
│   │       ├── layout.tsx          # Dashboard layout (sidebar + auth guard)
│   │       ├── page.tsx            # Dashboard overview
│   │       ├── analytics/
│   │       │   └── page.tsx        # Analytics stub
│   │       ├── chat/
│   │       │   ├── page.tsx        # New chat session creator
│   │       │   └── [id]/
│   │       │       └── page.tsx    # Active chat session (streaming)
│   │       ├── documents/
│   │       │   └── page.tsx        # Document knowledge base
│   │       ├── health/
│   │       │   └── page.tsx        # System health dashboard
│   │       ├── sessions/
│   │       │   └── page.tsx        # Session manager
│   │       └── upload/
│   │           └── page.tsx        # Document upload (drag & drop)
│   ├── components/
│   │   ├── landing/                # Landing page section components
│   │   │   ├── HeroSection.tsx
│   │   │   ├── ArchitectureVisualizer.tsx
│   │   │   ├── FeatureShowcase.tsx
│   │   │   ├── TechStackSection.tsx
│   │   │   └── FAQAndFooter.tsx
│   │   └── ui/                     # Reusable UI primitives (shadcn)
│   │       └── button.tsx
│   ├── config/
│   │   └── env.ts                  # Environment variable exports
│   ├── features/                   # (Empty — reserved for feature modules)
│   ├── hooks/                      # (Empty — reserved for custom hooks)
│   ├── lib/
│   │   ├── constants.ts            # App-wide constants (URLs)
│   │   └── utils.ts                # cn() utility (clsx + tailwind-merge)
│   ├── providers/                  # (Empty — reserved for context providers)
│   ├── services/                   # API service classes
│   │   ├── api.ts                  # ApiClient base class (fetch wrapper)
│   │   ├── AuthService.ts          # Login / Register
│   │   ├── ChatService.ts          # RAG streaming + general chat
│   │   ├── DemoService.ts          # Demo initialization
│   │   ├── DocumentService.ts      # CRUD for documents
│   │   ├── HealthService.ts        # System health checks
│   │   ├── SessionService.ts       # Chat session CRUD
│   │   └── mocks.ts                # Mock data for demo mode
│   ├── stores/                     # Zustand stores
│   │   ├── authStore.ts            # Auth state (token, isAuthenticated)
│   │   ├── chatStore.ts            # Chat session state (messages, streaming)
│   │   ├── demoStore.ts            # Demo mode flag
│   │   └── uploadStore.ts          # Upload progress state
│   ├── types/
│   │   └── backend.ts              # TypeScript interfaces for API contracts
│   └── utils/
│       └── ErrorHandler.ts         # Centralized error handling (AppError)
├── .env.example
├── .env.local
├── components.json                 # shadcn/ui configuration
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

---

## 3. Routing

All routes use the Next.js App Router convention under `src/app/`.

| URL | Component File | Protected | Layout | Purpose |
|---|---|---|---|---|
| `/` | `src/app/page.tsx` | No | Root | Landing page with hero, architecture viz, features, tech stack, FAQ, footer |
| `/login` | `src/app/login/page.tsx` | No | Root | Login / Register form with demo mode fallback |
| `/try-demo` | `src/app/try-demo/page.tsx` | No | Root | Backend health probe → redirect to `/login` or demo mode → redirect to `/dashboard` |
| `/architecture` | `src/app/architecture/page.tsx` | No | Root | **Stub** — "Coming Soon" placeholder |
| `/features` | `src/app/features/page.tsx` | No | Root | **Stub** — "Coming Soon" placeholder |
| `/dashboard` | `src/app/dashboard/page.tsx` | **Yes** | Dashboard | Overview: metrics, recent activity, quick actions, empty state, demo init |
| `/dashboard/analytics` | `src/app/dashboard/analytics/page.tsx` | **Yes** | Dashboard | **Stub** — "Analytics integration pending" |
| `/dashboard/chat` | `src/app/dashboard/chat/page.tsx` | **Yes** | Dashboard | Create a new RAG session (title input form) |
| `/dashboard/chat/[id]` | `src/app/dashboard/chat/[id]/page.tsx` | **Yes** | Dashboard | Active chat session with streaming responses, markdown rendering |
| `/dashboard/documents` | `src/app/dashboard/documents/page.tsx` | **Yes** | Dashboard | Knowledge base: list, search, sort, preview, download, delete documents |
| `/dashboard/health` | `src/app/dashboard/health/page.tsx` | **Yes** | Dashboard | System health: status indicators, latency, timeline, core service checks |
| `/dashboard/sessions` | `src/app/dashboard/sessions/page.tsx` | **Yes** | Dashboard | Manage chat sessions: list, search, sort, create, rename, delete |
| `/dashboard/upload` | `src/app/dashboard/upload/page.tsx` | **Yes** | Dashboard | Drag-and-drop file upload with progress tracking and ingestion status polling |

**Protection**: All `/dashboard/*` routes are guarded by `src/app/dashboard/layout.tsx` which checks `isAuthenticated || isDemoMode`. Unauthenticated users are redirected to `/login`.

**Roles**: No role-based access control exists. All authenticated users (or demo users) have the same permissions.

---

## 4. Navigation Map

### Navigation Tree

```
Landing Page (/)
├── Header Nav
│   ├── Log in → /login
│   ├── Try Demo → /try-demo
│   └── Open Workspace → /dashboard (if authenticated)
├── HeroSection
│   ├── Try Demo → /try-demo
│   ├── Live Demo → External URL (LIVE_DEMO_URL)
│   ├── Login → /login
│   └── GitHub → External URL (GITHUB_REPOSITORY_URL)
└── Footer
    └── Source Code → External URL (GITHUB_REPOSITORY_URL)

Login (/login)
├── Submit → / (on success)
├── Demo Mode → stays on page (populates mock credentials)
└── Register toggle → same page

Try Demo (/try-demo)
├── Backend Online → /login (auto-redirect)
└── Backend Offline → /dashboard (after accepting demo mode)

Dashboard (/dashboard)
├── Sidebar Navigation
│   ├── Overview → /dashboard
│   ├── Chat → /dashboard/chat
│   ├── Documents → /dashboard/documents
│   ├── Upload → /dashboard/upload
│   └── Sessions → /dashboard/sessions
├── Quick Actions
│   ├── Ingest New Document → /dashboard/upload
│   ├── Start RAG Session → /dashboard/chat
│   └── View System Health → /dashboard/health
├── Empty State
│   ├── Upload Documents → /dashboard/upload
│   └── Try Demo → initializes demo via API
└── Sign Out → /

Chat List (/dashboard/chat)
└── Create Session → /dashboard/chat/[id]

Chat Session (/dashboard/chat/[id])
└── (Self-contained — no outgoing navigation)

Documents (/dashboard/documents)
├── Upload Document (empty state) → /dashboard/upload
├── Preview Modal → in-page iframe
└── Delete Modal → in-page confirmation

Sessions (/dashboard/sessions)
├── Click Session → /dashboard/chat/[id]
├── New Session → in-page modal
├── Rename Session → in-page modal
└── Delete Session → in-page modal

Upload (/dashboard/upload)
├── Success → /dashboard/documents
├── Success → /dashboard/chat
└── Retry → resets form

Health (/dashboard/health)
└── (Self-contained — auto-refreshing)

Analytics (/dashboard/analytics)
└── (Stub — no navigation)
```

### Mermaid Navigation Diagram

```mermaid
graph TD
    A["/ Landing Page"] -->|Log in| B["/login"]
    A -->|Try Demo| C["/try-demo"]
    A -->|Open Workspace| D["/dashboard"]
    A -->|Live Demo| EXT1["External: LIVE_DEMO_URL"]
    A -->|GitHub| EXT2["External: GITHUB_REPOSITORY_URL"]

    B -->|Success| A
    B -->|Demo Mode| B

    C -->|Backend Online| B
    C -->|Backend Offline + Accept Demo| D

    D -->|Sidebar: Chat| E["/dashboard/chat"]
    D -->|Sidebar: Documents| F["/dashboard/documents"]
    D -->|Sidebar: Upload| G["/dashboard/upload"]
    D -->|Sidebar: Sessions| H["/dashboard/sessions"]
    D -->|Quick Action: Health| I["/dashboard/health"]
    D -->|Sign Out| A
    D -->|Demo Init| D

    E -->|Create Session| J["/dashboard/chat/[id]"]
    H -->|Click Session| J
    H -->|New Session| H
    G -->|Success: View Docs| F
    G -->|Success: Create Chat| E
    F -->|Empty: Upload| G

    style A fill:#FF5722,color:#000
    style D fill:#1A1A1A,stroke:#FF5722
    style J fill:#1A1A1A,stroke:#FF5722
```

---

## 5. Page Documentation

### 5.1 Landing Page — `/`

| Attribute | Value |
|---|---|
| **File** | `src/app/page.tsx` |
| **Purpose** | Marketing landing page showcasing the RAG platform's architecture, features, and tech stack |
| **Route** | `/` |
| **Protected** | No |
| **Layout** | Root Layout |

**Components Used**: `HeroSection`, `ArchitectureVisualizer`, `FeatureShowcase`, `TechStackSection`, `FAQAndFooter`, `Link`, `buttonVariants`

**Stores Used**: `useAuthStore` (reads `isAuthenticated`), `useDemoStore` (reads `isDemoMode`)

**Forms**: None

**Loading State**: None

**Error State**: None

**Empty State**: None

**Navigation**:
- Links to: `/login`, `/try-demo`, `/dashboard` (conditional)
- Linked from: `/login` (success redirect), Sign Out button

> [!WARNING]
> **Bug Found**: `FAQAndFooter` is imported twice on line 7 and line 8 of `src/app/page.tsx`. This is a duplicate import that will cause a build warning or error.

> [!WARNING]
> **Bug Found**: This component uses `useAuthStore` and `useDemoStore` (client-side Zustand hooks) but is **not** marked with `'use client'`. This will cause a runtime error in Next.js 16 because hooks cannot be called from Server Components.

---

### 5.2 Login Page — `/login`

| Attribute | Value |
|---|---|
| **File** | `src/app/login/page.tsx` |
| **Purpose** | Authenticate users via email/password or allow demo mode entry |
| **Route** | `/login` |
| **Protected** | No |
| **Layout** | Root Layout |

**Components Used**: `Button` (shadcn)

**Hooks Used**: `useState` (7 state variables), `useRouter`

**Stores Used**: `useAuthStore` (reads `login` action), `useDemoStore` (reads `isDemoMode`, `setDemoMode`)

**Forms**:
- Email/password form with native `<form onSubmit>`
- Fields: `email` (type=email, required), `password` (type=password, required)
- No schema-based validation (no zod/react-hook-form integration on this page)

**Validation**: HTML5 `required` + `type="email"` only

**Loading State**: `Loader2` spinner replaces submit button text

**Error State**: 
- Inline error banner (`bg-destructive/10`) for credential errors
- Full-page "Connection Refused" state with `ServerOff` icon when backend is unreachable
- "Continue in Demo Mode" / "Retry Connection" actions on backend failure

**Empty State**: N/A

**Navigation**:
- On success: `router.push('/')`
- Links to: Demo mode fallback (stays on page)
- Linked from: `/` (header), `/try-demo` (redirect when backend is online)

---

### 5.3 Try Demo Page — `/try-demo`

| Attribute | Value |
|---|---|
| **File** | `src/app/try-demo/page.tsx` |
| **Purpose** | Probe backend health, redirect to login or enter demo mode |
| **Route** | `/try-demo` |
| **Protected** | No |
| **Layout** | Root Layout |

**Components Used**: `Button` (shadcn)

**Hooks Used**: `useState`, `useEffect`, `useRouter`

**Stores Used**: `useDemoStore` (writes `setDemoMode`)

**API Calls**: `HealthService.checkHealth()` on mount

**Forms**: None

**Loading State**: `Loader2` spinner + "Probing backend infrastructure..." message

**Error State**: "Backend Unavailable" card with `ServerOff` icon and "Continue in Demo Mode" button

**Empty State**: N/A

**Navigation**:
- Backend online: auto-redirect to `/login` after 2 seconds
- Backend offline + demo accepted: auto-redirect to `/dashboard` after 3 seconds
- Linked from: `/` (HeroSection, header)

---

### 5.4 Architecture Page — `/architecture`

| Attribute | Value |
|---|---|
| **File** | `src/app/architecture/page.tsx` |
| **Purpose** | **Stub** — "Coming Soon" placeholder for architecture visualization |
| **Route** | `/architecture` |
| **Protected** | No |
| **Layout** | Root Layout |

**Components Used**: None (pure JSX)

**States**: No local state, no stores, no hooks, no API calls

> [!NOTE]
> This page is a static placeholder. No navigation links in the current app point to it.

---

### 5.5 Features Page — `/features`

| Attribute | Value |
|---|---|
| **File** | `src/app/features/page.tsx` |
| **Purpose** | **Stub** — "Coming Soon" placeholder for features deep dive |
| **Route** | `/features` |
| **Protected** | No |
| **Layout** | Root Layout |

**Components Used**: None (pure JSX)

**States**: No local state, no stores, no hooks, no API calls

> [!NOTE]
> This page is a static placeholder. No navigation links in the current app point to it.

---

### 5.6 Dashboard Overview — `/dashboard`

| Attribute | Value |
|---|---|
| **File** | `src/app/dashboard/page.tsx` |
| **Purpose** | System overview: metrics grid, recent activity, quick actions, empty workspace onboarding, demo initialization |
| **Route** | `/dashboard` |
| **Protected** | Yes (via dashboard layout) |
| **Layout** | Dashboard Layout (sidebar) |

**Components Used**: Lucide icons only

**Hooks Used**: `useState`, `useEffect`, `useRouter`

**Stores Used**: None directly (auth guard is in layout)

**API Calls**:
- `DocumentService.getDocuments()` — on mount
- `SessionService.getSessions()` — on mount
- `HealthService.checkHealth()` — on mount (catch returns null)
- `DemoService.initializeDemo()` — on user action
- `DocumentService.getDocuments()` — after demo init
- `SessionService.createSession(question)` — on suggested question click

**Forms**: None

**Loading State**: Full-page `Loader2` spinner

**Error State**: Full-page `AlertCircle` with error message

**Empty State**: "Empty Workspace" card with two CTA buttons: "Upload Documents" and "Try Demo"

**Navigation**:
- Quick Actions: `/dashboard/upload`, `/dashboard/chat`, `/dashboard/health`
- Empty state: `/dashboard/upload`
- Demo suggested question: `/dashboard/chat/[newSessionId]?q=...`
- Linked from: Sidebar "Overview", `/try-demo` (demo mode redirect)

---

### 5.7 Analytics Page — `/dashboard/analytics`

| Attribute | Value |
|---|---|
| **File** | `src/app/dashboard/analytics/page.tsx` |
| **Purpose** | **Stub** — "Analytics integration pending" placeholder |
| **Route** | `/dashboard/analytics` |
| **Protected** | Yes |
| **Layout** | Dashboard Layout |

> [!NOTE]
> No sidebar link currently points to this route. The sidebar includes an `Settings` icon import but no "Analytics" entry in `navItems`. This page is **orphaned** — accessible only via direct URL.

---

### 5.8 Chat — New Session — `/dashboard/chat`

| Attribute | Value |
|---|---|
| **File** | `src/app/dashboard/chat/page.tsx` |
| **Purpose** | Form to create a new RAG chat session |
| **Route** | `/dashboard/chat` |
| **Protected** | Yes |
| **Layout** | Dashboard Layout |

**Components Used**: `Button` (shadcn)

**Hooks Used**: `useState`, `useRouter`

**API Calls**: `SessionService.createSession(title)` on form submit

**Forms**:
- Single-field form: session title (text, required, autoFocus)
- No schema validation

**Loading State**: `Loader2` spinner replaces button text

**Error State**: `console.error` only (no UI error display)

**Navigation**:
- On success: `router.push('/dashboard/chat/{session.id}')`
- Linked from: Sidebar "Chat", Dashboard quick action

---

### 5.9 Chat Session — `/dashboard/chat/[id]`

| Attribute | Value |
|---|---|
| **File** | `src/app/dashboard/chat/[id]/page.tsx` |
| **Purpose** | Live chat interface with RAG streaming or general AI chat |
| **Route** | `/dashboard/chat/[id]` |
| **Protected** | Yes |
| **Layout** | Dashboard Layout |

**Components Used**: `Button` (shadcn), `ReactMarkdown` with `rehypeHighlight` + `remarkGfm`, custom `MarkdownComponents`

**Hooks Used**: `useState` (7 state variables), `useEffect` (3), `useRef` (3), `useParams`

**Stores Used**: None directly (reads mode from `localStorage`)

**API Calls**:
- `SessionService.getSessionHistory(sessionId)` — on mount
- `ChatService.streamChat(...)` — RAG mode, SSE streaming
- `ChatService.sendGeneralChat(...)` — General chat mode, POST
- Mode persisted in `localStorage` via key `chat-mode-{sessionId}`

**Forms**:
- Chat input (text, autoFocus, disabled during streaming)

**Loading State**: Skeleton UI with pulse animations (3 placeholder message blocks)

**Error State**: "Session Unavailable" centered error with `Retry` button (reloads page)

**Empty State**: Bot icon + "Ready to assist" message when no messages exist

**Features**:
- Real-time SSE streaming with cursor indicator (`▍`)
- Copy message to clipboard (per-message button)
- Regenerate last response
- Stop generation (AbortController)
- Custom markdown rendering: headings, code blocks with copy button, tables, citation styling (`[Source N]`), links
- Auto-scroll to bottom with smart scroll detection

**Navigation**:
- Self-contained (no outgoing links)
- Linked from: `/dashboard/chat` (create), `/dashboard/sessions` (click session), `/dashboard` (demo question click)

---

### 5.10 Documents — `/dashboard/documents`

| Attribute | Value |
|---|---|
| **File** | `src/app/dashboard/documents/page.tsx` |
| **Purpose** | Knowledge base management: list, search, sort, preview, download, and delete documents |
| **Route** | `/dashboard/documents` |
| **Protected** | Yes |
| **Layout** | Dashboard Layout |

**Components Used**: Lucide icons, `Link`

**Hooks Used**: `useState`, `useEffect`, `useMemo`

**API Calls**:
- `DocumentService.getDocuments()` — on mount + retry
- `DocumentService.getDocumentPreviewUrl(id)` — on preview click
- `DocumentService.downloadDocument(id, fileName)` — on download click
- `DocumentService.deleteDocument(id)` — on delete confirmation

**Forms**: None (search and sort are controlled inputs)

**Loading State**: 6-card skeleton grid with pulse animations

**Error State**: Destructive banner with `AlertCircle` icon, error message, and "Retry Connection" button

**Empty State (no documents)**: Card with 📄 emoji, "No documents uploaded yet" message, and "Upload Document" CTA linking to `/dashboard/upload`

**Empty State (no search results)**: Dashed border card with "No results found" message

**Modals**:
- **Delete Confirmation**: Confirmation dialog with document name, Cancel/Delete buttons, loading state
- **Preview Modal**: Full-screen overlay with iframe PDF viewer, loading spinner ("Decrypting and loading PDF..."), close button

**Navigation**:
- Empty state CTA: `/dashboard/upload`
- Linked from: Sidebar "Documents", upload success screen

---

### 5.11 Health Dashboard — `/dashboard/health`

| Attribute | Value |
|---|---|
| **File** | `src/app/dashboard/health/page.tsx` |
| **Purpose** | Real-time system health monitoring with auto-refresh |
| **Route** | `/dashboard/health` |
| **Protected** | Yes |
| **Layout** | Dashboard Layout |

**Components Used**: Lucide icons

**Hooks Used**: `useState`, `useEffect`, `useRef`, `useCallback`

**API Calls**: `HealthService.checkHealth()` — on mount, every 30 seconds, on manual refresh, and on visibility change

**Loading State**: Two-card skeleton grid with pulse animations

**Error State**: Centered card with `AlertTriangle`, error message, and "Retry" button

**Features**:
- Auto-refresh every 30 seconds with visibility-aware polling (pauses when tab is hidden)
- Status timeline (last 5 checks) displayed horizontally
- Main status card with color-coded left border and animated ping indicator
- Core Services grid (6 services): API Layer, SQL Database, Qdrant Vector DB, File Storage, Background Workers, Configuration (with missing keys indicator)

**Navigation**:
- Self-contained
- Linked from: Dashboard quick actions

> [!NOTE]
> No sidebar link currently points to `/dashboard/health`. It is accessible only via the dashboard's "View System Health" quick action or by direct URL navigation.

---

### 5.12 Sessions — `/dashboard/sessions`

| Attribute | Value |
|---|---|
| **File** | `src/app/dashboard/sessions/page.tsx` |
| **Purpose** | Manage chat sessions: list, search, sort, create, rename, delete |
| **Route** | `/dashboard/sessions` |
| **Protected** | Yes |
| **Layout** | Dashboard Layout |

**Components Used**: Lucide icons, `Link`

**Hooks Used**: `useState` (9 state variables), `useEffect`, `useMemo`, `useRouter`

**API Calls**:
- `SessionService.getSessions()` — on mount
- `SessionService.createSession(title)` — on create
- `SessionService.renameSession(id, title)` — on rename
- `SessionService.deleteSession(id)` — on delete

**Forms**: None (modals use controlled inputs, not `<form>`)

**Loading State**: 6-card skeleton grid

**Error State**: Destructive banner with "Retry Connection" button

**Empty State**: Full card with `MessageSquare` icon, "No conversations yet" message, "New Session" CTA

**Modals**:
- **Create Session**: Title input + mode selector (RAG / General radio cards), Cancel/Create buttons
- **Rename Session**: Title input, Cancel/Save buttons
- **Delete Session**: Confirmation with destructive styling, Cancel/Delete buttons

**Navigation**:
- Click session card: `router.push('/dashboard/chat/{session.id}')`
- Linked from: Sidebar "Sessions"

---

### 5.13 Upload — `/dashboard/upload`

| Attribute | Value |
|---|---|
| **File** | `src/app/dashboard/upload/page.tsx` |
| **Purpose** | Drag-and-drop document upload with ingestion progress tracking |
| **Route** | `/dashboard/upload` |
| **Protected** | Yes |
| **Layout** | Dashboard Layout |

**Components Used**: `Link`, Lucide icons

**Hooks Used**: `useState`, `useCallback`, `useRef`, `useRouter`, `useDropzone`

**API Calls**:
- `DocumentService.uploadDocument(formData)` — file upload
- `DocumentService.getIngestStatus(jobId)` — polled every 1 second until completion or failure

**Validation** (client-side):
- Max file size: 5MB
- Allowed types: `.pdf`, `.txt`

**Loading State**: Multi-stage progress display:
1. `Uploading...`
2. `Queued...` → `Processing...` with batch progress bar
3. `Completed` or `Failed`

**Error States**:
- **Duplicate**: Amber alert with `AlertCircle`, "This document already exists", "Go to Documents" / "Upload Another File" actions
- **Validation**: Same error display for invalid type or oversized file
- **Backend/Network**: Red destructive error with "Retry" button

**Success State**: Green `CheckCircle`, "Document Successfully Indexed", links to "View Documents" and "Create Chat Session", "Upload Another File" reset button

**Navigation**:
- Success: `/dashboard/documents`, `/dashboard/chat`
- Duplicate: `/dashboard/documents`
- Linked from: Sidebar "Upload", Dashboard quick actions, Documents empty state

---

## 6. Components

### 6.1 Landing Components (`src/components/landing/`)

#### HeroSection

| Attribute | Value |
|---|---|
| **File** | `src/components/landing/HeroSection.tsx` |
| **Client Component** | Yes (`'use client'`) |

**Props**: None

**State**: `mounted` (boolean) — prevents SSR hydration mismatch for particle positions

**Dependencies**: `framer-motion` (stagger animations, particle animation), `next/link`, `buttonVariants`, `GITHUB_REPOSITORY_URL`, `LIVE_DEMO_URL`

**Features**:
- Animated particle background (20 floating dots, position randomized via `window.innerWidth/Height`)
- Staggered fade-up entrance animations for badge, heading, description, and CTA buttons
- CTA buttons: "Try Demo", "Live Demo", "Login", "GitHub"

---

#### ArchitectureVisualizer

| Attribute | Value |
|---|---|
| **File** | `src/components/landing/ArchitectureVisualizer.tsx` |
| **Client Component** | Yes (`'use client'`) |

**Props**: None

**State**: None (static data-driven)

**Dependencies**: `framer-motion`, Lucide icons (`FileText`, `Scissors`, `Binary`, `Database`, `Search`, `ArrowRightLeft`, `Cpu`, `MessageSquare`)

**Features**:
- 3-stage pipeline visualization: Ingestion → Storage → Generation
- Animated connecting line across stages (infinite loop)
- Scroll-triggered entrance animations per stage card

---

#### FeatureShowcase

| Attribute | Value |
|---|---|
| **File** | `src/components/landing/FeatureShowcase.tsx` |
| **Client Component** | Yes (`'use client'`) |

**Props**: None

**State**: None (static data-driven)

**Dependencies**: `framer-motion`, Lucide icons

**Features**:
- 6-card grid displaying enterprise features
- Scroll-triggered fade-up entrance animations
- Hover scale effect on icons

---

#### TechStackSection

| Attribute | Value |
|---|---|
| **File** | `src/components/landing/TechStackSection.tsx` |
| **Client Component** | Yes (`'use client'`) |

**Props**: None

**Internal Component**: `SystemHealthWidget` — fetches live health status from `HealthService.checkHealth()` and displays API latency + version

**State**: `health` (HealthResponse | null)

**Dependencies**: `framer-motion`, `HealthService`, Lucide icons

---

#### FAQAndFooter

| Attribute | Value |
|---|---|
| **File** | `src/components/landing/FAQAndFooter.tsx` |
| **Client Component** | Yes (`'use client'`) |

**Props**: None

**State**: `openIdx` (number | null) — tracks which FAQ is expanded

**Dependencies**: `framer-motion`, `next/link`, Lucide icons, `GITHUB_REPOSITORY_URL`

**Features**:
- Accordion-style FAQ (4 items)
- Animated expand/collapse via `framer-motion`
- Footer with branding, copyright, and external links (Privacy/Terms are disabled placeholders)

---

### 6.2 UI Components (`src/components/ui/`)

#### Button

| Attribute | Value |
|---|---|
| **File** | `src/components/ui/button.tsx` |
| **Client Component** | No (server-compatible) |

**Props**: Extends `@base-ui/react` Button.Props + `VariantProps<buttonVariants>`

| Prop | Type | Default |
|---|---|---|
| `variant` | `'default' \| 'outline' \| 'secondary' \| 'ghost' \| 'destructive' \| 'link'` | `'default'` |
| `size` | `'default' \| 'xs' \| 'sm' \| 'lg' \| 'icon' \| 'icon-xs' \| 'icon-sm' \| 'icon-lg'` | `'default'` |
| `className` | `string` | — |

**Exports**: `Button` (component), `buttonVariants` (CVA function for use with non-button elements like `<Link>`)

**Dependencies**: `@base-ui/react/button`, `class-variance-authority`, `cn` utility

---

## 7. State Management

The application uses **Zustand** for global client-side state. There is no Redux, Context API, or React Query usage.

### 7.1 Auth Store

| Attribute | Value |
|---|---|
| **File** | `src/stores/authStore.ts` |
| **Hook** | `useAuthStore` |
| **Persistence** | Yes — `zustand/persist` with key `auth-storage` (localStorage) |

| Property | Type | Description |
|---|---|---|
| `token` | `string \| null` | JWT token |
| `isAuthenticated` | `boolean` | Login status |
| `login(token)` | Action | Stores token in both Zustand and `localStorage` |
| `logout()` | Action | Clears token from both Zustand and `localStorage` |

**Used by**: Landing page (`page.tsx`), Login page, Dashboard layout

---

### 7.2 Chat Store

| Attribute | Value |
|---|---|
| **File** | `src/stores/chatStore.ts` |
| **Hook** | `useChatStore` |
| **Persistence** | No |

| Property | Type | Description |
|---|---|---|
| `activeSessionId` | `string \| null` | Currently active chat session |
| `optimisticMessages` | `Message[]` | Messages array for optimistic UI updates |
| `isStreaming` | `boolean` | Whether a streaming response is in progress |
| `streamingContent` | `string` | Accumulated streaming text |
| Actions | `setActiveSessionId`, `addMessage`, `setMessages`, `clearMessages`, `setStreaming`, `appendStreamingContent`, `clearStreamingContent` | — |

> [!IMPORTANT]
> **This store is defined but NOT actively consumed by any component.** The chat page (`/dashboard/chat/[id]/page.tsx`) manages all its chat state via local `useState` hooks instead. This store appears to be an unused abstraction.

---

### 7.3 Demo Store

| Attribute | Value |
|---|---|
| **File** | `src/stores/demoStore.ts` |
| **Hook** | `useDemoStore` |
| **Persistence** | No |

| Property | Type | Description |
|---|---|---|
| `isDemoMode` | `boolean` | Whether demo mode is active |
| `setDemoMode(val)` | Action | Sets demo mode on/off |

**Used by**: Landing page, Login page, Try Demo page, Dashboard layout, `AuthService`

> [!WARNING]
> Since `demoStore` is **not persisted**, demo mode is lost on page refresh. This is by design for security, but it means a refresh while in demo mode will redirect users to `/login`.

---

### 7.4 Upload Store

| Attribute | Value |
|---|---|
| **File** | `src/stores/uploadStore.ts` |
| **Hook** | `useUploadStore` |
| **Persistence** | No |

| Property | Type | Description |
|---|---|---|
| `isUploading` | `boolean` | Upload in progress |
| `progress` | `number` | Upload progress (0–100) |
| Actions | `setUploading`, `setProgress` | — |

> [!IMPORTANT]
> **This store is defined but NOT actively consumed by any component.** The upload page (`/dashboard/upload/page.tsx`) manages all upload state via local `useState` hooks instead.

---

## 8. API Consumption

All API calls go through `src/services/api.ts` → `ApiClient`, which wraps `fetch()` with:
- JWT Bearer token from `localStorage`
- `Content-Type: application/json` (auto-removed for `FormData`)
- `cache: 'no-store'` on GET requests
- Centralized error handling via `ErrorHandler.getFriendlyMessage(status)`

**Base URL**: `NEXT_PUBLIC_API_BASE_URL` (from `src/config/env.ts`)

---

### 8.1 AuthService (`src/services/AuthService.ts`)

#### `login(email, password)`
| Attribute | Value |
|---|---|
| **Endpoint** | `POST /auth/login` |
| **Request** | `{ email: string, password: string }` |
| **Response** | `{ token: string }` (AuthResponse) |
| **Called by** | Login page (`handleSubmit`) |
| **State Update** | `authStore.login(token)` + `localStorage.setItem('token', token)` |
| **Error Handling** | `ErrorHandler.handle(err)` → inline error banner or backend failure screen |
| **Demo Mode** | Returns mock token `'demo-jwt-token-xyz'` after 500ms delay |

#### `register(email, password)`
| Attribute | Value |
|---|---|
| **Endpoint** | `POST /auth/register` |
| **Request** | `{ email: string, password: string }` |
| **Response** | `{ id: string, email: string }` (RegisterResponse) |
| **Called by** | Login page (`handleSubmit` when `isRegister=true`) |
| **State Update** | Chains into `login()` after success |
| **Error Handling** | 409 Conflict → "An account with this email already exists." |
| **Demo Mode** | Returns mock user after 500ms delay |

---

### 8.2 ChatService (`src/services/ChatService.ts`)

#### `streamChat(question, sessionId, onToken, onComplete, onError, signal?, docId?)`
| Attribute | Value |
|---|---|
| **Endpoint** | `GET /aitest/ask-rag-stream?question={q}&sessionId={id}[&doc={docId}]` |
| **Method** | GET with SSE streaming response |
| **Request** | Query params: `question`, `sessionId`, optional `doc` |
| **Response** | SSE stream: `data: {token}`, `data: [FINAL]`, `data: [DONE]` |
| **Called by** | Chat session page (`executeSend`, RAG mode) |
| **State Update** | Local state: `setStreamingContent`, `setMessages`, `setIsStreaming` |
| **Error Handling** | AbortError → silent; other errors → error message appended as assistant message |
| **Loading UI** | `Loader2` spinner + "Thinking..." text, streaming content with cursor `▍` |

#### `sendGeneralChat(question, history)`
| Attribute | Value |
|---|---|
| **Endpoint** | `POST /aitest/chat` |
| **Request** | `{ question: string, history: Message[] }` |
| **Response** | `{ answer: string }` |
| **Called by** | Chat session page (`executeSend`, General mode) |
| **State Update** | Local state: appends assistant message |
| **Error Handling** | Error message appended as assistant message in bold |

---

### 8.3 DocumentService (`src/services/DocumentService.ts`)

#### `getDocuments()`
| Attribute | Value |
|---|---|
| **Endpoint** | `GET /documents` |
| **Response** | `Document[]` |
| **Called by** | Dashboard overview (on mount), Documents page (on mount + retry), Dashboard (after demo init) |
| **Error Handling** | Dashboard: sets error string; Documents: destructive banner |

#### `uploadDocument(formData)`
| Attribute | Value |
|---|---|
| **Endpoint** | `POST /aitest/upload` |
| **Request** | `FormData` with `file` field |
| **Response** | `{ jobId: string, documentId: string }` |
| **Called by** | Upload page (`processUpload`) |
| **Error Handling** | 409 → duplicate; network → backend error |

#### `getIngestStatus(jobId)`
| Attribute | Value |
|---|---|
| **Endpoint** | `GET /aitest/ingest-status?jobId={jobId}` |
| **Response** | `IngestStatusResponse` (state: 0=Queued, 1=Processing, 2=Completed, 3=Failed) |
| **Called by** | Upload page (polled every 1 second via `setInterval`) |
| **Loading UI** | Progress bar with batch counts and percentage |

#### `deleteDocument(id)`
| Attribute | Value |
|---|---|
| **Endpoint** | `DELETE /documents/{id}` |
| **Response** | `{ success: boolean, message: string }` |
| **Called by** | Documents page (`handleDelete`) |
| **State Update** | Optimistic removal from local `documents` array |

#### `getDocumentPreviewUrl(id)`
| Attribute | Value |
|---|---|
| **Endpoint** | `GET /documents/{id}/preview` |
| **Response** | Blob → `URL.createObjectURL()` |
| **Called by** | Documents page (`handlePreview`) |
| **Loading UI** | Spinning border + "Decrypting and loading PDF..." text |

> [!WARNING]
> **Bug Found**: `getDocumentPreviewUrl` and `downloadDocument` reference `ApiClient.baseUrl` which does **not exist** on the `ApiClient` class. The class only exposes `API_BASE_URL` via imports. These methods will throw `TypeError: Cannot read properties of undefined`.

#### `downloadDocument(id, fileName)`
| Attribute | Value |
|---|---|
| **Endpoint** | `GET /documents/{id}/download` |
| **Response** | Blob → programmatic `<a>` click download |
| **Called by** | Documents page (`handleDownload`) |

---

### 8.4 SessionService (`src/services/SessionService.ts`)

#### `getSessions()`
| Attribute | Value |
|---|---|
| **Endpoint** | `GET /sessions` |
| **Response** | `ChatSession[]` |
| **Called by** | Dashboard overview, Sessions page |

#### `getSessionHistory(id)`
| Attribute | Value |
|---|---|
| **Endpoint** | `GET /sessions/{id}` |
| **Response** | `{ session: ChatSession, messages: Message[] }` |
| **Called by** | Chat session page (on mount) |

#### `createSession(title, expiresInDays?)`
| Attribute | Value |
|---|---|
| **Endpoint** | `POST /sessions` |
| **Request** | `{ title: string, expiresInDays: number }` (default: 30) |
| **Response** | `ChatSession` |
| **Called by** | Chat new session page, Sessions page (create modal), Dashboard (demo question click) |

#### `renameSession(id, title)`
| Attribute | Value |
|---|---|
| **Endpoint** | `PUT /sessions/{id}` |
| **Request** | `{ title: string }` |
| **Response** | `ChatSession` |
| **Called by** | Sessions page (rename modal) |

#### `deleteSession(id)`
| Attribute | Value |
|---|---|
| **Endpoint** | `DELETE /sessions/{id}` |
| **Response** | `void` |
| **Called by** | Sessions page (delete modal) |

---

### 8.5 HealthService (`src/services/HealthService.ts`)

#### `checkHealth()`
| Attribute | Value |
|---|---|
| **Endpoint** | `GET /health` |
| **Response** | `HealthResponse` (status, version, timestamp, latencyMs, checks?) |
| **Called by** | Try Demo page, Dashboard overview, Health dashboard, TechStackSection (landing) |
| **Error Handling** | Returns `{ status: 'Offline', version: 'Unknown', latencyMs: ... }` on failure (never throws) |
| **Note** | Measures real latency via `performance.now()` |

---

### 8.6 DemoService (`src/services/DemoService.ts`)

#### `initializeDemo()`
| Attribute | Value |
|---|---|
| **Endpoint** | `POST /demo/initialize` |
| **Request** | Empty body |
| **Response** | `DemoInitResponse` (uploaded, skipped, failed, documents[], suggestedQuestions[]) |
| **Called by** | Dashboard overview (empty state "Try Demo" button) |
| **State Update** | Reloads documents list, shows suggested questions modal |

---

### Complete API Endpoint Summary

| Method | Endpoint | Service | Pages |
|---|---|---|---|
| POST | `/auth/login` | AuthService | Login |
| POST | `/auth/register` | AuthService | Login |
| GET | `/aitest/ask-rag-stream` | ChatService | Chat [id] |
| POST | `/aitest/chat` | ChatService | Chat [id] |
| GET | `/documents` | DocumentService | Dashboard, Documents |
| POST | `/aitest/upload` | DocumentService | Upload |
| GET | `/aitest/ingest-status` | DocumentService | Upload |
| DELETE | `/documents/{id}` | DocumentService | Documents |
| GET | `/documents/{id}/preview` | DocumentService | Documents |
| GET | `/documents/{id}/download` | DocumentService | Documents |
| GET | `/sessions` | SessionService | Dashboard, Sessions |
| GET | `/sessions/{id}` | SessionService | Chat [id] |
| POST | `/sessions` | SessionService | Chat, Sessions, Dashboard |
| PUT | `/sessions/{id}` | SessionService | Sessions |
| DELETE | `/sessions/{id}` | SessionService | Sessions |
| GET | `/health` | HealthService | Try Demo, Dashboard, Health, TechStackSection |
| POST | `/demo/initialize` | DemoService | Dashboard |

---

## 9. Forms

### 9.1 Login / Register Form

| Attribute | Value |
|---|---|
| **Location** | `src/app/login/page.tsx` |
| **Library** | Native `<form onSubmit>` |
| **Fields** | email (type=email, required), password (type=password, required) |
| **Validation** | HTML5 only (`required`, `type="email"`) |
| **Submission** | `AuthService.login()` or `AuthService.register()` |
| **API** | `POST /auth/login` or `POST /auth/register` |
| **Success** | `authStore.login(token)` → `router.push('/')` |
| **Error** | Inline error banner or backend failure screen |

### 9.2 New Chat Session Form

| Attribute | Value |
|---|---|
| **Location** | `src/app/dashboard/chat/page.tsx` |
| **Library** | Native `<form onSubmit>` |
| **Fields** | title (text, required, autoFocus) |
| **Validation** | `required` attribute + `if (!title.trim()) return` guard |
| **Submission** | `SessionService.createSession(title)` |
| **API** | `POST /sessions` |
| **Success** | `router.push('/dashboard/chat/{id}')` |
| **Error** | `console.error` only — no user-visible error |

### 9.3 Chat Message Input

| Attribute | Value |
|---|---|
| **Location** | `src/app/dashboard/chat/[id]/page.tsx` |
| **Library** | Native `<form onSubmit>` |
| **Fields** | input (text, autoFocus, disabled during streaming) |
| **Validation** | `if (!questionText.trim() || isStreaming) return` |
| **Submission** | `ChatService.streamChat()` or `ChatService.sendGeneralChat()` |
| **API** | `GET /aitest/ask-rag-stream` or `POST /aitest/chat` |

### 9.4 Create Session Modal

| Attribute | Value |
|---|---|
| **Location** | `src/app/dashboard/sessions/page.tsx` |
| **Library** | Controlled inputs (no `<form>`) |
| **Fields** | title (text, autoFocus), mode (radio: 'rag' / 'general') |
| **Validation** | `disabled={creating || !newTitle.trim()}` |
| **Submission** | `SessionService.createSession(title)` |
| **API** | `POST /sessions` |
| **Error** | Toast: "A session with this name already exists." (409) |

### 9.5 Rename Session Modal

| Attribute | Value |
|---|---|
| **Location** | `src/app/dashboard/sessions/page.tsx` |
| **Fields** | title (text, autoFocus) |
| **Validation** | `disabled={renaming || !renameTitle.trim() || renameTitle.trim() === renameTarget.title}` |
| **API** | `PUT /sessions/{id}` |

### 9.6 File Upload Dropzone

| Attribute | Value |
|---|---|
| **Location** | `src/app/dashboard/upload/page.tsx` |
| **Library** | `react-dropzone` |
| **Accepted Types** | `.pdf`, `.txt` |
| **Max Files** | 1 |
| **Client Validation** | Size ≤ 5MB, extension must be `.pdf` or `.txt` |
| **API** | `POST /aitest/upload` + polling `GET /aitest/ingest-status` |

> [!NOTE]
> `react-hook-form` (7.83) and `zod` (3.25.76) are installed as dependencies but are **not actively used** in any page. All forms use native controlled inputs with manual validation.

---

## 10. Authentication UI

### Login Flow

1. User navigates to `/login`
2. Enters email and password → submits form
3. `AuthService.login(email, password)` → `POST /auth/login`
4. On success: JWT token stored via `authStore.login(token)` → redirect to `/`
5. On failure: inline error banner displayed

### Registration Flow

1. User clicks "Need an account? Register" toggle
2. Submit calls `AuthService.register(email, password)` → `POST /auth/register`
3. On success: immediately chains into `AuthService.login()` → same flow as above
4. On 409 conflict: "An account with this email already exists."

### Demo Mode Fallback

1. If backend is unreachable (network error), the login page shows a "Connection Refused" screen
2. User can click "Continue in Demo Mode" which:
   - Sets `demoStore.isDemoMode = true`
   - Pre-fills mock credentials (`recruiter@enterprise-saas.com` / `demo123`)
3. Services like `AuthService` check `demoStore.isDemoMode` and return mock responses

### Logout

- Dashboard sidebar "Sign Out" button: `authStore.logout()` → `router.push('/')`
- Clears token from Zustand + localStorage

---

## 11. Authorization UI

### Route Protection

All `/dashboard/*` routes are protected by `src/app/dashboard/layout.tsx`:

```typescript
useEffect(() => {
  if (!isAuthenticated && !isDemoMode) {
    router.push('/login');
  }
}, [isAuthenticated, isDemoMode, router]);

if (!isAuthenticated && !isDemoMode) return null;
```

- No role-based access control (RBAC) exists
- No permission checks beyond authentication
- All authenticated users have identical access to all dashboard features

### Token Management

- JWT token is stored in `localStorage` under key `token`
- Additionally persisted via Zustand persist middleware under key `auth-storage`
- Token is read by `ApiClient` from `localStorage.getItem('token')` and sent as `Authorization: Bearer {token}` header
- Token is decoded client-side in the dashboard layout via a manual `parseJwt()` function to extract the user's email for display

---

## 12. Layout System

### Root Layout (`src/app/layout.tsx`)

- Applies three Google Fonts via CSS variables:
  - `--font-sans`: Geist (body text)
  - `--font-geist-mono`: JetBrains Mono (code/mono text)
  - `--font-heading`: Space Grotesk (headings)
- Sets `className="dark"` on `<html>` (dark mode only)
- Includes `<Toaster>` from `react-hot-toast` at `position="bottom-right"`
- Sets `metadata.title = "LocalRagAPI - Enterprise RAG"`

### Dashboard Layout (`src/app/dashboard/layout.tsx`)

- **Client Component** (`'use client'`)
- **Auth Guard**: Redirects to `/login` if not authenticated and not in demo mode
- **Structure**:
  - Fixed-width sidebar (w-64) with:
    - Brand logo + name
    - Navigation items (5): Overview, Chat, Documents, Upload, Sessions
    - Active state with left border highlight
    - User profile section (avatar initial, email display)
    - Sign Out button
  - Main content area with:
    - Top header bar showing breadcrumb path + optional "DEMO MODE" badge
    - Scrollable content area (`overflow-auto p-8`)

---

## 13. Theme

### Design System

The app uses a **dark-only** design system with a brutalist/industrial aesthetic:

- **Background**: `#000000` (pure black)
- **Foreground**: `#FFFFFF` (pure white)
- **Primary**: `#FF5722` (deep orange)
- **Card**: `#1A1A1A`
- **Muted**: `#1A1A1A`
- **Destructive**: `#93000A`
- **Border**: 20% white opacity
- **Border Radius**: `0rem` (all corners are sharp — strictly brutalist)

### CSS Variables

Defined in `src/app/globals.css` using CSS custom properties. Both `:root` and `.dark` share identical values since the app is dark-only.

### Typography

| Role | Font | CSS Variable |
|---|---|---|
| Body | Geist | `--font-sans` |
| Code / Mono | JetBrains Mono | `--font-geist-mono` |
| Headings | Space Grotesk | `--font-heading` |

### Chart Colors

| Variable | Value | Purpose |
|---|---|---|
| `--chart-1` | `#FF5722` | Primary chart color |
| `--chart-2` | `#E4BEB4` | Secondary |
| `--chart-3` | `#AB8980` | Tertiary |
| `--chart-4` | `#5B4039` | Quaternary |
| `--chart-5` | `#FFB5A0` | Quinary |

### shadcn/ui Configuration (`components.json`)

| Setting | Value |
|---|---|
| Style | `base-nova` |
| RSC | `true` |
| Base Color | `neutral` |
| Icon Library | `lucide` |
| RTL | `false` |

---

## 14. Assets

### Static Assets (`public/`)

| File | Type | Purpose |
|---|---|---|
| `file.svg` | SVG (391 bytes) | Default Next.js icon |
| `globe.svg` | SVG (1,035 bytes) | Default Next.js icon |
| `next.svg` | SVG (1,375 bytes) | Next.js logo |
| `vercel.svg` | SVG (128 bytes) | Vercel logo |
| `window.svg` | SVG (385 bytes) | Default Next.js icon |

> [!NOTE]
> None of these static assets are actively referenced in the application code. They are leftover from the Next.js project scaffold.

### Dynamic Assets

- **Brand Logo**: Rendered as a `<div className="w-6 h-6 bg-primary" />` (solid orange square) — not an image file
- **User Avatar**: Rendered as a `<div>` with the first character of the user's email — not an image

---

## 15. Performance

### Implemented Optimizations

| Technique | Location | Detail |
|---|---|---|
| Font optimization | `src/app/layout.tsx` | Google Fonts loaded via `next/font/google` (self-hosted, zero CLS) |
| Cache prevention | `src/services/api.ts` | `cache: 'no-store'` on all GET requests to prevent stale API data |
| Visibility-aware polling | Health page | Pauses 30s auto-refresh when tab is hidden, resumes on focus |
| Smart auto-scroll | Chat page | Only scrolls to bottom if user hasn't scrolled up (prevents scroll-jacking) |
| Stream abort | Chat page | `AbortController` allows users to cancel in-flight SSE streams |
| Optimistic UI | Sessions page | Sessions are immediately removed from UI on delete, without waiting for API |
| `useMemo` | Documents, Sessions pages | Filtered/sorted lists are memoized to prevent re-computation on unrelated renders |
| Object URL cleanup | Documents page | `URL.revokeObjectURL()` called when preview modal closes to prevent memory leaks |

### Performance Concerns

| Issue | Location | Impact |
|---|---|---|
| No code splitting | All pages | Every page's code is a single file — no dynamic imports or `React.lazy` |
| No image optimization | Global | No `next/image` usage; brand logo is a pure div |
| Large page files | Chat [id] (365 lines), Sessions (368 lines), Documents (327 lines), Health (276 lines) | Could benefit from component extraction |
| Polling interval | Upload page | `setInterval(1000)` for ingestion status is aggressive — could use exponential backoff |
| Framer Motion bundle | Landing components | `framer-motion` is imported in all 5 landing components; adds ~40KB+ to the bundle |
| `highlight.js` CSS | Chat page | Full `github-dark.css` theme imported for code blocks |

---

## 16. Accessibility

### Implemented

| Feature | Location |
|---|---|
| `aria-label="Upload document area"` | Upload dropzone |
| `aria-label="File input"` | Upload file input |
| `aria-label="Search documents"` | Documents search |
| `aria-label="Sort documents"` | Documents sort select |
| `aria-label="Rename session"` | Sessions rename button |
| `aria-label="Delete session"` | Sessions delete button |
| `aria-live="polite"` | Upload progress area |
| `role="progressbar"` with `aria-valuenow/min/max` | Upload progress bar |
| `focus-visible:ring` | Documents search/sort, buttons via shadcn |
| `lang="en"` | Root `<html>` element |
| `title` attributes | Document file names, preview buttons, download buttons |

### Missing / Concerns

| Issue | Impact |
|---|---|
| No skip-to-content link | Screen reader users must tab through sidebar on every page |
| Modals lack focus trap | Tab order can escape modal dialogs (Delete, Preview, Create, Rename) |
| Modals don't use `role="dialog"` or `aria-modal="true"` | Not announced as dialogs by screen readers |
| No ESC-to-close on modals | Keyboard users cannot dismiss modals without clicking Cancel |
| Sidebar nav lacks `<nav aria-label>` | Not semantically identified as navigation |
| Chat messages lack `role="log"` or `aria-live="polite"` | New messages not announced to screen readers |
| Color-only status indicators | Health status relies solely on color (green/red/yellow) — no text alternatives visible by default |
| No reduced-motion support | Framer Motion animations play regardless of `prefers-reduced-motion` |

---

## 17. SEO

### Implemented

| Feature | Value |
|---|---|
| `<title>` | "LocalRagAPI - Enterprise RAG" (via `metadata` export in root layout) |
| `<meta name="description">` | "Enterprise Retrieval-Augmented Generation platform" |
| `lang="en"` | Set on `<html>` |
| Semantic HTML | `<header>`, `<main>`, `<footer>`, `<nav>`, `<section>` used in landing page |

### Missing / Concerns

| Issue | Impact |
|---|---|
| Single `<title>` for all pages | All pages show "LocalRagAPI - Enterprise RAG" — no per-page titles |
| No per-page `metadata` exports | Dashboard pages, login, etc. don't export `metadata` |
| No Open Graph / Twitter cards | No social sharing metadata |
| No canonical URLs | Risk of duplicate content issues |
| No sitemap | No `sitemap.xml` or `robots.txt` |
| No structured data / JSON-LD | No schema markup |
| Dashboard pages are auth-gated | Search engines cannot crawl dashboard content (by design, acceptable) |

---

## 18. Error Boundaries

### Current State

**No React Error Boundaries are implemented.** There is no `error.tsx` file in any route segment, no `global-error.tsx`, and no custom `ErrorBoundary` component.

### Error Handling Strategy

Instead of Error Boundaries, the app uses:

1. **`ErrorHandler` utility** (`src/utils/ErrorHandler.ts`):
   - `AppError` class with `friendlyMessage` and HTTP `status`
   - `ErrorHandler.handle(error)` — extracts user-friendly string from any error
   - `ErrorHandler.getFriendlyMessage(status)` — maps HTTP status codes to plain language messages

2. **Per-page error states**: Each data-fetching page manages its own error state via `useState<string | null>` and renders inline error UI (destructive banners, retry buttons)

3. **Toast notifications**: `react-hot-toast` used for transient error/success messages

### Error Handling Coverage

| Page | Error Display |
|---|---|
| Login | Inline banner + backend failure full-screen |
| Try Demo | Backend unavailable card |
| Dashboard | AlertCircle + error message |
| Chat [id] | "Session Unavailable" centered error + Retry; errors also appended as assistant messages |
| Documents | Destructive banner + Retry button |
| Health | AlertTriangle + Retry button |
| Sessions | Destructive banner + Retry button |
| Upload | Multiple typed error screens (duplicate, validation, backend, network) |

---

## 19. Code Quality

### Unused Components / Code

| Item | File | Status |
|---|---|---|
| `useChatStore` | `src/stores/chatStore.ts` | **Unused** — defined but no component imports it |
| `useUploadStore` | `src/stores/uploadStore.ts` | **Unused** — defined but no component imports it |
| `mocks.ts` | `src/services/mocks.ts` | **Unused** — mock data defined but not imported by any service or component |
| `react-hook-form` | `package.json` | **Installed but unused** — no component uses `useForm` |
| `zod` | `package.json` | **Installed but unused** — no schema validation exists |
| `@hookform/resolvers` | `package.json` | **Installed but unused** |
| `react-pdf` | `package.json` | **Installed but unused** — preview uses `<iframe>` instead |
| `next-themes` | `package.json` | **Installed but unused** — app is dark-mode only via CSS class |
| `Settings` import | `src/app/dashboard/layout.tsx` | **Imported but unused** — `Settings` icon imported from lucide-react but not used |
| `features/` directory | `src/features/` | **Empty** |
| `hooks/` directory | `src/hooks/` | **Empty** |
| `providers/` directory | `src/providers/` | **Empty** |
| Public SVG assets | `public/*.svg` | **Unused** — none referenced in code |

### Duplicate Components / Code

| Issue | Location |
|---|---|
| Duplicate `FAQAndFooter` import | `src/app/page.tsx` lines 7–8 |
| `getRelativeTime` helper | `src/app/dashboard/documents/page.tsx` — could be extracted to `utils/` |
| `parseJwt` helper | `src/app/dashboard/layout.tsx` — could be extracted to `utils/` |
| Search + sort pattern | Duplicated in Documents and Sessions pages (similar state, similar `useMemo`) |
| Modal pattern | Delete confirmation modals duplicated in Documents and Sessions with similar structure |

### Dead Routes

| Route | Reason |
|---|---|
| `/architecture` | Stub — "Coming Soon" — not linked from any page |
| `/features` | Stub — "Coming Soon" — not linked from any page |
| `/dashboard/analytics` | Stub — "Analytics integration pending" — not in sidebar `navItems` |

### Bugs Found

| Bug | Location | Severity |
|---|---|---|
| Duplicate import `FAQAndFooter` | `src/app/page.tsx` line 7–8 | Warning/Build error |
| Missing `'use client'` directive | `src/app/page.tsx` — uses Zustand hooks but is a Server Component | **Critical** — runtime error |
| `ApiClient.baseUrl` does not exist | `src/services/DocumentService.ts` lines 23, 33 | **Critical** — preview/download broken |
| `ChatSession` type missing `userId` | `src/types/backend.ts` — `ChatSession` has no `userId` but `mocks.ts` includes it | Minor (type inconsistency with mocks) |
| `Document` type missing `userId`, `filePath` | `src/types/backend.ts` — `Document` missing fields present in `mocks.ts` | Minor (type inconsistency with mocks) |

### Large Files

| File | Lines | Size |
|---|---|---|
| `src/app/dashboard/chat/[id]/page.tsx` | 365 | 16,973 bytes |
| `src/app/dashboard/sessions/page.tsx` | 368 | 16,626 bytes |
| `src/app/dashboard/documents/page.tsx` | 327 | 14,687 bytes |
| `src/app/dashboard/health/page.tsx` | 276 | 13,983 bytes |
| `src/app/dashboard/page.tsx` | 246 | 11,738 bytes |
| `src/app/dashboard/upload/page.tsx` | 229 | 10,082 bytes |

> [!TIP]
> The top 4 files would benefit from extracting sub-components (message bubble, markdown renderer, modal, skeleton loaders, metric cards, service status cards) into `src/components/dashboard/`.

---

## 20. Architecture Diagram

### High-Level Architecture

```mermaid
graph TB
    subgraph Frontend["Next.js 16 Frontend"]
        RootLayout["Root Layout<br/>(Fonts, Toaster)"]
        LandingPage["Landing Page<br/>(/)" ]
        LoginPage["Login Page<br/>(/login)"]
        TryDemo["Try Demo<br/>(/try-demo)"]
        DashLayout["Dashboard Layout<br/>(Sidebar, Auth Guard)"]
        
        subgraph Dashboard["Dashboard Pages"]
            Overview["Overview"]
            ChatNew["Chat - New"]
            ChatSession["Chat - Session [id]"]
            Documents["Documents"]
            Upload["Upload"]
            Sessions["Sessions"]
            Health["Health"]
            Analytics["Analytics (Stub)"]
        end
    end

    subgraph Services["Service Layer"]
        ApiClient["ApiClient<br/>(fetch wrapper)"]
        AuthSvc["AuthService"]
        ChatSvc["ChatService"]
        DocSvc["DocumentService"]
        SessSvc["SessionService"]
        HealthSvc["HealthService"]
        DemoSvc["DemoService"]
    end

    subgraph Stores["Zustand Stores"]
        AuthStore["authStore<br/>(persisted)"]
        DemoStore["demoStore"]
        ChatStore["chatStore<br/>(unused)"]
        UploadStore["uploadStore<br/>(unused)"]
    end

    subgraph External["External Dependencies"]
        BackendAPI[".NET 8 Backend API"]
    end

    RootLayout --> LandingPage
    RootLayout --> LoginPage
    RootLayout --> TryDemo
    RootLayout --> DashLayout
    DashLayout --> Dashboard

    LoginPage --> AuthSvc
    LoginPage --> AuthStore
    LoginPage --> DemoStore
    TryDemo --> HealthSvc
    TryDemo --> DemoStore
    Overview --> DocSvc
    Overview --> SessSvc
    Overview --> HealthSvc
    Overview --> DemoSvc
    ChatNew --> SessSvc
    ChatSession --> ChatSvc
    ChatSession --> SessSvc
    Documents --> DocSvc
    Upload --> DocSvc
    Sessions --> SessSvc
    Health --> HealthSvc
    DashLayout --> AuthStore
    DashLayout --> DemoStore

    AuthSvc --> ApiClient
    ChatSvc --> ApiClient
    DocSvc --> ApiClient
    SessSvc --> ApiClient
    HealthSvc --> ApiClient
    DemoSvc --> ApiClient
    
    ApiClient -->|HTTP/SSE| BackendAPI

    style Frontend fill:#1A1A1A,stroke:#FF5722,color:#FFF
    style Services fill:#1A1A1A,stroke:#FF5722,color:#FFF
    style Stores fill:#1A1A1A,stroke:#FF5722,color:#FFF
    style External fill:#000,stroke:#FF5722,color:#FFF
```

### Data Flow: RAG Chat Query

```mermaid
sequenceDiagram
    participant User
    participant ChatPage as Chat [id] Page
    participant ChatService
    participant Backend as .NET 8 API
    participant Groq as Groq LPU

    User->>ChatPage: Types question + submits
    ChatPage->>ChatPage: Adds user message (optimistic)
    ChatPage->>ChatPage: Sets isStreaming=true
    ChatPage->>ChatService: streamChat(question, sessionId)
    ChatService->>Backend: GET /aitest/ask-rag-stream?question=...&sessionId=...
    Backend->>Groq: Forward to LLM with retrieved context
    
    loop SSE Streaming
        Backend-->>ChatService: data: {token}
        ChatService-->>ChatPage: onToken(token)
        ChatPage-->>ChatPage: Append to streamingContent
        ChatPage-->>User: Render streaming markdown + cursor ▍
    end

    Backend-->>ChatService: data: [FINAL]
    Backend-->>ChatService: data: {final_markdown_lines}
    Backend-->>ChatService: data: [DONE]
    ChatService-->>ChatPage: onComplete(finalOutput)
    ChatPage->>ChatPage: Sets isStreaming=false
    ChatPage->>ChatPage: Adds assistant message
    ChatPage-->>User: Render final response
```

### Data Flow: Document Upload

```mermaid
sequenceDiagram
    participant User
    participant UploadPage as Upload Page
    participant DocService as DocumentService
    participant Backend as .NET 8 API

    User->>UploadPage: Drops file into dropzone
    UploadPage->>UploadPage: Client validation (size, type)
    UploadPage->>DocService: uploadDocument(FormData)
    DocService->>Backend: POST /aitest/upload
    Backend-->>DocService: { jobId, documentId }
    DocService-->>UploadPage: Returns jobId

    loop Every 1 second
        UploadPage->>DocService: getIngestStatus(jobId)
        DocService->>Backend: GET /aitest/ingest-status?jobId=...
        Backend-->>DocService: { state, completedBatches, totalBatches }
        DocService-->>UploadPage: Update progress UI
    end

    alt state === 2 (Completed)
        UploadPage-->>User: Success screen with navigation options
    else state === 3 (Failed)
        UploadPage-->>User: Error screen with retry
    end
```

### Authentication Flow

```mermaid
stateDiagram-v2
    [*] --> Unauthenticated
    
    Unauthenticated --> LoginPage: Navigate to /login
    Unauthenticated --> TryDemo: Navigate to /try-demo
    
    LoginPage --> Authenticated: Login success (token stored)
    LoginPage --> DemoMode: Backend offline → Accept Demo Mode
    
    TryDemo --> LoginPage: Backend online (redirect)
    TryDemo --> DemoMode: Backend offline → Accept Demo Mode
    
    DemoMode --> Dashboard: Auto-redirect
    Authenticated --> Dashboard: Navigate to /dashboard
    
    Dashboard --> Unauthenticated: Sign Out (clear token)
    
    state Dashboard {
        [*] --> Overview
        Overview --> Chat
        Overview --> Documents
        Overview --> Upload
        Overview --> Health
        Chat --> ChatSession
        Documents --> Upload
    }
```
