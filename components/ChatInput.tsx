
import React, { useState, useRef, useEffect } from 'react';

interface ChatInputProps {
  onSendMessage: (text: string, isImage: boolean) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'text' | 'image'>('text');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input, mode === 'image');
      setInput('');
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="p-4 bg-gradient-to-t from-[#09090b] via-[#09090b] to-transparent">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-center gap-2 mb-3">
          <button
            onClick={() => setMode('text')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              mode === 'text' ? 'bg-zinc-100 text-zinc-900' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => setMode('image')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              mode === 'image' ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Generate Image
          </button>
        </div>

        <div className="relative flex items-end gap-2 p-1.5 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl focus-within:border-zinc-600 transition-all">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={mode === 'image' ? "Describe the image you want to create..." : "Ask me anything..."}
            className="flex-1 bg-transparent border-0 focus:ring-0 text-zinc-100 placeholder-zinc-500 resize-none py-3 px-4 max-h-[200px]"
            disabled={isLoading}
          />
          <button
            onClick={() => handleSubmit()}
            disabled={!input.trim() || isLoading}
            className={`p-3 rounded-xl transition-all ${
              !input.trim() || isLoading
                ? 'text-zinc-600'
                : mode === 'image'
                  ? 'bg-purple-600 hover:bg-purple-500 text-white'
                  : 'bg-zinc-100 hover:bg-white text-zinc-900'
            }`}
          >
            {isLoading ? (
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 transform rotate-90" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            )}
          </button>
        </div>
        <p className="text-[10px] text-zinc-600 text-center mt-2 uppercase tracking-widest font-bold">
          {mode === 'image' ? 'Powered by Gemini 2.5 Flash Image' : 'Powered by Gemini 3 Flash'}
        </p>
      </div>
    </div>
  );
};

export default ChatInput;
