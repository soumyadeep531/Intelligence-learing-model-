import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, ArrowDown } from 'lucide-react';
import FormattedMessage from '../../components/common/FormattedMessage';
import TopicOverviewCard from './TopicOverviewCard';
import StarterGrid from './StarterGrid';

const LearnView = ({
  messages = [],
  onSendMessage,
  isTyping = false,
  topicData,
  subjectData,
  masteryPercentage = 0,
  onOpenDrawer
}) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const containerRef = useRef(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const scrollToBottom = (behavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom('auto');
  }, [messages.length, isTyping]);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    setShowScrollBottom(scrollHeight - scrollTop - clientHeight > 160);
  };

  const handleSend = () => {
    if (!input.trim() || isTyping) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[var(--bg)] relative">
      {/* Scrollable Center Content Pane: static header/composer, only middle section scrolls */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 scrollbar-thin space-y-5 sm:space-y-6 overscroll-contain"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        <div className="max-w-3xl mx-auto w-full space-y-5 sm:space-y-6 pb-6 sm:pb-8">
          {/* Topic Overview Card */}
          <TopicOverviewCard
            topicData={topicData}
            subjectData={subjectData}
            masteryPercentage={masteryPercentage}
            onOpenDrawer={onOpenDrawer}
          />

          {/* If no messages yet, show 2x2 Starter Grid */}
          {messages.length === 0 && (
            <StarterGrid
              starterPrompts={topicData?.starterPrompts}
              onSelectPrompt={onSendMessage}
              topicName={topicData?.name}
            />
          )}

          {/* Conversation History */}
          <div className="space-y-5 sm:space-y-6">
            {messages.map((msg, index) => {
              const isUser = msg.sender === 'user';
              return (
                <div key={msg.id || index} className="animate-fade-in">
                  {isUser ? (
                    /* Student Message: Right-aligned tinted bubble (max 85% width) */
                    <div className="flex justify-end w-full">
                      <div className="max-w-[85%] bg-[var(--student-bubble-bg)] border border-[var(--student-bubble-border)] text-[var(--text)] px-4 py-2.5 rounded-2xl rounded-br-sm text-[14px] leading-relaxed break-words">
                        <span className="whitespace-pre-wrap">{msg.content}</span>
                      </div>
                    </div>
                  ) : (
                    /* Tutor Message: NO bubble, clean typography with small avatar */
                    <div className="flex items-start gap-3 w-full py-1">
                      <div
                        className="w-7 h-7 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--accent-border)] flex items-center justify-center flex-shrink-0 mt-0.5"
                        title="Learnly AI Socratic Tutor"
                      >
                        <Sparkles size={14} />
                      </div>
                      <div className="flex-1 min-w-0 text-[14px] leading-relaxed text-[var(--text)] overflow-x-auto">
                        <FormattedMessage content={msg.content} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Socratic Typing Indicator */}
            {isTyping && (
              <div className="flex items-start gap-3 w-full py-1 animate-fade-in">
                <div className="w-7 h-7 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--accent-border)] flex items-center justify-center flex-shrink-0">
                  <Sparkles size={14} />
                </div>
                <div className="flex items-center gap-1.5 py-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>
      </div>

      {/* Floating Scroll to Bottom button */}
      {showScrollBottom && (
        <button
          onClick={() => scrollToBottom('smooth')}
          className="absolute bottom-24 right-4 sm:right-8 p-2 rounded-full bg-[var(--panel-bg)] border border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)] shadow-lg transition-all z-20 focus-visible:outline-none"
          title="Scroll to bottom"
          aria-label="Scroll to bottom"
        >
          <ArrowDown size={16} />
        </button>
      )}

      {/* Static Fixed Bottom Composer: perfectly anchored and motionless on mobile & laptop */}
      <div className="border-t border-[var(--border)] bg-[var(--panel-bg)]/95 backdrop-blur-md px-3 sm:px-6 pt-2.5 sm:pt-3 z-20 flex-shrink-0 safe-pb touch-manipulation">
        <div className="max-w-3xl mx-auto w-full">
          <div className="rounded-xl sm:rounded-2xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--accent-border)] focus-within:border-[var(--accent)] focus-within:ring-2 focus-within:ring-[var(--accent)]/15 transition-all p-1 sm:p-1.5 flex items-center gap-2 shadow-xs">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Ask Learnly anything about ${topicData?.name || 'this topic'}...`}
              rows={1}
              className="flex-1 bg-transparent border-0 outline-none px-2.5 sm:px-3 py-1.5 sm:py-2 text-[13px] sm:text-[14px] text-[var(--text)] placeholder-[var(--muted)] resize-none min-h-[36px] sm:min-h-[38px] max-h-32 font-sans focus:ring-0 leading-normal"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isTyping}
              className={`h-9 px-3 sm:px-3.5 rounded-lg sm:rounded-xl btn btn-primary flex-shrink-0 flex items-center gap-1.5 font-medium shadow-sm transition-all ${
                !input.trim() || isTyping
                  ? 'opacity-40 cursor-not-allowed'
                  : 'hover:scale-[1.02] active:scale-[0.98]'
              }`}
              title="Send message (Enter)"
              aria-label="Send message"
            >
              <Send size={14} />
              <span className="hidden sm:inline text-[13px]">Send</span>
            </button>
          </div>

          {/* Desktop Keyboard & Hint */}
          <div className="hidden sm:flex items-center justify-between text-[11px] text-[var(--muted)] px-2 pt-1.5">
            <span className="flex items-center gap-1">
              <Sparkles size={11} className="text-[var(--accent)]" />
              Socratic learning guide • Ask questions, explore concepts
            </span>
            <span>
              Press <kbd className="px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)] text-[10px] font-mono">Enter ↵</kbd> to send, <kbd className="px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)] text-[10px] font-mono">Shift + Enter</kbd> for new line
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearnView;
