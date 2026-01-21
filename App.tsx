
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import ChatInput from './components/ChatInput';
import ChatMessageItem from './components/ChatMessage';
import { ChatMessage, ChatSession, MessageRole } from './types';
import { generateTextStream, generateImage } from './services/gemini';

const STORAGE_KEY = 'gemini_studio_sessions';

const App: React.FC = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize data from local storage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      setSessions(parsed);
      if (parsed.length > 0) {
        setActiveSessionId(parsed[0].id);
      } else {
        createNewChat();
      }
    } else {
      createNewChat();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save sessions to local storage
  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    }
  }, [sessions]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [sessions, activeSessionId]);

  const createNewChat = () => {
    const newSession: ChatSession = {
      id: crypto.randomUUID(),
      title: 'New Conversation',
      messages: [],
      lastUpdated: Date.now()
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  const deleteSession = (id: string) => {
    setSessions(prev => {
      const filtered = prev.filter(s => s.id !== id);
      if (filtered.length === 0) {
        const newS = {
          id: crypto.randomUUID(),
          title: 'New Conversation',
          messages: [],
          lastUpdated: Date.now()
        };
        setActiveSessionId(newS.id);
        return [newS];
      }
      if (activeSessionId === id) {
        setActiveSessionId(filtered[0].id);
      }
      return filtered;
    });
  };

  const handleSendMessage = async (text: string, isImageMode: boolean) => {
    if (!text.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: MessageRole.USER,
      content: text,
      timestamp: Date.now()
    };

    // Update session state with user message
    setSessions(prev => prev.map(s => {
      if (s.id === activeSessionId) {
        const updatedMessages = [...s.messages, userMessage];
        return {
          ...s,
          messages: updatedMessages,
          title: s.messages.length === 0 ? text.slice(0, 30) + (text.length > 30 ? '...' : '') : s.title,
          lastUpdated: Date.now()
        };
      }
      return s;
    }));

    setIsLoading(true);

    try {
      if (isImageMode) {
        // Placeholder assistant message
        const assistantMsgId = crypto.randomUUID();
        const placeholderMsg: ChatMessage = {
          id: assistantMsgId,
          role: MessageRole.ASSISTANT,
          content: "Generating your image...",
          isImage: true,
          timestamp: Date.now(),
          parts: []
        };

        setSessions(prev => prev.map(s => 
          s.id === activeSessionId ? { ...s, messages: [...s.messages, placeholderMsg] } : s
        ));

        const base64Data = await generateImage(text);
        
        if (base64Data) {
          const dataParts = base64Data.split(',');
          const mimeType = dataParts[0].match(/:(.*?);/)?.[1] || 'image/png';
          const pureBase64 = dataParts[1];

          setSessions(prev => prev.map(s => {
            if (s.id === activeSessionId) {
              return {
                ...s,
                messages: s.messages.map(m => m.id === assistantMsgId ? {
                  ...m,
                  content: "",
                  parts: [{ inlineData: { mimeType, data: pureBase64 } }]
                } : m)
              };
            }
            return s;
          }));
        }
      } else {
        // Text mode with streaming
        const assistantMsgId = crypto.randomUUID();
        const initialAssistantMsg: ChatMessage = {
          id: assistantMsgId,
          role: MessageRole.ASSISTANT,
          content: "",
          timestamp: Date.now()
        };

        setSessions(prev => prev.map(s => 
          s.id === activeSessionId ? { ...s, messages: [...s.messages, initialAssistantMsg] } : s
        ));

        const currentSession = sessions.find(s => s.id === activeSessionId);
        const history = currentSession?.messages.map(m => ({
          role: m.role === MessageRole.USER ? 'user' : 'model',
          parts: [{ text: m.content }]
        })) || [];

        await generateTextStream(text, history, (chunk) => {
          setSessions(prev => prev.map(s => {
            if (s.id === activeSessionId) {
              return {
                ...s,
                messages: s.messages.map(m => 
                  m.id === assistantMsgId ? { ...m, content: m.content + chunk } : m
                )
              };
            }
            return s;
          }));
        });
      }
    } catch (error) {
      console.error("Failed to generate content:", error);
      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: MessageRole.ASSISTANT,
        content: "Sorry, I encountered an error. Please check your connection or try a different prompt.",
        timestamp: Date.now()
      };
      setSessions(prev => prev.map(s => 
        s.id === activeSessionId ? { ...s, messages: [...s.messages, errorMessage] } : s
      ));
    } finally {
      setIsLoading(false);
    }
  };

  const activeSession = sessions.find(s => s.id === activeSessionId);

  return (
    <div className="flex h-screen bg-[#09090b] text-zinc-100 overflow-hidden">
      {/* Mobile sidebar toggle */}
      <button 
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden p-2 bg-zinc-800 rounded-md shadow-lg"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
        </svg>
      </button>

      {/* Sidebar - responsive */}
      <aside className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed lg:relative lg:translate-x-0 z-40 h-full transition-transform duration-300 ease-in-out`}>
        <Sidebar
          sessions={sessions}
          activeSessionId={activeSessionId}
          onSelectSession={(id) => {
            setActiveSessionId(id);
            if (window.innerWidth < 1024) setIsSidebarOpen(false);
          }}
          onNewChat={createNewChat}
          onDeleteSession={deleteSession}
        />
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-zinc-950/50 relative">
        {/* Header */}
        <header className="h-16 border-b border-zinc-800 flex items-center px-6 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-semibold text-zinc-100 truncate">
              {activeSession?.title || 'Gemini AI Studio'}
            </h1>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest">
              Active Session • {activeSession?.messages.length || 0} messages
            </p>
          </div>
          <div className="flex items-center gap-3">
             <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] font-bold text-green-500 uppercase">System Ready</span>
            </div>
          </div>
        </header>

        {/* Messages */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2 max-w-4xl mx-auto w-full"
        >
          {activeSession?.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-6">
              <div className="w-20 h-20 bg-gradient-to-tr from-purple-600 to-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-purple-500/20 rotate-12">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-500">
                  Welcome to Gemini AI Studio
                </h2>
                <p className="text-zinc-400 mt-2 max-w-sm">
                  Experience the next generation of AI. Generate images or have deep conversations in one unified studio.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
                <button 
                  onClick={() => handleSendMessage("Suggest a creative story idea about space exploration.", false)}
                  className="p-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-2xl text-left transition-colors group"
                >
                  <p className="text-xs font-semibold text-zinc-500 group-hover:text-purple-400 mb-1">STORYTELLING</p>
                  <p className="text-sm text-zinc-300">Space exploration story idea...</p>
                </button>
                <button 
                  onClick={() => handleSendMessage("A futuristic cyberpunk city with neon lights and rainy streets, 4k cinematic style.", true)}
                  className="p-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-2xl text-left transition-colors group"
                >
                  <p className="text-xs font-semibold text-zinc-500 group-hover:text-purple-400 mb-1">IMAGE GENERATION</p>
                  <p className="text-sm text-zinc-300">Cyberpunk city neon lights...</p>
                </button>
              </div>
            </div>
          ) : (
            activeSession?.messages.map((message) => (
              <ChatMessageItem key={message.id} message={message} />
            ))
          )}
        </div>

        {/* Input */}
        <ChatInput 
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
};

export default App;
