import React, { useState, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  BookOpen,
  Bookmark,
  Code2,
  Calendar,
  Layers,
  Edit3
} from 'lucide-react';
import { BlockMath } from 'react-katex';
import CodeBlock from '../common/CodeBlock';
import { getStorage, setStorage } from '../../utils/storage';

const RightDrawer = ({
  isOpen = false,
  onClose,
  isMobile = false,
  subjectData,
  topicData,
  activeSubtopicName,
  aiKnowledgeData
}) => {
  const [activeTab, setActiveTab] = useState('reference');
  const [copied, setCopied] = useState(false);

  const topicId = topicData?.id || 'default-topic';
  const notesStorageKey = `learnly_notes_${topicId}`;
  const [notes, setNotes] = useState(() => getStorage(notesStorageKey, ''));

  useEffect(() => {
    setNotes(getStorage(notesStorageKey, ''));
  }, [notesStorageKey]);

  const handleNotesChange = (val) => {
    setNotes(val);
    setStorage(notesStorageKey, val);
  };

  if (!isOpen) return null;

  const subtopics = topicData?.subtopics || [];
  const currentSubtopic =
    subtopics.find(s => s.name === activeSubtopicName) ||
    subtopics[0] ||
    {};

  const referenceType = subjectData?.referenceType || 'formula';

  const aiSheet = aiKnowledgeData?.formula_cheat_sheet;
  const aiTerms = aiKnowledgeData?.key_terms;
  const aiTimeline = aiKnowledgeData?.timeline;
  const aiCode = aiKnowledgeData?.code_snippet;
  const aiTakeaways = aiKnowledgeData?.key_takeaways;

  const takeaways =
    (aiTakeaways && aiTakeaways.length > 0)
      ? aiTakeaways
      : (currentSubtopic.takeaways || topicData?.takeaways || [
          'Review the core definition and master step-by-step applications.',
          'Practice active recall through problems and quizzes.'
        ]);

  const handleCopyFormula = (text) => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {/* Mobile/Tablet Backdrop (below 1280px) */}
      <div
        className="xl:hidden fixed inset-0 z-40 bg-[var(--backdrop-color)] backdrop-blur-sm animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed xl:static inset-y-0 right-0 z-40 flex flex-col bg-[var(--panel-bg)] border-l border-[var(--border)] transition-all duration-200 ease-in-out h-full overflow-hidden ${
          'w-full sm:w-[380px] xl:w-[340px] xl:min-w-[340px] xl:max-w-[340px] shadow-2xl xl:shadow-none'
        }`}
        aria-label="Knowledge & Notes Drawer"
      >
        {/* Drawer Header (56px) */}
        <div className="h-14 min-h-[56px] flex items-center justify-between px-4 border-b border-[var(--border)] flex-shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center flex-shrink-0">
              <BookOpen size={14} />
            </div>
            <div className="min-w-0">
              <h2 className="text-[13px] font-semibold text-[var(--text)] truncate">
                {topicData?.name || 'Knowledge Reference'}
              </h2>
              <span className="text-[11px] text-[var(--muted)] truncate block leading-none">
                {subjectData?.name || 'Subject Reference'}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors focus-visible:outline-none"
            title="Close Drawer (Esc)"
            aria-label="Close Drawer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-[var(--border)] px-3 bg-[var(--surface)] flex-shrink-0">
          <button
            onClick={() => setActiveTab('reference')}
            className={`py-2.5 px-3 text-[12px] font-medium border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'reference'
                ? 'border-[var(--accent)] text-[var(--accent)] font-semibold'
                : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <Layers size={13} />
            <span>Reference</span>
          </button>

          <button
            onClick={() => setActiveTab('takeaways')}
            className={`py-2.5 px-3 text-[12px] font-medium border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'takeaways'
                ? 'border-[var(--accent)] text-[var(--accent)] font-semibold'
                : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <Bookmark size={13} />
            <span>Takeaways</span>
          </button>

          <button
            onClick={() => setActiveTab('notes')}
            className={`py-2.5 px-3 text-[12px] font-medium border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'notes'
                ? 'border-[var(--accent)] text-[var(--accent)] font-semibold'
                : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <Edit3 size={13} />
            <span>Notes</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
          {/* TAB 1: REFERENCE */}
          {activeTab === 'reference' && (
            <div className="space-y-4 animate-fade-in">
              {/* Type A: Formulas & Equations */}
              {referenceType === 'formula' && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-semibold text-[var(--muted)] tracking-wider">
                        {aiSheet?.title || currentSubtopic.name || 'Formula Cheat Sheet'}
                      </span>
                      <button
                        onClick={() => handleCopyFormula(aiSheet?.formula || currentSubtopic.formula)}
                        className="flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] hover:underline"
                        title="Copy formula"
                      >
                        {copied ? <Check size={12} className="text-[var(--success)]" /> : <Copy size={12} />}
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>

                    <div className="p-3 bg-[var(--card-bg)] rounded-lg border border-[var(--border)] text-center overflow-x-auto scrollbar-thin">
                      <BlockMath math={aiSheet?.formula || currentSubtopic.formula || 'A = P(1 + R/100)^n'} />
                    </div>
                  </div>

                  {/* Variables & Meanings as a clean 2-column table */}
                  {((aiSheet?.variables && aiSheet.variables.length > 0) || (currentSubtopic.variables && currentSubtopic.variables.length > 0)) && (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                      <h3 className="text-[11px] font-semibold text-[var(--muted)] tracking-wider mb-2.5">
                        Variables & Meanings
                      </h3>
                      <div className="divide-y divide-[var(--border)] border border-[var(--border)] rounded-lg overflow-hidden bg-[var(--card-bg)]">
                        {(aiSheet?.variables || currentSubtopic.variables).map((v, idx) => {
                          const sym = typeof v === 'object' ? v.sym : String(v).split(':')[0];
                          const desc = typeof v === 'object' ? v.desc : String(v).split(':')[1] || '';
                          return (
                            <div key={idx} className="flex items-center p-2 text-[12px]">
                              <div className="w-20 font-mono text-[var(--accent-text)] font-semibold flex-shrink-0">
                                {sym}
                              </div>
                              <div className="text-[var(--muted)] flex-1 min-w-0">
                                {desc}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Type B: Code Snippets (Computer Science) */}
              {referenceType === 'code' && (
                <div className="space-y-3">
                  <span className="text-[11px] font-semibold text-[var(--muted)] tracking-wider flex items-center gap-1.5">
                    <Code2 size={13} className="text-[var(--accent)]" />
                    Syntax & Implementation
                  </span>

                  <CodeBlock
                    code={aiCode?.code || currentSubtopic.code || 'def solve():\n    pass'}
                    language={aiCode?.language || currentSubtopic.language || 'python'}
                    title={aiCode?.title || currentSubtopic.name}
                  />

                  {(aiCode?.explanation || currentSubtopic.explanation) && (
                    <div className="p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[12px] text-[var(--muted)] leading-relaxed">
                      {aiCode?.explanation || currentSubtopic.explanation}
                    </div>
                  )}
                </div>
              )}

              {/* Type C: Timelines (History) */}
              {referenceType === 'timeline' && (
                <div className="space-y-3">
                  <span className="text-[11px] font-semibold text-[var(--muted)] tracking-wider flex items-center gap-1.5">
                    <Calendar size={13} className="text-[var(--accent)]" />
                    Historical Timeline
                  </span>

                  <div className="relative pl-4 border-l-2 border-[var(--accent-border)] space-y-3 my-2">
                    {(aiTimeline || currentSubtopic.timeline || []).map((t, idx) => (
                      <div key={idx} className="relative text-[12px]">
                        <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-[var(--accent)] ring-4 ring-[var(--panel-bg)]" />
                        <span className="font-semibold text-[var(--text)] block">{t.year}</span>
                        <span className="text-[var(--muted)] leading-relaxed block">{t.event}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Type D: Key Terms & Definitions */}
              {referenceType === 'terms' && (
                <div className="space-y-3">
                  <span className="text-[11px] font-semibold text-[var(--muted)] tracking-wider flex items-center gap-1.5">
                    <BookOpen size={13} className="text-[var(--accent)]" />
                    Key Terminology
                  </span>

                  <div className="space-y-2">
                    {(aiTerms || currentSubtopic.terms || []).map((termObj, idx) => (
                      <div key={idx} className="p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] space-y-1">
                        <span className="font-semibold text-[13px] text-[var(--text)] flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                          {termObj.term}
                        </span>
                        <p className="text-[12px] text-[var(--muted)] leading-relaxed">
                          {termObj.definition}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: TAKEAWAYS */}
          {activeTab === 'takeaways' && (
            <div className="space-y-3 animate-fade-in">
              <span className="text-[11px] font-semibold text-[var(--muted)] tracking-wider block">
                Key Takeaways
              </span>
              <div className="space-y-2">
                {takeaways.map((point, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)]"
                  >
                    <span className="w-5 h-5 rounded-md bg-[var(--accent-subtle)] text-[var(--accent)] text-[11px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="text-[13px] text-[var(--text)] leading-relaxed">
                      {point}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: NOTES */}
          {activeTab === 'notes' && (
            <div className="h-full flex flex-col space-y-2 animate-fade-in">
              <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                <span>Personal topic notes</span>
                <span className="text-[10px] text-[var(--success)] font-medium">Auto-saved</span>
              </div>
              <textarea
                value={notes}
                onChange={(e) => handleNotesChange(e.target.value)}
                placeholder="Write your study notes, formulas, or reminders here..."
                className="w-full flex-1 min-h-[300px] p-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[13px] text-[var(--text)] leading-relaxed resize-none focus:outline-none focus:border-[var(--accent)] font-sans"
              />
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default RightDrawer;
