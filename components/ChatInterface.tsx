'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Campaign, ChatMessage, useMetaAdsStore } from '@/lib/store';
import api from '@/lib/api';

interface ChatInterfaceProps {
  readonly campaigns: Campaign[];
}

export default function ChatInterface({ campaigns }: Readonly<ChatInterfaceProps>) {
  const { chatMessages, isChatLoading, addChatMessage, setChatLoading, clearChatMessages } =
    useMetaAdsStore();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!input.trim()) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    addChatMessage(userMessage);
    setInput('');
    setChatLoading(true);

    try {
      const response = await api.post('/chat', {
        message: input,
        campaignsData: campaigns,
      });

      const data = response.data;

      // Add assistant message
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      };

      addChatMessage(assistantMessage);

      // Handle AI actions if any
      if (data.action && data.action.type !== 'none') {
        handleAIAction(data.action);
      }
    } catch (error) {
      console.error('Error sending chat message:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error processing your request. Please try again.',
        timestamp: new Date(),
      };
      addChatMessage(errorMessage);
    } finally {
      setChatLoading(false);
    }
  };

  const handleAIAction = async (action: { type: string; campaignId?: string; budget?: number }) => {
    try {
      if (action.type === 'pause_campaign' && action.campaignId) {
        await api.post(`/campaigns/${action.campaignId}`, { action: 'pause' });
      } else if (action.type === 'resume_campaign' && action.campaignId) {
        await api.post(`/campaigns/${action.campaignId}`, { action: 'resume' });
      } else if (action.type === 'update_budget' && action.campaignId && action.budget) {
        await api.post(`/campaigns/${action.campaignId}`, { action: 'update_budget', budget: action.budget });
      }
    } catch (error) {
      console.error('Error executing AI action:', error);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-lg shadow">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatMessages.length === 0 && !isChatLoading && (
          <div className="flex items-center justify-center h-full text-center text-gray-500">
            <div>
              <p className="text-lg font-semibold mb-2">👋 Hi! I&apos;m your Meta Ads AI Assistant</p>
              <p className="text-sm">
                Ask me questions about your campaigns, and I&apos;ll help you optimize them!
              </p>
              <div className="mt-4 space-y-2 text-left text-xs">
                <p>💡 Try asking:</p>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li>Which campaign is performing best?</li>
                  <li>Should I pause any underperforming campaigns?</li>
                  <li>What&apos;s my average CPC?</li>
                  <li>Increase my top campaign budget by 20%</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {chatMessages.map((message: ChatMessage) => (
          <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${message.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-gray-200 text-gray-900 rounded-bl-none'
                }`}
            >
              <p className="text-sm">{message.content}</p>
              <p className="text-xs mt-1 opacity-70">
                {message.timestamp.toLocaleTimeString()}
              </p>
            </div>
          </div>
        ))}

        {isChatLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-200 text-gray-900 px-4 py-2 rounded-lg rounded-bl-none">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-gray-200 p-4">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me to optimize your campaigns..."
            disabled={isChatLoading}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isChatLoading || !input.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            Send
          </button>
          {chatMessages.length > 0 && (
            <button
              type="button"
              onClick={clearChatMessages}
              disabled={isChatLoading}
              className="px-3 py-2 text-gray-600 hover:text-gray-900 disabled:opacity-50"
              title="Clear chat"
            >
              🗑️
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
