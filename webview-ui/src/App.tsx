import React, { useState, useEffect, useRef } from 'react';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

interface Session {
  id: string;
  title: string;
  messages: Message[];
}

declare global {
  interface Window {
    acquireVsCodeApi?: () => any;
  }
}

const vscode = window.acquireVsCodeApi ? window.acquireVsCodeApi() : null;

function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m KodeKilat, your AI coding assistant. How can I help you today?',
      timestamp: new Date().toISOString()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessions, setSessions] = useState<Session[]>([
    {
      id: '1',
      title: 'Initial Session',
      messages: [
        {
          id: '1',
          role: 'assistant',
          content: 'Hello! I\'m KodeKilat, your AI coding assistant. How can I help you today?',
          timestamp: new Date().toISOString()
        }
      ]
    }
  ]);
  const [currentSessionId, setCurrentSessionId] = useState('1');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (window.acquireVsCodeApi) {
      const vscode = window.acquireVsCodeApi();
      
      window.addEventListener('message', event => {
        const message = event.data;
        
        switch (message.type) {
          case 'updateMessages':
            setMessages(message.payload);
            break;
          case 'receiveMessage':
            setMessages(prev => [...prev, message.payload]);
            break;
          case 'updateSessions':
            setSessions(message.payload);
            break;
          case 'switchSession':
            setCurrentSessionId(message.payload);
            break;
        }
      });
    }
  }, []);

  const handleSend = () => {
    if (inputValue.trim() && !isLoading) {
      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: inputValue,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, userMessage]);
      setInputValue('');
      setIsLoading(true);

      // Send message to extension
      if (vscode) {
        vscode.postMessage({
          type: 'sendMessage',
          payload: {
            sessionId: currentSessionId,
            message: userMessage
          }
        });
      }

      // Simulate AI response
      setTimeout(() => {
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `I received your message: "${inputValue}". This is a simulated response.`,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, aiMessage]);
        setIsLoading(false);
      }, 1000);
    }
  };

  const handleCreateSession = () => {
    if (vscode) {
      vscode.postMessage({
        type: 'createSession',
        payload: {
          title: `Session ${sessions.length + 1}`
        }
      });
    }
  };

  const handleSwitchSession = (sessionId: string) => {
    if (vscode) {
      vscode.postMessage({
        type: 'switchSession',
        payload: sessionId
      });
    }
  };

  const handleDeleteSession = (sessionId: string) => {
    if (sessions.length <= 1) {
      alert('Cannot delete the last session');
      return;
    }
    
    if (vscode) {
      vscode.postMessage({
        type: 'deleteSession',
        payload: sessionId
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const currentSession = sessions.find(session => session.id === currentSessionId);

  // Function to format timestamp
  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-100">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <h1 className="text-xl font-bold">KodeKilat</h1>
        <div className="flex space-x-2">
          <button 
            onClick={handleCreateSession}
            className="px-3 py-1 bg-blue-600 rounded hover:bg-blue-700 transition-colors"
          >
            New Chat
          </button>
        </div>
      </div>

      {/* Session Tabs */}
      <div className="flex overflow-x-auto border-b border-gray-700 bg-gray-800">
        {sessions.map(session => (
          <div 
            key={session.id}
            className={`flex items-center px-4 py-2 border-r border-gray-700 cursor-pointer ${currentSessionId === session.id ? 'bg-gray-700' : 'hover:bg-gray-750'}`}
            onClick={() => handleSwitchSession(session.id)}
          >
            <span className="mr-2">{session.title}</span>
            {sessions.length > 1 && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteSession(session.id);
                }}
                className="text-gray-400 hover:text-white"
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(message => (
          <div 
            key={message.id} 
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div 
              className={`max-w-3xl rounded-lg p-4 ${message.role === 'user' ? 'bg-blue-600' : 'bg-gray-800'}`}
            >
              <div className="whitespace-pre-wrap">{message.content}</div>
              <div className="text-xs mt-2 opacity-70">
                {formatTime(message.timestamp)}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-800 rounded-lg p-4 max-w-3xl">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-end space-x-2">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className="flex-1 bg-gray-800 text-gray-100 rounded-lg p-3 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={1}
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading}
            className="px-4 py-3 bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Send
          </button>
        </div>
        <div className="text-xs text-gray-400 mt-2">
          Press Enter to send, Shift+Enter for new line
        </div>
      </div>
    </div>
  );
}

export default App;