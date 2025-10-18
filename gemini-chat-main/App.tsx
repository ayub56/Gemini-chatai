import React, { useState, useEffect, useRef } from 'react';
import { ChatWindow } from './components/ChatWindow';
import { MessageInput } from './components/MessageInput';
import { streamChatResponse } from './services/geminiService';
import type { ChatMessage } from './types';
import { GeminiIcon, TrashIcon } from './components/Icons';

const initialMessages: ChatMessage[] = [
  {
    role: 'model',
    content: "Hello! I'm your friendly AI assistant powered by Gemini. How can I help you today?",
  },
];

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isFirstMessage, setIsFirstMessage] = useState(true);

  const handleSendMessage = async (message: string) => {
    setError(null);
    if(isFirstMessage) {
        setMessages([]); // Clear initial message on first user message
        setIsFirstMessage(false);
    }

    const userMessage: ChatMessage = { role: 'user', content: message };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setIsLoading(true);

    const modelPlaceholderMessage: ChatMessage = { role: 'model', content: '' };
    setMessages((prevMessages) => [...prevMessages, modelPlaceholderMessage]);

    try {
      const stream = streamChatResponse(message);
      let fullResponse = '';
      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages((prevMessages) => {
          const newMessages = [...prevMessages];
          newMessages[newMessages.length - 1] = {
            ...newMessages[newMessages.length - 1],
            content: fullResponse,
          };
          return newMessages;
        });
      }
    } catch (err) {
      const errorMessage = 'Sorry, something went wrong. Please try again.';
      setError(errorMessage);
       setMessages((prevMessages) => {
          const newMessages = [...prevMessages];
          const lastMessage = newMessages[newMessages.length - 1];
          if(lastMessage.role === 'model' && lastMessage.content === '') {
            newMessages[newMessages.length - 1] = {...lastMessage, content: errorMessage}
          } else {
             newMessages.push({role: 'model', content: errorMessage});
          }
          return newMessages;
        });
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm('Are you sure you want to clear the entire conversation?')) {
      setMessages([]);
      setIsFirstMessage(false); // After clearing, we show the empty state, not the initial message
      setError(null);
    }
  };


  return (
    <div className="flex flex-col h-screen bg-slate-950 text-white font-sans">
      <header className="p-4 border-b border-slate-700/50 flex items-center justify-between shadow-sm bg-slate-900/70 backdrop-blur-md">
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 p-1.5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full">
                <GeminiIcon />
            </div>
            <h1 className="text-xl font-semibold tracking-wide">Gemini Chat</h1>
        </div>
        <button
            onClick={handleClearChat}
            className="flex items-center justify-center w-9 h-9 rounded-full text-slate-400 bg-slate-800 hover:bg-slate-700 hover:text-white transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-label="Clear conversation"
            title="Clear conversation"
        >
            <TrashIcon className="w-5 h-5" />
        </button>
      </header>
      <ChatWindow messages={messages} isLoading={isLoading} isFirstMessage={isFirstMessage} />
      <div className="p-4 border-t border-slate-700/50 bg-slate-900/70 backdrop-blur-md">
        {error && <p className="text-red-500 text-center text-sm mb-2">{error}</p>}
        <MessageInput onSendMessage={handleSendMessage} isLoading={isLoading} />
        <p className="text-center text-xs text-slate-500 mt-3">
            Gemini may display inaccurate info. Responses are not medical, legal, or financial advice.
        </p>
      </div>
    </div>
  );
};

export default App;