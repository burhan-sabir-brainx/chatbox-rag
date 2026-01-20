import { useState, useRef } from 'react';
import styles from '../styles/Home.module.css';

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDocumentLoaded, setIsDocumentLoaded] = useState(false);
  const fileInputRef = useRef(null);
  const questionInputRef = useRef(null);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsProcessing(true);
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const content = {
          type: file.type === 'application/pdf' ? 'pdf' : 'text',
          data: e.target.result
        };

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'process_document',
            content,
          }),
        });

        if (response.ok) {
          setIsDocumentLoaded(true);
          setMessages([{
            type: 'system',
            content: 'Document processed successfully. You can now ask questions about it.'
          }]);
        } else {
          throw new Error('Failed to process document');
        }
      } catch (error) {
        setMessages([{
          type: 'error',
          content: 'Error processing document: ' + error.message
        }]);
      } finally {
        setIsProcessing(false);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleQuestionSubmit = async (event) => {
    event.preventDefault();
    const question = questionInputRef.current.value.trim();
    if (!question) return;

    setMessages(prev => [...prev, { type: 'user', content: question }]);
    questionInputRef.current.value = '';

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'ask_question',
          question,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [...prev, { type: 'assistant', content: data.answer }]);
      } else {
        throw new Error('Failed to get answer');
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'error',
        content: 'Error getting answer: ' + error.message
      }]);
    }
  };

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <h1 className={styles.title}>RAG Q&A Chatbot</h1>

        <div className={styles.uploadSection}>
          <input
            type="file"
            accept=".pdf,.txt"
            onChange={handleFileUpload}
            ref={fileInputRef}
            disabled={isProcessing}
          />
          {isProcessing && <p>Processing document...</p>}
        </div>

        <div className={styles.chatContainer}>
          <div className={styles.messages}>
            {messages.map((message, index) => (
              <div
                key={index}
                className={`${styles.message} ${styles[message.type]}`}
              >
                {message.content}
              </div>
            ))}
          </div>

          <form onSubmit={handleQuestionSubmit} className={styles.inputForm}>
            <input
              type="text"
              ref={questionInputRef}
              placeholder="Ask a question..."
              disabled={!isDocumentLoaded || isProcessing}
              className={styles.input}
            />
            <button
              type="submit"
              disabled={!isDocumentLoaded || isProcessing}
              className={styles.button}
            >
              Send
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
