# AXELITH INSIGHTS — Full-Stack Technology Publishing Platform

> **Tagline:** Ideas. Engineering. Intelligence.

AXELITH INSIGHTS is a portfolio-grade, production-ready full-stack editorial platform built for software engineering publications, tech blogs, and technical thought leadership.

---

## 🌟 Key Features

### 📰 Editorial Reading UX
- **Typography-Focused Design:** White/light reading surface, custom dark mode, readable line heights, and crisp typography.
- **Hero Showcase & Category Topics:** Featured cover story grid, latest articles stream, and trending stories sidebar.
- **Reading Telemetry:** Scroll-based Reading Progress Bar, auto-generated Table of Contents from headings, and estimated reading time.
- **Share & Engagement:** Share options (Copy Link, X, LinkedIn, WhatsApp), optimistic Likes & Bookmarks, and view count tracking.

### ✍️ Authoring & Editor Workflow
- **Interactive Markdown Editor:** Live edit & preview tab switching, formatting toolbar (headings, bold, italic, code blocks, quotes, lists, links, images).
- **Draft & Publish Engine:** Save drafts, schedule/publish articles, tag management, and custom URL slug generation.
- **Author Dashboard:** Real-time metrics (Total Articles, Published, Drafts, Views, Likes, Comments) and article management table.

### 💬 Threaded Discussion & Moderation
- **1-Level Nested Comments:** Rich discussion threads with reply nesting.
- **XSS Protection:** Content sanitization via `DOMPurify` (frontend) and `sanitize-html` (backend).
- **Admin Moderation Queue:** Review, approve, reject, flag as spam, or delete comments.

### 🛡️ Auth, Security & RBAC
- **JWT Authentication:** Secure token storage with authorization headers and bcrypt password hashing.
- **Role-Based Access Control:** `USER`, `AUTHOR`, `ADMIN`.
- **Admin Control Panel:** Manage users, assign roles, suspend/activate accounts with self-demotion protection, manage categories, and review platform telemetry.

---

## 🏗️ System Architecture

```mermaid
graph TD
    Client[React 18 + Vite + TypeScript + Tailwind CSS] -->|TanStack Query + Axios| API[Express REST API - Node.js + TS]
    API --> Auth[JWT Auth & Role Authorization Middleware]
    API --> Security[Sanitize-HTML & Helmet Security]
    API --> Services[Business Services]
    Services --> Prisma[Prisma ORM]
    Prisma --> DB[(PostgreSQL / SQLite Database)]
```

---

## 🔑 Pre-Configured Seed Credentials

Default password for all seed accounts: `Password123!`

| Role | Name | Username / Email | Access Level |
| :--- | :--- | :--- | :--- |
| **ADMIN** | Axelith Administrator | `admin` / `admin@axelith.io` | Full Administrative & Moderation Access |
| **AUTHOR** | Alex Chen | `alexchen` / `alex.chen@axelith.io` | Article Creation, Editing, Dashboard |
| **AUTHOR** | Sarah Jenkins | `sarahdev` / `sarah.dev@axelith.io` | Article Creation, Editing, Dashboard |
| **USER** | John Doe | `johndoe` / `user@axelith.io` | Reading, Liking, Bookmarking, Commenting |

---

## 📂 Repository Topology

```text
axelith-insights/
├── server/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema (User, Post, Category, Tag, Comment, Like, Bookmark)
│   │   └── seed.ts             # Rich seed dataset generator
│   ├── src/
│   │   ├── config/             # Prisma client singleton
│   │   ├── controllers/        # Auth, Post, Category, Comment, User, Analytics, Newsletter
│   │   ├── middleware/         # Auth, Role RBAC, Error, Sanitization
│   │   ├── routes/             # REST route declarations
│   │   ├── services/           # Service-layer business logic
│   │   ├── utils/              # JWT, AppError, custom error handlers
│   │   └── server.ts           # Express application entry point
│   ├── package.json
│   └── tsconfig.json
├── client/
│   ├── src/
│   │   ├── components/         # Header, Footer, ThemeToggle, ArticleCard, Comments, Editor, TOC
│   │   ├── context/            # AuthContext, ThemeContext
│   │   ├── pages/              # Home, Articles, ArticleDetail, Category, Search, Profile, Write, Edit, Dashboard, Admin
│   │   ├── services/           # Axios instance with JWT interceptors
│   │   ├── types/              # TypeScript interfaces
│   │   ├── App.tsx             # Route configuration & guards
│   │   └── index.css           # Tailwind & typography styling
│   ├── package.json
│   └── vite.config.ts
├── .env.example
├── .gitignore
└── README.md
```

---

## 🚀 Local Installation & Setup Guide

### 1. Prerequisites
- Node.js >= 18.x
- npm >= 9.x

### 2. Backend Setup
```bash
cd server
npm install
npx prisma db push
npm run prisma:seed
npm run dev
```
*Backend API will run at http://localhost:5000*

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```
*Frontend application will run at http://localhost:5173*

---

## ⚡ REST API Endpoints Overview

### Authentication
- `POST /api/auth/register` — Register a new account
- `POST /api/auth/login` — Authenticate and receive JWT token
- `GET /api/auth/me` — Retrieve current authenticated user session

### Articles & Publishing
- `GET /api/posts` — Query published articles (supports pagination, search, category, author, sort)
- `GET /api/posts/slug/:slug` — Get article details by slug (increments view count)
- `POST /api/posts` — Create new article draft or published post (*Author/Admin*)
- `PUT /api/posts/:id` — Edit owned article (*Author/Admin*)
- `DELETE /api/posts/:id` — Delete owned article (*Author/Admin*)
- `POST /api/posts/:postId/like` — Toggle article like status
- `POST /api/posts/:postId/bookmark` — Toggle article bookmark status

### Comments & Moderation
- `GET /api/comments/post/:postId` — Fetch discussion thread for article
- `POST /api/comments/post/:postId` — Post comment or nested reply
- `GET /api/comments/admin` — Fetch moderation queue (*Admin*)
- `PATCH /api/comments/:id/moderate` — Update moderation status (*Admin*)

---

## 📄 License
MIT License. Created for Axelith Insights portfolio application.
