import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { X, Copy, Download, Code, Eye, FileCode, Check } from 'lucide-react';

export default function ArtifactViewer({ artifact, onClose }) {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState('preview'); // 'preview' | 'code'

  if (!artifact) return null;

  const isHtml = artifact.type === 'html';

  const handleCopy = () => {
    navigator.clipboard.writeText(artifact.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const ext = isHtml ? 'html' : 'md';
    const blob = new Blob([artifact.content], { type: isHtml ? 'text/html' : 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lenny_artifact.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <aside style={{
      width: '450px',
      height: '100%',
      backgroundColor: '#111827',
      borderLeft: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0
    }}>
      {/* Artifact Header */}
      <div style={{
        padding: '0.9rem 1.2rem',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#1f2937'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileCode size={18} color={isHtml ? '#06b6d4' : '#a855f7'} />
          <div>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#f9fafb' }}>
              Artifact Viewer
            </h3>
            <span style={{
              fontSize: '0.7rem',
              color: isHtml ? '#22d3ee' : '#c084fc',
              fontWeight: 600,
              textTransform: 'uppercase'
            }}>
              Format: {artifact.type ? artifact.type.toUpperCase() : 'MARKDOWN'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          {/* View Mode Toggle */}
          <div style={{
            display: 'flex',
            backgroundColor: '#111827',
            borderRadius: '6px',
            padding: '2px',
            border: '1px solid var(--border-color)'
          }}>
            <button
              onClick={() => setViewMode('preview')}
              title="Preview Mode"
              style={{
                padding: '0.3rem 0.5rem',
                borderRadius: '4px',
                backgroundColor: viewMode === 'preview' ? '#374151' : 'transparent',
                color: viewMode === 'preview' ? '#fff' : '#9ca3af',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.2rem'
              }}
            >
              <Eye size={13} /> Preview
            </button>
            <button
              onClick={() => setViewMode('code')}
              title="Raw Code"
              style={{
                padding: '0.3rem 0.5rem',
                borderRadius: '4px',
                backgroundColor: viewMode === 'code' ? '#374151' : 'transparent',
                color: viewMode === 'code' ? '#fff' : '#9ca3af',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.2rem'
              }}
            >
              <Code size={13} /> Code
            </button>
          </div>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            title="Copy Code"
            style={actionBtnStyle}
          >
            {copied ? <Check size={15} color="#34d399" /> : <Copy size={15} />}
          </button>

          {/* Download Button */}
          <button
            onClick={handleDownload}
            title="Download Artifact"
            style={actionBtnStyle}
          >
            <Download size={15} />
          </button>

          {/* Close Panel Button */}
          <button
            onClick={onClose}
            title="Close Panel"
            style={actionBtnStyle}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Artifact Body */}
      <div style={{ flex: 1, overflow: 'hidden', backgroundColor: isHtml && viewMode === 'preview' ? '#ffffff' : '#0b0f19' }}>
        {viewMode === 'code' ? (
          <pre style={{
            margin: 0,
            padding: '1.25rem',
            height: '100%',
            overflow: 'auto',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '0.82rem',
            color: '#a7f3d0',
            backgroundColor: '#0d1117'
          }}>
            <code>{artifact.content}</code>
          </pre>
        ) : isHtml ? (
          <iframe
            srcDoc={artifact.content}
            title="Artifact HTML Preview"
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              backgroundColor: '#ffffff'
            }}
          />
        ) : (
          <div style={{ padding: '1.5rem', height: '100%', overflowY: 'auto' }} className="markdown-body">
            <ReactMarkdown>{artifact.content}</ReactMarkdown>
          </div>
        )}
      </div>
    </aside>
  );
}

const actionBtnStyle = {
  width: '30px',
  height: '30px',
  borderRadius: '6px',
  backgroundColor: '#374151',
  color: '#e5e7eb',
  border: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer'
};
