
import React from 'react';
import { ChatMessage, MessageRole } from '../types';

interface ChatMessageProps {
  message: ChatMessage;
}

const ChatMessageItem: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === MessageRole.USER;

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`flex max-w-[85%] sm:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? 'bg-zinc-700 ml-3' : 'bg-purple-700 mr-3'}`}>
          {isUser ? (
            <svg className="w-5 h-5 text-zinc-300" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          )}
        </div>
        
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div className={`px-4 py-3 rounded-2xl ${
            isUser 
              ? 'bg-zinc-800 text-zinc-100 rounded-tr-none border border-zinc-700' 
              : 'bg-zinc-900/50 text-zinc-200 rounded-tl-none border border-zinc-800'
          }`}>
            {message.isImage ? (
              <div className="space-y-3">
                <p className="text-xs text-zinc-400 italic mb-2">Generated Image:</p>
                {message.parts?.[0]?.inlineData?.data ? (
                  <div className="relative group overflow-hidden rounded-xl border border-zinc-700">
                    <img 
                      src={`data:${message.parts[0].inlineData.mimeType};base64,${message.parts[0].inlineData.data}`} 
                      alt="AI Generated Content"
                      className="max-w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <a 
                        href={`data:${message.parts[0].inlineData.mimeType};base64,${message.parts[0].inlineData.data}`} 
                        download="gemini-gen.png"
                        className="p-2 bg-white/20 backdrop-blur rounded-lg text-white hover:bg-white/40 transition-colors"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-4 bg-zinc-800/50 rounded-xl">
                    <div className="animate-pulse bg-zinc-700 h-10 w-10 rounded"></div>
                    <div className="space-y-2">
                      <div className="animate-pulse bg-zinc-700 h-3 w-32 rounded"></div>
                      <div className="animate-pulse bg-zinc-700 h-3 w-24 rounded"></div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap">
                {message.content}
                {message.content === '' && (
                  <span className="inline-block w-1.5 h-4 bg-zinc-400 animate-pulse align-middle" />
                )}
              </div>
            )}
          </div>
          <span className="text-[10px] text-zinc-600 mt-1 uppercase tracking-tighter">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ChatMessageItem;
