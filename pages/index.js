import { useState, useRef, useEffect } from 'react';
import Head from 'next/head';
import styles from '../styles/Home.module.css';

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDocumentLoaded, setIsDocumentLoaded] = useState(false);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef(null);
  const questionInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setFileName(file.name);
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
          setMessages(prev => [...prev, {
            type: 'system',
            content: `"${file.name}" processed successfully. You can now ask questions.`
          }]);
        } else {
          throw new Error('Failed to process document');
        }
      } catch (error) {
        setMessages(prev => [...prev, {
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
    if (!question || isProcessing) return;

    setMessages(prev => [...prev, { type: 'user', content: question }]);
    questionInputRef.current.value = '';
    setIsProcessing(true);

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
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className={styles.layout}>
      <Head>
        <title>RAG AI | Intelligent Document Chat</title>
        <meta name="description" content="Chat with your documents using advanced RAG technology" />
      </Head>

      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <span>⚡</span> RAG AI
        </div>

        <div 
          className={styles.uploadCard} 
          onClick={() => !isProcessing && fileInputRef.current.click()}
        >
          <span className={styles.uploadIcon}>📁</span>
          <p className={styles.uploadText}>
            {isProcessing ? 'Processing...' : 'Upload PDF or TXT'}
          </p>
          <input
            type="file"
            accept=".pdf,.txt"
            onChange={handleFileUpload}
            ref={fileInputRef}
            className={styles.fileInput}
            disabled={isProcessing}
          />
        </div>

        {isDocumentLoaded && (
          <div className={styles.docStatus}>
            <p style={{ marginBottom: '0.5rem', fontWeight: 600 }}>Active Document</p>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', wordBreak: 'break-all' }}>
              <span className={`${styles.statusIndicator} ${styles.statusReady}`}></span>
              {fileName}
            </p>
          </div>
        )}

        {!isDocumentLoaded && (
          <div className={styles.docStatus}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
              <span className={`${styles.statusIndicator} ${styles.statusEmpty}`}></span>
              No document loaded
            </p>
          </div>
        )}
      </aside>

      <main className={styles.mainChat}>
        {messages.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>🤖</span>
            <h2>Welcome to RAG AI</h2>
            <p>Upload a document to start chatting with its content.</p>
          </div>
        ) : (
          <div className={styles.messages}>
            {messages.map((message, index) => (
              <div
                key={index}
                className={`${styles.message} ${styles[message.type]}`}
              >
                {message.content}
              </div>
            ))}
            {isProcessing && (
              <div className={styles.processing}>
                <div className={styles.dot}></div>
                <div className={styles.dot} style={{ animationDelay: '0.2s' }}></div>
                <div className={styles.dot} style={{ animationDelay: '0.4s' }}></div>
                <span>AI is thinking</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        <div className={styles.inputArea}>
          <form onSubmit={handleQuestionSubmit} className={styles.inputForm}>
            <input
              type="text"
              ref={questionInputRef}
              placeholder={isDocumentLoaded ? "Ask a question about your document..." : "Upload a document first"}
              disabled={!isDocumentLoaded}
              className={styles.messageInput}
            />
            <button
              type="submit"
              disabled={!isDocumentLoaded || isProcessing}
              className={styles.sendButton}
            >
              Send
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
