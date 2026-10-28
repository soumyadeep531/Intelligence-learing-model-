import React, { useState, useEffect } from 'react';
import { Lightbulb, Binary, X, Sparkles, Copy, Check, BookMarked } from 'lucide-react';
import { BlockMath } from 'react-katex';
import { getTopicData } from '../utils/topicsData';

const parseVariable = (str) => {
  if (typeof str !== 'string') return { sym: '•', desc: String(str) };
  const clean = str.replace(/^[•\-\*]\s*/, '').trim();
  const matchColon = clean.match(/^([a-zA-Z0-9_\^\\,\sπ°₀₁₂\(\)\/\+\-]+)\s*[:=\-]\s*(.+)$/);
  if (matchColon) {
    return { sym: matchColon[1].trim(), desc: matchColon[2].trim() };
  }
  const matchParen = clean.match(/^([a-zA-Z0-9_\^\\,\sπ°₀₁₂\/\+\-]+)\s*\((.+)\)$/);
  if (matchParen) {
    return { sym: matchParen[1].trim(), desc: matchParen[2].trim() };
  }
  return { sym: 'Var', desc: clean };
};

const RightPanel = ({ 
  knowledgePanel, 
  activeTopic = 'Compounding Interest', 
  activeSubtopic,
  onSelectSubtopic,
  onClose 
}) => {
  const topicData = getTopicData(activeTopic);
  const subtopics = topicData.subtopics || [];

  // Find index of current subtopic
  const getSubtopicIndex = () => {
    if (!activeSubtopic) return 0;
    const idx = subtopics.findIndex(s => s.name === activeSubtopic || s.id === activeSubtopic);
    return idx >= 0 ? idx : 0;
  };

  const [selectedSubtopicIndex, setSelectedSubtopicIndex] = useState(getSubtopicIndex);
  const [useAiFormula, setUseAiFormula] = useState(false);
  const [copied, setCopied] = useState(false);

  // Keep selected subtopic synced when activeTopic or activeSubtopic prop changes
  useEffect(() => {
    const idx = getSubtopicIndex();
    setSelectedSubtopicIndex(idx);
    setUseAiFormula(false);
  }, [activeTopic, activeSubtopic]);

  const currentSubtopic = subtopics[selectedSubtopicIndex] || subtopics[0] || {
    name: activeTopic,
    formula: 'ax + b = c',
    variables: [],
    takeaways: []
  };

  const aiSheet = knowledgePanel?.formula_cheat_sheet;
  const hasAiFormula = Boolean(aiSheet && aiSheet.formula);
  const aiFormulaStr = hasAiFormula ? aiSheet.formula.trim().replace(/^(\$\$|\$)/, '').replace(/(\$\$|\$)$/, '').trim() : '';
  const isAiSentence = aiFormulaStr.split(/\s+/).length > 3 && !aiFormulaStr.includes('=') && !aiFormulaStr.includes('\\') && !aiFormulaStr.includes('^');

  const formulaToDisplay = (useAiFormula && hasAiFormula && !isAiSentence) 
    ? aiFormulaStr 
    : currentSubtopic.formula;

  const variablesToDisplay = (useAiFormula && hasAiFormula && aiSheet.variables && aiSheet.variables.length > 0)
    ? aiSheet.variables.map(parseVariable)
    : (currentSubtopic.variables && currentSubtopic.variables.length > 0)
      ? currentSubtopic.variables
      : (aiSheet?.variables ? aiSheet.variables.map(parseVariable) : []);

  const handleSubtopicClick = (index, subtopic) => {
    setSelectedSubtopicIndex(index);
    setUseAiFormula(false);
    if (onSelectSubtopic) {
      onSelectSubtopic(subtopic.name);
    }
  };

  const handleCopyFormula = () => {
    if (formulaToDisplay) {
      navigator.clipboard?.writeText(formulaToDisplay);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    padding: '1rem',
    gap: '1rem',
    borderLeft: '1px solid var(--panel-border)',
    background: 'var(--panel-bg)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    width: '100%',
    flexShrink: 0,
    overflowY: 'auto'
  };

  const cardStyle = {
    background: 'var(--card-bg)',
    border: '1px solid var(--panel-border)',
    borderRadius: '16px',
    padding: '1.15rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)'
  };

  const titleStyle = {
    fontSize: '0.82rem',
    fontWeight: '700',
    color: 'var(--accent)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    textTransform: 'uppercase',
    letterSpacing: '0.06em'
  };

  return (
    <div style={containerStyle}>
      {/* Panel Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BookMarked size={18} color="var(--accent)" />
          <div>
            <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>Knowledge & Formulas</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{topicData.title}</div>
          </div>
        </div>
        {onClose && (
          <button 
            className="btn" 
            onClick={onClose} 
            title="Close Panel"
            style={{ padding: '0.4rem', borderRadius: '8px' }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* SUBTOPICS / FORMULA SELECTOR CARD */}
      <div style={{
        ...cardStyle,
        background: 'var(--formula-card-bg)',
        border: '1px solid rgba(99, 102, 241, 0.25)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.15)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={titleStyle}>
            <Binary size={16} /> Formula Cheat Sheet
          </div>
          <span style={{ 
            fontSize: '0.7rem', 
            color: 'var(--accent)', 
            background: 'rgba(99, 102, 241, 0.12)', 
            padding: '0.15rem 0.5rem', 
            borderRadius: '12px',
            fontWeight: 600
          }}>
            {currentSubtopic.name}
          </span>
        </div>

        {/* Subtopic Pills Switcher */}
        {subtopics.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: '600' }}>
              Select Subtopic / Formula:
            </div>
            <div style={{ 
              display: 'flex', 
              gap: '0.4rem', 
              overflowX: 'auto', 
              paddingBottom: '0.35rem',
              scrollbarWidth: 'thin'
            }}>
              {subtopics.map((sub, i) => {
                const isSelected = !useAiFormula && selectedSubtopicIndex === i;
                return (
                  <button
                    key={sub.id || i}
                    onClick={() => handleSubtopicClick(i, sub)}
                    style={{
                      background: isSelected ? 'var(--gradient-primary)' : 'rgba(255, 255, 255, 0.05)',
                      border: isSelected ? 'none' : '1px solid var(--panel-border)',
                      color: isSelected ? '#fff' : 'var(--text-muted)',
                      fontSize: '0.73rem',
                      padding: '0.3rem 0.65rem',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      fontWeight: isSelected ? '600' : '400',
                      whiteSpace: 'nowrap',
                      transition: 'all 0.15s ease',
                      flexShrink: 0
                    }}
                    title={sub.name}
                  >
                    {sub.name}
                  </button>
                );
              })}

              {/* AI Dynamic Formula Pill if provided by LLM */}
              {hasAiFormula && !isAiSentence && (
                <button
                  onClick={() => setUseAiFormula(true)}
                  style={{
                    background: useAiFormula ? 'var(--gradient-primary)' : 'rgba(99, 102, 241, 0.1)',
                    border: useAiFormula ? 'none' : '1px dashed var(--accent)',
                    color: useAiFormula ? '#fff' : 'var(--accent)',
                    fontSize: '0.73rem',
                    padding: '0.3rem 0.65rem',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontWeight: '600',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    flexShrink: 0
                  }}
                  title="AI Generated Contextual Formula"
                >
                  <Sparkles size={12} /> AI Formula
                </button>
              )}
            </div>
          </div>
        )}

        {/* AI Definition Note if conversational concept returned */}
        {hasAiFormula && isAiSentence && (
          <div style={{
            background: 'rgba(99, 102, 241, 0.08)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            borderRadius: '10px',
            padding: '0.65rem 0.75rem',
            fontSize: '0.82rem',
            lineHeight: '1.45',
            color: 'var(--text-main)'
          }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--accent)', fontWeight: '700', marginBottom: '0.2rem', textTransform: 'uppercase' }}>
              ✦ Key Definition
            </div>
            {aiFormulaStr}
          </div>
        )}

        {/* Formula Display Box */}
        <div style={{
          background: 'var(--formula-box-bg)',
          border: '1px solid rgba(99, 102, 241, 0.35)',
          boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.2), 0 4px 15px rgba(99, 102, 241, 0.12)',
          borderRadius: '12px',
          padding: '0.9rem 0.75rem',
          minHeight: '72px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          overflowX: 'auto',
          position: 'relative'
        }}>
          <button
            onClick={handleCopyFormula}
            title="Copy Formula LaTeX"
            style={{
              position: 'absolute',
              top: '6px',
              right: '6px',
              background: 'rgba(0, 0, 0, 0.25)',
              border: '1px solid var(--panel-border)',
              borderRadius: '6px',
              padding: '0.25rem 0.4rem',
              color: copied ? 'var(--success, #10b981)' : 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              fontSize: '0.68rem'
            }}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <div style={{ fontSize: '1.15rem', color: 'var(--text-main)', maxWidth: '100%', marginTop: '0.25rem' }}>
            {formulaToDisplay ? (
              <BlockMath math={formulaToDisplay} />
            ) : (
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Formula ready for {currentSubtopic.name}</span>
            )}
          </div>
        </div>

        {/* Variables Breakdown */}
        <div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600', marginBottom: '0.4rem' }}>
            Variables & Meaning ({currentSubtopic.name})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            {variablesToDisplay.map((v, i) => (
              <div 
                key={i} 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.35rem 0.6rem',
                  background: 'var(--chip-bg)',
                  border: '1px solid var(--panel-border)',
                  borderRadius: '8px'
                }}
              >
                <span style={{
                  fontFamily: 'monospace',
                  fontWeight: '700',
                  fontSize: '0.78rem',
                  color: 'var(--accent)',
                  background: 'rgba(99, 102, 241, 0.15)',
                  padding: '0.12rem 0.4rem',
                  borderRadius: '5px',
                  border: '1px solid rgba(99, 102, 241, 0.25)',
                  flexShrink: 0
                }}>
                  {v.sym}
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-main)', lineHeight: '1.3' }}>
                  {v.desc}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* KEY TAKEAWAYS CARD */}
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={titleStyle}>
            <Lightbulb size={16} /> Key Takeaways
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: '500' }}>
            {currentSubtopic.name}
          </span>
        </div>

        {/* Subtopic Core Takeaways */}
        {currentSubtopic.takeaways && currentSubtopic.takeaways.length > 0 && (
          <ul style={{ listStyle: 'none', fontSize: '0.82rem', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '0.6rem', margin: 0, padding: 0 }}>
            {currentSubtopic.takeaways.map((t, i) => (
              <li key={i} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', lineHeight: '1.4' }}>
                <span style={{ color: 'var(--accent)', flexShrink: 0, marginTop: '2px', fontSize: '0.85rem' }}>✦</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        )}

        {/* AI Dynamic Takeaways if available */}
        {knowledgePanel?.key_takeaways && knowledgePanel.key_takeaways.length > 0 && (
          <div style={{
            marginTop: '0.35rem',
            paddingTop: '0.65rem',
            borderTop: '1px solid var(--panel-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.45rem'
          }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.35rem', textTransform: 'uppercase' }}>
              <Sparkles size={12} /> AI Live Insights:
            </div>
            <ul style={{ listStyle: 'none', fontSize: '0.8rem', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '0.45rem', margin: 0, padding: 0 }}>
              {knowledgePanel.key_takeaways.map((t, i) => (
                <li key={i} style={{ display: 'flex', gap: '0.45rem', alignItems: 'flex-start', lineHeight: '1.35', background: 'rgba(99, 102, 241, 0.06)', padding: '0.35rem 0.5rem', borderRadius: '6px' }}>
                  <span style={{ color: 'var(--accent)', flexShrink: 0, marginTop: '1px' }}>•</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default RightPanel;
