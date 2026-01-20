const { OpenAI } = require('openai');
const pdfParse = require('pdf-parse');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// In-memory vector store
const vectorStore = [];

// Function to chunk text into smaller pieces
const chunkText = (text, chunkSize = 1000, overlap = 200) => {
  const chunks = [];
  let startIndex = 0;

  while (startIndex < text.length) {
    const endIndex = Math.min(startIndex + chunkSize, text.length);
    const chunk = text.slice(startIndex, endIndex);
    chunks.push(chunk);
    if (endIndex === text.length) break;
    startIndex = Math.max(endIndex - overlap, startIndex + 1);
  }

  return chunks;
};

// Function to generate embeddings using OpenAI
const generateEmbeddings = async (text) => {
  try {
    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    });
    return response.data[0].embedding;
  } catch (error) {
    console.error('Error generating embeddings:', error);
    throw error;
  }
};

// Function to process PDF content
const processPDF = async (pdfBuffer) => {
  try {
    const data = await pdfParse(pdfBuffer);
    return data.text;
  } catch (error) {
    console.error('Error processing PDF:', error);
    throw error;
  }
};

// Store vectors in memory
const storeVectors = async (chunks, embeddings, metadata = {}) => {
  for (let i = 0; i < chunks.length; i++) {
    vectorStore.push({
      chunk: chunks[i],
      embedding: embeddings[i],
      metadata,
    });
  }
  console.log('Chunks and embeddings stored in memory.');
};

// Cosine similarity function
function cosineSimilarity(a, b) {
  let dot = 0.0;
  let normA = 0.0;
  let normB = 0.0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Retrieve similar chunks from memory
const retrieveSimilarChunks = async (query, n = 3) => {
  const queryEmbedding = await generateEmbeddings(query);
  const similarities = vectorStore.map(item => ({
    chunk: item.chunk,
    score: cosineSimilarity(queryEmbedding, item.embedding),
  }));
  similarities.sort((a, b) => b.score - a.score);
  return similarities.slice(0, n).map(item => item.chunk);
};

module.exports = {
  chunkText,
  generateEmbeddings,
  processPDF,
  storeVectors,
  retrieveSimilarChunks,
};
