import React from 'react';
import { Plus, MessageSquare, Cpu, Database, Sparkles, CheckCircle2 } from 'lucide-react';

export default function Sidebar({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  activeModel,
  onSwitchModel
}) {
  return (
    <aside style={{
      width: '280px',
      height: '100%',
      backgroundColor: 'var(--bg-sidebar)',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0
    }}>
      {/* Header / Brand */}
      <div style={{ padding: '1.25rem 1rem', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
          <div style={{
            width: '34px',
            height: '34px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff'
          }}>
            <Sparkles size={20} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff', lineHeight: 1.2 }}>Lenny Assistant</h1>
            <span style={{ fontSize: '0.72rem', color: '#9ca3af' }}>Growth & RAG Intelligence</span>
          </div>
        </div>

        {/* New Chat Button */}
        <button
          onClick={onNewChat}
          style={{
            width: '100%',
            padding: '0.65rem 1rem',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
            color: '#fff',
            border: 'none',
            fontWeight: 600,
            fontSize: '0.88rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.3)',
            transition: 'opacity 0.2s ease'
          }}
        >
          <Plus size={18} /> New Growth Chat
        </button>
      </div>

      {/* Model Switcher & RAG Status */}
      <div style={{ padding: '0.9rem 1rem', backgroundColor: 'rgba(0,0,0,0.2)', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Cpu size={14} color="#8b5cf6" /> Model Provider
          </span>
          <span style={{ fontSize: '0.72rem', color: '#34d399', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
            <CheckCircle2 size={12} /> Active
          </span>
        </div>

        <select
          value={activeModel}
          onChange={(e) => onSwitchModel(e.target.value)}
          style={{
            width: '100%',
            padding: '0.45rem 0.6rem',
            borderRadius: '6px',
            backgroundColor: '#1f2937',
            color: '#f3f4f6',
            border: '1px solid var(--border-color)',
            fontSize: '0.82rem',
            fontWeight: 500,
            outline: 'none',
            cursor: 'pointer'
          }}
        >
          <option value="ollama">Ollama (llama3.2:3b Local)</option>
          <option value="openai">OpenAI (gpt-4o-mini Cloud)</option>
          <option value="claude">Claude (Anthropic Cloud)</option>
        </select>
      </div>

      {/* Sessions List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem 0.6rem' }}>
        <div style={{ fontSize: '0.72rem', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600, padding: '0.4rem 0.6rem', marginBottom: '0.4rem' }}>
          Recent Conversations
        </div>
        {sessions.length === 0 ? (
          <div style={{ padding: '1rem', textAlign: 'center', color: '#6b7280', fontSize: '0.82rem' }}>
            No sessions yet. Click "New Growth Chat" to start.
          </div>
        ) : (
          sessions.map((s) => {
            const isActive = s.id === activeSessionId;
            return (
              <button
                key={s.id}
                onClick={() => onSelectSession(s.id)}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '6px',
                  backgroundColor: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                  border: isActive ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid transparent',
                  color: isActive ? '#818cf8' : '#cbd5e1',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  marginBottom: '0.25rem',
                  transition: 'all 0.15s ease'
                }}
              >
                <MessageSquare size={16} style={{ flexShrink: 0, opacity: isActive ? 1 : 0.6 }} />
                <span style={{
                  fontSize: '0.82rem',
                  fontWeight: isActive ? 600 : 400,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {s.title}
                </span>
              </button>
            );
          })
        )}
      </div>

      {/* Footer Info */}
      <div style={{ padding: '0.9rem 1rem', borderTop: '1px solid var(--border-color)', backgroundColor: 'rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: '#9ca3af' }}>
          <Database size={15} color="#06b6d4" />
          <span>Lenny's Podcast Transcripts RAG</span>
        </div>
      </div>
    </aside>
  );
}
