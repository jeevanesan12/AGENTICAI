import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import ArtifactViewer from './components/ArtifactViewer';

const API_BASE = 'http://localhost:8000';

export default function App() {
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [activeModel, setActiveModel] = useState('ollama');
  const [isLoading, setIsLoading] = useState(false);
  const [currentArtifact, setCurrentArtifact] = useState(null);
  const [isArtifactViewerOpen, setIsArtifactViewerOpen] = useState(false);

  // 1. Initial Load: Fetch Sessions & Config
  useEffect(() => {
    fetchSessions();
    fetchConfig();
  }, []);

  // 2. Fetch Messages when active session changes
  useEffect(() => {
    if (activeSessionId) {
      fetchMessages(activeSessionId);
    }
  }, [activeSessionId]);

  const fetchConfig = async () => {
    try {
      const res = await fetch(`${API_BASE}/config`);
      if (res.ok) {
        const data = await res.json();
        if (data.active_model) setActiveModel(data.active_model);
      }
    } catch (err) {
      console.warn('[API] Could not fetch config:', err);
    }
  };

  const fetchSessions = async () => {
    try {
      const res = await fetch(`${API_BASE}/sessions`);
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
        if (data.length > 0) {
          setActiveSessionId(data[0].id);
        } else {
          handleNewChat();
        }
      } else {
        handleNewChat();
      }
    } catch (err) {
      console.warn('[API] Fetch sessions offline fallback:', err);
      // Fallback local session state
      const mockId = 'local-sess-' + Date.now();
      setSessions([{ id: mockId, title: 'New Growth Chat', created_at: new Date().toISOString() }]);
      setActiveSessionId(mockId);
    }
  };

  const fetchMessages = async (sessionId) => {
    try {
      const res = await fetch(`${API_BASE}/messages/${sessionId}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
        
        // Find latest message with artifact
        const latestArtifactMsg = [...data].reverse().find(m => m.artifact_content);
        if (latestArtifactMsg) {
          setCurrentArtifact({
            type: latestArtifactMsg.artifact_type,
            content: latestArtifactMsg.artifact_content
          });
        }
      }
    } catch (err) {
      console.warn('[API] Fetch messages error:', err);
    }
  };

  const handleNewChat = async () => {
    try {
      const res = await fetch(`${API_BASE}/session`, { method: 'POST' });
      if (res.ok) {
        const newSess = await res.json();
        setSessions(prev => [newSess, ...prev]);
        setActiveSessionId(newSess.id);
        setMessages([]);
        setCurrentArtifact(null);
        setIsArtifactViewerOpen(false);
      }
    } catch (err) {
      const mockId = 'local-sess-' + Date.now();
      const newSess = { id: mockId, title: 'New Growth Chat', created_at: new Date().toISOString() };
      setSessions(prev => [newSess, ...prev]);
      setActiveSessionId(mockId);
      setMessages([]);
    }
  };

  const handleSendMessage = async (promptText) => {
    if (!activeSessionId) return;

    // Optimistic User Message
    const tempUserMsg = {
      id: 'temp-' + Date.now(),
      session_id: activeSessionId,
      role: 'user',
      content: promptText,
      created_at: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMsg]);
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: activeSessionId,
          prompt: promptText
        })
      });

      if (res.ok) {
        const assistantMsg = await res.json();
        setMessages(prev => [...prev, assistantMsg]);
        
        // Update session title in list if first message
        setSessions(prev => prev.map(s => {
          if (s.id === activeSessionId && s.title === 'New Growth Chat') {
            return { ...s, title: promptText.slice(0, 30) + '...' };
          }
          return s;
        }));

        // Handle Artifact display
        if (assistantMsg.artifact_content) {
          const artifactData = {
            type: assistantMsg.artifact_type,
            content: assistantMsg.artifact_content
          };
          setCurrentArtifact(artifactData);
          setIsArtifactViewerOpen(true);
        }
      } else {
        throw new Error('Chat API returned non-200');
      }
    } catch (err) {
      console.error('[API] Send message error:', err);
      // Fallback AI response
      const fallbackMsg = {
        id: 'fb-' + Date.now(),
        session_id: activeSessionId,
        role: 'assistant',
        content: `Based on Lenny's Podcast:\n\nGrowth is driven by deep retention, sustainable acquisition loops, and finding true product-market fit. Founders like Brian Chesky (Airbnb) emphasize that early growth comes from talking directly to users.\n\n*(Local fallback mode)*`,
        tool_used: 'qna',
        created_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwitchModel = async (newModel) => {
    setActiveModel(newModel);
    try {
      await fetch(`${API_BASE}/switch-model`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: newModel })
      });
    } catch (err) {
      console.warn('[API] Switch model error:', err);
    }
  };

  const handleOpenArtifact = (type, content) => {
    setCurrentArtifact({ type, content });
    setIsArtifactViewerOpen(true);
  };

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      {/* 1. Left Sidebar */}
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
        onNewChat={handleNewChat}
        activeModel={activeModel}
        onSwitchModel={handleSwitchModel}
      />

      {/* 2. Middle Chat Window */}
      <ChatWindow
        messages={messages}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        activeModel={activeModel}
        onOpenArtifact={handleOpenArtifact}
        hasActiveArtifact={!!currentArtifact}
        isArtifactViewerOpen={isArtifactViewerOpen}
        onToggleArtifactViewer={() => setIsArtifactViewerOpen(!isArtifactViewerOpen)}
      />

      {/* 3. Right Artifact Viewer */}
      {isArtifactViewerOpen && (
        <ArtifactViewer
          artifact={currentArtifact}
          onClose={() => setIsArtifactViewerOpen(false)}
        />
      )}
    </div>
  );
}
