import React, { useState } from 'react';
import type { ChatMessage as ChatMessageType } from '../types';
import { UserIcon, GeminiIcon, ClipboardIcon, CheckIcon } from './Icons';

interface ChatMessageProps {
  message: ChatMessageType;
}

const CodeBlock: React.FC<{ code: string }> = ({ code }) => {
    const [isCopied, setIsCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(code).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        });
    };
    return (
        <div className="bg-slate-900/70 rounded-md my-2 relative group">
            <pre className="p-4 text-sm text-slate-200 overflow-x-auto rounded-md">
                <code>{code}</code>
            </pre>
            <button
                onClick={handleCopy}
                className="absolute top-2 right-2 p-1.5 rounded-md bg-slate-700 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Copy code"
            >
                {isCopied ? <CheckIcon className="w-4 h-4 text-green-400" /> : <ClipboardIcon className="w-4 h-4" />}
            </button>
        </div>
    );
};

const MarkdownRenderer: React.FC<{ text: string }> = ({ text }) => {
  const parts = text
    .split(/(```[\s\S]*?```)/g) // Split by code blocks
    .map(part => {
        if (part.startsWith('```') && part.endsWith('```')) {
            const code = part.slice(3, -3).trim();
            return <CodeBlock key={part} code={code} />;
        }
        
        const html = part
            .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold my-3">$1</h1>')
            .replace(/^## (.*$)/gim, '<h2 class="text-xl font-semibold my-2">$1</h2>')
            .replace(/^### (.*$)/gim, '<h3 class="text-lg font-medium my-1">$1</h3>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`([^`]+)`/g, '<code class="bg-slate-700/50 text-emerald-300 rounded px-1.5 py-1 font-mono text-sm">$1</code>')
            .replace(/^\s*([*-]) (.*)/gm, '<ul class="list-disc list-inside ml-4 my-1"><li>$2</li></ul>') // Basic list support
            .replace(/\n/g, '<br />')
            .replace(/<\/ul><br \/>(\s*<ul class="list-disc list-inside ml-4 my-1">)/g, '$1'); // Fix extra space between list items

        return <div key={part} dangerouslySetInnerHTML={{ __html: html }} />;
    });
  
  return <>{parts}</>;
};

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    if (!message.content) return;
    navigator.clipboard.writeText(message.content).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }).catch(err => {
      console.error('Failed to copy message content: ', err);
    });
  };

  const CopyButton = message.content ? (
    <div className="self-center">
        <button
            onClick={handleCopy}
            className="p-1.5 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-all duration-200 opacity-0 group-hover:opacity-100 focus:opacity-100"
            aria-label="Copy message"
            title="Copy message"
        >
            {isCopied ? (
                <CheckIcon className="w-4 h-4 text-green-400" />
            ) : (
                <ClipboardIcon className="w-4 h-4" />
            )}
        </button>
    </div>
  ) : null;
  
  return (
    <div className={`group flex items-start gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex-shrink-0 flex items-center justify-center self-start">
            <GeminiIcon className="w-5 h-5 text-white" />
        </div>
      )}

      {isUser && CopyButton}

      <div className={`px-4 py-3 rounded-2xl max-w-full prose prose-invert prose-p:my-2 prose-headings:my-3 ${isUser ? 'bg-gradient-to-br from-blue-600 to-indigo-600 rounded-br-lg' : 'bg-slate-800 rounded-bl-lg'}`}>
        {message.content ? <MarkdownRenderer text={message.content} /> : <span className="animate-pulse">...</span>}
      </div>
      
      {!isUser && CopyButton}

       {isUser && (
        <div className="w-8 h-8 rounded-full bg-slate-700 flex-shrink-0 flex items-center justify-center self-start">
            <UserIcon className="w-5 h-5 text-white" />
        </div>
      )}
    </div>
  );
};