import { OpenAI } from 'openai';
import { chunkText, generateEmbeddings, processPDF, storeVectors, retrieveSimilarChunks } from '../../utils/textProcessor';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export default async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      const { action, content, question } = req.body;

      if (action === 'process_document') {
        // Process uploaded content
        let text;
        if (content.type === 'pdf') {
          // content.data is a data URL, extract base64 part
          const base64 = content.data.split(',')[1];
          const buffer = Buffer.from(base64, 'base64');
          text = await processPDF(buffer);
        } else {
          text = content.data;
        }

        // Chunk the text
        const chunks = chunkText(text);
        
        // Generate embeddings for each chunk
        const embeddings = await Promise.all(
          chunks.map(chunk => generateEmbeddings(chunk))
        );

        // Store vectors in Chroma
        await storeVectors(chunks, embeddings);

        return res.status(200).json({ message: 'Document processed successfully' });
      }

      if (action === 'ask_question') {
        // Retrieve relevant chunks
        const relevantChunks = await retrieveSimilarChunks(question);

        // Create context from relevant chunks
        const context = relevantChunks.join('\n\n');

        // Generate answer using OpenAI
        const completion = await openai.chat.completions.create({
          model: "gpt-4.1-nano",
          messages: [
            {
              role: "system",
              content: "You are a helpful assistant that answers questions based on the provided context. If the answer cannot be found in the context, say so."
            },
            {
              role: "user",
              content: `Context: ${context}\n\nQuestion: ${question}`
            }
          ],
        });

        return res.status(200).json({
          answer: completion.choices[0].message.content,
          context: relevantChunks
        });
      }

      return res.status(400).json({ error: 'Invalid action' });
    } catch (error) {
      console.error('Error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
} 