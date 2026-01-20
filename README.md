# RAG Q&A Chatbot

A modern, highly responsive Retrieval-Augmented Generation (RAG) chatbot built with **Next.js**, **OpenAI**, and **ChromaDB**. This application allows users to upload documents (PDF/Text) and ask questions based on the content of those documents.

## 🚀 Features

- **Document Processing**: Upload PDF or text files. The app automatically extracts, chunks, and processes the content.
- **RAG Architecture**: Uses OpenAI embeddings to perform semantic search and retrieve relevant context for accurate answers.
- **Real-time Interaction**: Clean, premium UI for chatting with your documents.
- **Secure Configuration**: Environment-based configuration for API keys.

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/)
- **AI/LLM**: [OpenAI GPT-4](https://openai.com/)
- **Vector Search**: OpenAI Embeddings (`text-embedding-3-small`)
- **Document Parsing**: `pdf-parse`
- **Styling**: Vanilla CSS (Premium & Responsive)

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or later)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- An **OpenAI API Key**

## ⚙️ Getting Started

### 1. Clone or Download the Project

```bash
cd rag-qa-chatbot
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env.local` file in the root directory and add your OpenAI API key:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

### 4. Run the Development Server

```bash
npm run dev
```

Navigate to [http://localhost:3000](http://localhost:3000) to view the application.

## 📁 Project Structure

```text
├── components/       # React components
├── pages/
│   ├── api/          # API routes (Chat & RAG logic)
│   └── index.js      # Main dashboard page
├── public/           # Static assets
├── styles/           # CSS modules and globals
├── utils/            # Text processing and embedding utilities
└── .env.local        # Environment variables (ignored by git)
```

## 🧠 How it Works

1. **Upload**: User uploads a `.pdf` or `.txt` file.
2. **Chunking**: The text is split into smaller, manageable chunks with overlap to preserve context.
3. **Embedding**: Each chunk is converted into a numerical vector using OpenAI's embedding model.
4. **Storage**: Currently, vectors are stored in-memory for fast retrieval.
5. **Retrieval**: When a question is asked, the system finds the most relevant chunks using cosine similarity.
6. **Generation**: The relevant context + user question are sent to GPT-4 to generate a precise answer.

## 🔒 Security

This project uses a `.gitignore` to ensure that sensitive files like `node_modules`, `.next`, and `.env` files are never tracked or pushed to version control.

## 📄 License

This project is licensed under the ISC License.
