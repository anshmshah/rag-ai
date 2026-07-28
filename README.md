# KineticLogic Enterprise RAG Platform

> Contextual AI. Engineered for Velocity.

This is the frontend implementation for a world-class Enterprise Retrieval-Augmented Generation (RAG) platform. 
Designed with the "Kinetic Logic" aesthetic (sharp corners, deep blacks, pure #FF5722 orange), this application connects securely to a robust .NET 8 + Qdrant + Groq + Jina backend.

## 🚀 Key Features

- **Decoupled Architecture**: Fully headless frontend mapping directly to isolated backend services.
- **SSE Streaming Chat**: Real-time markdown streaming via `Server-Sent Events`, eliminating polling and ensuring perceived latency is minimal.
- **Zero-Friction Onboarding**: Interactive Demo Mode that mocks the API layer for prospective clients (Recruiters, Investors) to experience the app without backend deployment.
- **Enterprise UX**: 
  - Pure Black Background (`#000000`)
  - Primary Ignition Orange (`#FF5722`)
  - Absolute sharpness (`radius: 0`)
  - Typography: Space Grotesk (Headings), Geist (Body), JetBrains Mono (Data/Labels)

## 🛠 Tech Stack

- **Next.js 15 (App Router)**
- **Tailwind CSS v4**
- **Zustand** (Global State & LocalStorage Persistence)
- **Shadcn/ui** (Minimalist Component Layer)
- **Lucide Icons**
- **React Dropzone** (Document Ingestion)
- **React Markdown** (Markdown Parsing & Syntax Highlighting)

## 🏃‍♂️ Running Locally

1. `npm install`
2. `npm run dev`
3. Navigate to `http://localhost:3000`
4. Click **Try Demo** to experience the app using mocked in-memory data, or connect to the .NET 8 backend by updating `NEXT_PUBLIC_API_URL` in `.env.local`.

## 🎨 Design System

Defined precisely in `docs/Design.md`. Overridden in `src/app/globals.css` ensuring strict compliance with brand guidelines.
