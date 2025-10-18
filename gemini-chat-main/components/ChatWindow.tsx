import React, { useEffect, useRef } from 'react';
import type { ChatMessage as ChatMessageType } from '../types';
import { ChatMessage } from './ChatMessage';
import { GeminiIcon } from './Icons';

interface ChatWindowProps {
  messages: ChatMessageType[];
  isLoading: boolean;
  isFirstMessage: boolean;
}

const WelcomeScreen: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-center text-slate-400">
        <div className="w-16 h-16 p-3 mb-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full">
            <GeminiIcon />
        </div>
        <h2 className="text-3xl font-bold text-slate-200 mb-2">How can I help you today?</h2>
        <p>Ask me anything, from writing a poem to debugging your code.</p>
    </div>
);

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading, isFirstMessage }) => {
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const isAtBottom = useRef(true);

  const handleScroll = () => {
    const { current: el } = chatContainerRef;
    if (el) {
        isAtBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 10;
    }
  }
  
  useEffect(() => {
    const { current: el } = chatContainerRef;
    if (el && isAtBottom.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages]);

  const showWelcome = isFirstMessage || messages.length === 0;

  return (
    <div ref={chatContainerRef} onScroll={handleScroll} className="flex-1 overflow-y-auto p-4 md:p-6">
      {showWelcome ? <WelcomeScreen /> : (
        <div className="space-y-6 max-w-4xl mx-auto">
            {messages.map((msg, index) => (
                <ChatMessage key={index} message={msg} />
            ))}
        </div>
      )}
    </div>
  );
};