import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Loader2 } from 'lucide-react';
import { processChatbot } from '../services/api';
import SpeakButton from './SpeakButton';

export default function ChatbotWidget({ sessionId, isOffline, isDemo, accessibilityMode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi! I am your SehatSaathi assistant. Ask me anything about your session today!', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading || !sessionId) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { sender: 'user', text: userMessage, timestamp: new Date() }]);
    setLoading(true);

    try {
      const data = await processChatbot(sessionId, userMessage, isOffline, isDemo);
      setMessages(prev => [...prev, { sender: 'bot', text: data.reply, timestamp: new Date() }]);
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'bot', text: 'Error connecting to assistant.', timestamp: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Pulsing keyframes injected once */}
      <style>{`
        @keyframes chatbot-pulse {
          0%, 100% { box-shadow: 0 0 10px rgba(5, 150, 105, 0.2), 0 0 20px rgba(5, 150, 105, 0.05); }
          50% { box-shadow: 0 0 20px rgba(5, 150, 105, 0.4), 0 0 35px rgba(5, 150, 105, 0.15); }
        }
        @keyframes chatbot-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes chatbot-slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Floating Rectangular Clinical Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            height: '46px',
            padding: '0 1.25rem',
            borderRadius: '2px',
            background: 'rgba(255, 255, 255, 0.95)',
            color: '#059669',
            border: '1px solid rgba(5, 150, 105, 0.4)',
            borderBottom: '3px solid #045237',
            boxShadow: '0 4px 10px rgba(15,23,42,0.08), 0 0 12px rgba(5, 150, 105, 0.15)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            zIndex: 1000,
            transition: 'all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)',
            fontFamily: 'Outfit, sans-serif',
            fontWeight: '700',
            fontSize: '0.9rem',
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            animation: 'chatbot-pulse 2.5s ease-in-out infinite',
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.color = '#047857';
            e.currentTarget.style.borderColor = 'rgba(5, 150, 105, 0.6)';
            e.currentTarget.style.boxShadow = '0 6px 15px rgba(15,23,42,0.12), 0 0 20px rgba(5, 150, 105, 0.25)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.color = '#059669';
            e.currentTarget.style.borderColor = 'rgba(5, 150, 105, 0.4)';
            e.currentTarget.style.boxShadow = '0 4px 10px rgba(15,23,42,0.08), 0 0 12px rgba(5, 150, 105, 0.15)';
          }}
          title="Open SehatSaathi Chat"
        >
          <MessageSquare size={18} style={{ filter: 'drop-shadow(0 0 3px rgba(5, 150, 105, 0.2))' }} />
          <span>SehatSaathi AI</span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          width: '380px',
          height: '540px',
          background: 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: '3px',
          boxShadow: '0 15px 40px rgba(15,23,42,0.15), 0 0 25px rgba(5, 150, 105, 0.05), inset 0 1px 1px rgba(255, 255, 255, 0.95)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 1000,
          overflow: 'hidden',
          border: '1px solid rgba(5, 150, 105, 0.25)',
          animation: 'chatbot-slideUp 0.3s ease-out',
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(180deg, rgba(5, 150, 105, 0.1) 0%, rgba(255, 255, 255, 0.8) 100%)',
            color: '#0f172a',
            padding: '16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid rgba(5, 150, 105, 0.2)',
            boxShadow: '0 1px 4px rgba(15,23,42,0.04)',
          }}>
            <h3 style={{
              margin: 0,
              fontSize: '1.1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontWeight: '700',
              fontFamily: 'Outfit, sans-serif',
              letterSpacing: '0.03em',
            }}>
              <MessageSquare size={18} color="#059669" style={{ filter: 'drop-shadow(0 0 2px rgba(5, 150, 105, 0.2))' }} />
              <span style={{ color: '#0f172a' }}>SehatSaathi Console</span>
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: 'rgba(15,23,42,0.03)',
                border: '1px solid rgba(15,23,42,0.08)',
                borderBottom: '2px solid rgba(15,23,42,0.2)',
                color: '#475569',
                cursor: 'pointer',
                display: 'flex',
                padding: '6px',
                borderRadius: '2px',
                transition: 'all 0.15s ease',
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.color = '#e11d48';
                e.currentTarget.style.borderColor = 'rgba(225, 29, 72, 0.3)';
                e.currentTarget.style.background = 'rgba(225, 29, 72, 0.08)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.color = '#475569';
                e.currentTarget.style.borderColor = 'rgba(15,23,42,0.08)';
                e.currentTarget.style.background = 'rgba(15,23,42,0.03)';
              }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages Area */}
          <div style={{
            flex: 1,
            padding: '20px 18px',
            overflowY: 'auto',
            background: 'rgba(248, 250, 252, 0.8)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}>
            {messages.map((msg, idx) => (
              <div key={idx} style={{
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start',
              }}>
                <div style={{
                  background: msg.sender === 'user'
                    ? 'linear-gradient(180deg, rgba(5, 150, 105, 0.12), rgba(5, 150, 105, 0.03))'
                    : '#ffffff',
                  color: msg.sender === 'user' ? '#047857' : '#0f172a',
                  padding: '10px 14px',
                  borderRadius: '2px', // Sharp boxy bubbles
                  boxShadow: '0 1px 3px rgba(15,23,42,0.05)',
                  border: msg.sender === 'user'
                    ? '1px solid rgba(5, 150, 105, 0.25)'
                    : '1px solid rgba(15, 23, 42, 0.08)',
                  fontSize: '0.94rem',
                  lineHeight: '1.5',
                }}>
                  {msg.text}
                </div>
                {msg.sender === 'bot' && accessibilityMode !== 'none' && (
                  <div style={{ marginTop: '5px' }}>
                    {accessibilityMode === 'voice' ? (
                      <SpeakButton text={msg.text} lang="en-US" autoPlay={true} label="Play reply" />
                    ) : (
                      <span className="badge-visual-alert" style={{
                        fontSize: '0.65rem',
                        padding: '2px 6px',
                        background: 'rgba(5, 150, 105, 0.08)',
                        color: '#059669',
                        borderRadius: '2px',
                        border: '1px solid rgba(5, 150, 105, 0.2)',
                        fontFamily: 'Outfit, sans-serif',
                        fontWeight: '700',
                      }}>Visual Mode Active</span>
                    )}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div style={{
                alignSelf: 'flex-start',
                background: '#ffffff',
                padding: '10px 14px',
                borderRadius: '2px',
                border: '1px solid rgba(15, 23, 42, 0.08)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}>
                <Loader2
                  size={14}
                  color="#059669"
                  style={{ animation: 'chatbot-spin 1.2s linear infinite' }}
                />
                <span style={{ color: '#475569', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif' }}>Analyzing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{
            padding: '16px',
            background: '#ffffff',
            borderTop: '1px solid rgba(15, 23, 42, 0.08)',
          }}>
            <form onSubmit={handleSend} style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type query to console..."
                disabled={loading || !sessionId}
                style={{
                  flex: 1,
                  padding: '9px 14px',
                  borderRadius: '2px', // Boxy shape
                  border: '1px solid rgba(5, 150, 105, 0.25)',
                  outline: 'none',
                  fontSize: '0.94rem',
                  background: '#f8fafc',
                  color: '#0f172a',
                  transition: 'all 0.15s ease',
                  boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'rgba(5, 150, 105, 0.6)';
                  e.target.style.boxShadow = 'inset 0 1px 3px rgba(0,0,0,0.06), 0 0 10px rgba(5, 150, 105, 0.08)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'rgba(5, 150, 105, 0.25)';
                  e.target.style.boxShadow = 'inset 0 1px 3px rgba(0,0,0,0.05)';
                }}
              />
              <button
                type="submit"
                disabled={loading || !input.trim() || !sessionId}
                style={{
                  background: (loading || !input.trim() || !sessionId)
                    ? '#f1f5f9'
                    : 'linear-gradient(135deg, #059669, #10b981)',
                  color: (loading || !input.trim() || !sessionId) ? '#94a3b8' : '#ffffff',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderBottom: (loading || !input.trim() || !sessionId) ? '2px solid rgba(0,0,0,0.1)' : '3px solid #045237',
                  borderRadius: '2px', // Boxy shape
                  width: '38px',
                  height: '38px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  cursor: (loading || !input.trim() || !sessionId) ? 'not-allowed' : 'pointer',
                  boxShadow: (loading || !input.trim() || !sessionId) ? 'none' : '0 2px 4px rgba(15,23,42,0.05), 0 0 8px rgba(5, 150, 105, 0.1)',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                }}
                onMouseDown={(e) => {
                  if (loading || !input.trim() || !sessionId) return;
                  e.currentTarget.style.transform = 'translateY(1px)';
                  e.currentTarget.style.borderBottomWidth = '1px';
                }}
                onMouseUp={(e) => {
                  if (loading || !input.trim() || !sessionId) return;
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderBottomWidth = '3px';
                }}
              >
                <Send size={15} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
