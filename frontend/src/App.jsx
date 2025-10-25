import { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { PaperAirplaneIcon, SparklesIcon } from '@heroicons/react/24/solid';

const App = () => {
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState([
    { text: "Hello! I'm your AI assistant. I'm here to help you with any questions or tasks you might have. How can I assist you today?", received: true, timestamp: Date.now() }
  ]);
  const [socket, setSocket] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const chatContainerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    // Initialize socket connection
    const socketInstance = io('http://localhost:3000');
    setSocket(socketInstance);

    // Listen for AI responses
    socketInstance.on('ai-response', (data) => {
      setIsTyping(false);
      setChat((prevChat) => [...prevChat, { 
        text: data.response, 
        received: true,
        timestamp: Date.now()
      }]);
    });

    return () => socketInstance.disconnect();
  }, []);

  useEffect(() => {
    // Auto scroll to bottom on new messages
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chat, isTyping]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (message.trim() && socket && !isTyping) {
      // Add user message to chat
      setChat((prevChat) => [...prevChat, { 
        text: message, 
        received: false,
        timestamp: Date.now()
      }]);

      // Set typing indicator
      setIsTyping(true);

      // Send message to AI service
      socket.emit('ai-message', { prompt: message });

      setMessage('');
      inputRef.current?.focus();
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessage = (text) => {
    // Simple markdown-like rendering
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      // Bold text
      line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      // Italic text
      line = line.replace(/\*(.*?)\*/g, '<em>$1</em>');
      // Links
      line = line.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" class="underline text-blue-300">$1</a>');
      
      return line || <br key={idx} />;
    }).map((content, idx) => (
      <p key={idx} dangerouslySetInnerHTML={{ __html: content }} />
    ));
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="flex items-center justify-center w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-xl">
          <SparklesIcon className="h-6 w-6 text-gray-600 dark:text-gray-300" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            AI Assistant
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Powered by advanced AI</p>
        </div>
        {socket && socket.connected && (
          <div className="ml-auto flex items-center gap-2 px-3 py-1 bg-green-50 dark:bg-green-900/20 rounded-full">
            <div className="h-2 w-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-green-700 dark:text-green-400 font-medium">Connected</span>
          </div>
        )}
      </div>

      {/* Chat Container */}
      <div className="flex-1 overflow-hidden bg-white dark:bg-gray-900">
        <div
          ref={chatContainerRef}
          className="h-full overflow-y-auto px-6 py-6 space-y-6 scroll-smooth"
          style={{
            scrollbarWidth: 'thin',
            scrollbarColor: 'rgba(156, 163, 175, 0.3) transparent'
          }}
        >
          {chat.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.received ? 'justify-start' : 'justify-end'} animate-fade-in`}
              style={{
                animation: 'fadeIn 0.3s ease-out'
              }}
            >
              <div className={`max-w-[80%] group`}>
                <div
                  className={`relative rounded-2xl px-4 py-3 shadow-sm ${
                    msg.received
                      ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700'
                      : 'bg-blue-600 text-white'
                  }`}
                >
                  <div className="text-sm leading-relaxed">
                    {renderMessage(msg.text)}
                  </div>
                  <div className={`text-xs mt-2 opacity-60 ${msg.received ? 'text-gray-500 dark:text-gray-400' : 'text-blue-100'}`}>
                    {formatTime(msg.timestamp)}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start animate-fade-in">
              <div className="max-w-[80%]">
                <div className="relative rounded-2xl px-4 py-3 shadow-sm bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      <div className="h-2 w-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="h-2 w-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="h-2 w-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400 ml-2">AI is typing...</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input Area */}
      <form
        onSubmit={sendMessage}
        className="p-6 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700"
      >
        <div className="flex items-end gap-3 max-w-4xl mx-auto">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(e);
                }
              }}
              placeholder="Type your message... (Shift+Enter for new line)"
              rows={1}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-2xl text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200"
              style={{
                minHeight: '52px',
                maxHeight: '120px'
              }}
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
              }}
            />
          </div>
          <button
            type="submit"
            disabled={!message.trim() || isTyping}
            className="bg-blue-600 text-white p-3 rounded-2xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md active:scale-95 disabled:active:scale-100"
          >
            <PaperAirplaneIcon className="h-6 w-6" />
          </button>
        </div>
      </form>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out;
        }
        ::-webkit-scrollbar {
          width: 6px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(156, 163, 175, 0.3);
          border-radius: 3px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(156, 163, 175, 0.5);
        }
        .dark ::-webkit-scrollbar-thumb {
          background: rgba(75, 85, 99, 0.3);
        }
        .dark ::-webkit-scrollbar-thumb:hover {
          background: rgba(75, 85, 99, 0.5);
        }
      `}</style>
    </div>
  );
};

export default App;