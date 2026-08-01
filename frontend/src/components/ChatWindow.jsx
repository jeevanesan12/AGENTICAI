import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Bot, User, Sparkles, FileText, Layout, ExternalLink, RefreshCw } from 'lucide-react';

export default function ChatWindow({
  messages,
  onSendMessage,
  isLoading,
  activeModel,
  onOpenArtifact,
  hasActiveArtifact,
  isArtifactViewerOpen,
  onToggleArtifactViewer
}) {
  const [prompt, setPrompt] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;
    onSendMessage(prompt);
    setPrompt('');
  };

  const handlePresetClick = (presetText) => {
    if (isLoading) return;
    onSendMessage(presetText);
  };

  return (
    <div style={{
      flex: 1,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: 'var(--bg-main)',
      position: 'relative'
    }}>
      {/* Top Header */}
      <header style={{
        padding: '0.9rem 1.5rem',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(17, 24, 39, 0.8)',
        backdropFilter: 'blur(12px)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '28px',
            height: '28px',
            borderRadius: '6px',
            background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff'
          }}>
            <Bot size={16} />
          </div>
          <div>
            <h2 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#f9fafb' }}>Lenny Growth Assistant Chat</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.72rem', color: '#9ca3af' }}>
              <span>Provider: <strong style={{ color: '#818cf8', textTransform: 'uppercase' }}>{activeModel}</strong></span>
              <span>•</span>
              <span style={{ color: '#34d399' }}>RAG Active (Lenny Podcast)</span>
            </div>
          </div>
        </div>

        {hasActiveArtifact && (
          <button
            onClick={onToggleArtifactViewer}
            style={{
              padding: '0.45rem 0.85rem',
              borderRadius: '6px',
              backgroundColor: isArtifactViewerOpen ? 'rgba(99, 102, 241, 0.2)' : '#1f2937',
              border: '1px solid ' + (isArtifactViewerOpen ? '#6366f1' : 'var(--border-color)'),
              color: isArtifactViewerOpen ? '#818cf8' : '#e5e7eb',
              fontSize: '0.8rem',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              cursor: 'pointer'
            }}
          >
            <Layout size={15} />
            {isArtifactViewerOpen ? 'Hide Artifact Panel' : 'Show Artifact Panel'}
          </button>
        )}
      </header>

      {/* Preset Test Prompts Chips */}
      <div style={{
        padding: '0.6rem 1.5rem',
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.6rem',
        overflowX: 'auto'
      }}>
        <span style={{ fontSize: '0.75rem', color: '#6b7280', whiteSpace: 'nowrap', fontWeight: 600 }}>Quick Prompts:</span>
        <button
          onClick={() => handlePresetClick("How does Airbnb grow?")}
          style={chipStyle}
        >
          🔍 How does Airbnb grow? (Q&A Tool)
        </button>
        <button
          onClick={() => handlePresetClick("Write a ship30 essay on product market fit")}
          style={chipStyle}
        >
          ✍️ Ship30 Essay on PMF (Ship30 Tool)
        </button>
        <button
          onClick={() => handlePresetClick("Create landing page")}
          style={chipStyle}
        >
          💻 Create Landing Page (Artifact Tool)
        </button>
      </div>

      {/* Messages Thread */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem'
      }}>
        {messages.length === 0 ? (
          <div style={{
            margin: 'auto',
            textAlign: 'center',
            maxWidth: '480px',
            padding: '2rem',
            background: 'rgba(31, 41, 55, 0.4)',
            borderRadius: '16px',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem auto',
              color: '#fff'
            }}>
              <Sparkles size={28} />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>
              Welcome to Lenny Growth Assistant
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#9ca3af', lineHeight: 1.5, marginBottom: '1.2rem' }}>
              Ask anything about Product Management, Growth Loops, and Strategy grounded strictly in 300+ Lenny's Podcast transcripts.
            </p>
          </div>
        ) : (
          messages.map((m) => {
            const isUser = m.role === 'user';
            return (
              <div
                key={m.id || Math.random()}
                style={{
                  display: 'flex',
                  gap: '0.85rem',
                  alignSelf: isUser ? 'flex-end' : 'flex-start',
                  maxWidth: isUser ? '75%' : '85%'
                }}
              >
                {!isUser && (
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    flexShrink: 0,
                    marginTop: '2px'
                  }}>
                    <Bot size={18} />
                  </div>
                )}

                <div style={{
                  padding: '1rem 1.2rem',
                  borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  backgroundColor: isUser ? '#4f46e5' : '#1f2937',
                  border: isUser ? 'none' : '1px solid var(--border-color)',
                  color: '#f9fafb',
                  fontSize: '0.92rem',
                  lineHeight: 1.6,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
                }}>
                  {/* Tool Badge */}
                  {!isUser && m.tool_used && (
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                      backgroundColor: m.tool_used === 'ship30' ? 'rgba(168, 85, 247, 0.2)' : m.tool_used === 'artifact' ? 'rgba(6, 182, 212, 0.2)' : 'rgba(52, 211, 153, 0.2)',
                      color: m.tool_used === 'ship30' ? '#c084fc' : m.tool_used === 'artifact' ? '#22d3ee' : '#34d399',
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      marginBottom: '0.6rem'
                    }}>
                      <Sparkles size={11} /> Tool: {m.tool_used}
                    </div>
                  )}

                  {/* Message Content */}
                  <div className="markdown-body">
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>

                  {/* Open Artifact Button */}
                  {!isUser && m.artifact_content && (
                    <button
                      onClick={() => onOpenArtifact(m.artifact_type, m.artifact_content)}
                      style={{
                        marginTop: '0.8rem',
                        padding: '0.5rem 0.9rem',
                        borderRadius: '6px',
                        backgroundColor: 'rgba(99, 102, 241, 0.15)',
                        border: '1px solid #6366f1',
                        color: '#818cf8',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        cursor: 'pointer'
                      }}
                    >
                      <ExternalLink size={14} /> Open {m.artifact_type ? m.artifact_type.toUpperCase() : 'Artifact'} in Viewer
                    </button>
                  )}
                </div>

                {isUser && (
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    backgroundColor: '#374151',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#9ca3af',
                    flexShrink: 0,
                    marginTop: '2px'
                  }}>
                    <User size={18} />
                  </div>
                )}
              </div>
            );
          })
        )}

        {isLoading && (
          <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff'
            }}>
              <RefreshCw size={16} className="animate-spin" />
            </div>
            <div style={{
              padding: '0.75rem 1rem',
              borderRadius: '12px',
              backgroundColor: '#1f2937',
              color: '#9ca3af',
              fontSize: '0.85rem'
            }}>
              Routing agent & querying Lenny Podcast knowledge base...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} style={{
        padding: '1rem 1.5rem',
        borderTop: '1px solid var(--border-color)',
        backgroundColor: 'rgba(17, 24, 39, 0.9)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          backgroundColor: '#111827',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          padding: '0.4rem 0.6rem 0.4rem 1rem',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
        }}>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask Lenny Growth Assistant or request an artifact (e.g. 'How does Airbnb grow?')..."
            disabled={isLoading}
            style={{
              flex: 1,
              backgroundColor: 'transparent',
              border: 'none',
              color: '#f9fafb',
              fontSize: '0.92rem',
              outline: 'none'
            }}
          />
          <button
            type="submit"
            disabled={!prompt.trim() || isLoading}
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '8px',
              background: prompt.trim() && !isLoading ? 'linear-gradient(135deg, #4f46e5, #7c3aed)' : '#374151',
              color: '#fff',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: prompt.trim() && !isLoading ? 'pointer' : 'not-allowed',
              transition: 'all 0.2s ease'
            }}
          >
            <Send size={17} />
          </button>
        </div>
      </form>
    </div>
  );
}

const chipStyle = {
  padding: '0.35rem 0.75rem',
  borderRadius: '9999px',
  backgroundColor: 'rgba(31, 41, 55, 0.8)',
  border: '1px solid var(--border-color)',
  color: '#cbd5e1',
  fontSize: '0.75rem',
  fontWeight: 500,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  transition: 'all 0.15s ease'
};
