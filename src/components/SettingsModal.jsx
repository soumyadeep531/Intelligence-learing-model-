import React, { useState } from 'react';
import { X, Key, User, Book, Sparkles, Check, ShieldCheck, Eye, EyeOff, Zap } from 'lucide-react';

const PROVIDERS_DATA = {
  groq: {
    id: 'groq',
    name: 'Groq Cloud',
    badge: 'Ultra-Fast LPU (Recommended)',
    icon: Zap,
    keyProp: 'groqKey',
    modelProp: 'groqModel',
    keyLabel: 'Groq API Key(s)',
    keyPlaceholder: 'gsk_... (Separate multiple keys with commas)',
    defaultModel: 'qwen/qwen3.8-27b',
    note: '⚡ Ultra-fast LPU inference. Free keys from console.groq.com/keys. Supports multiple keys separated by commas for failover.',
    models: [
      { id: 'qwen/qwen3.8-27b', name: 'Qwen 3.8 27B (Default - Multimodal & Reasoning)' },
      { id: 'meta-llama/llama-prompt-guard-2-22m', name: 'Llama Prompt Guard 2 22M (Free Tier)' },
      { id: 'meta-llama/llama-prompt-guard-2-86m', name: 'Llama Prompt Guard 2 86M (Free Tier)' },
      { id: 'openai/gpt-oss-120b', name: 'GPT-OSS 120B (Preview Flagship)' },
      { id: 'openai/gpt-oss-20b', name: 'GPT-OSS 20B (Preview Lightning)' }
    ]
  },
  gemini: {
    id: 'gemini',
    name: 'Google Gemini',
    badge: 'High RPM Flash Lite',
    icon: Sparkles,
    keyProp: 'geminiKey',
    modelProp: 'geminiModel',
    keyLabel: 'Gemini API Key(s)',
    keyPlaceholder: 'AIzaSy... (Separate multiple keys with commas)',
    defaultModel: 'gemini-2.5-flash-lite',
    note: '⚡ Ultra-fast Flash-Lite models with high rate limits for rapid tutoring prompts.',
    models: [
      { id: 'gemini-2.5-flash-lite', name: 'Gemini 2.5 Flash Lite' },
      { id: 'gemini-3.1-flash-lite', name: 'Gemini 3.1 Flash Lite' },
      { id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash Lite' }
    ]
  }
};

const SettingsModal = ({ isOpen, onClose, llmConfig, setLlmConfig, profile, setProfile, apiKey, setApiKey }) => {
  const currentConfig = llmConfig || {
    provider: 'groq',
    groqModel: 'qwen/qwen3.8-27b',
    groqKey: '',
    geminiModel: 'gemini-2.5-flash-lite',
    geminiKey: apiKey || ''
  };

  const [tempConfig, setTempConfig] = useState(currentConfig);
  const [tempProfile, setTempProfile] = useState(profile);
  const [showKey, setShowKey] = useState(false);

  if (!isOpen) return null;

  const activeProvider = PROVIDERS_DATA[tempConfig.provider] || PROVIDERS_DATA.groq;
  const currentKey = tempConfig[activeProvider.keyProp] || '';
  const currentModel = activeProvider.models.some(m => m.id === tempConfig[activeProvider.modelProp])
    ? tempConfig[activeProvider.modelProp]
    : activeProvider.defaultModel;

  const handleSave = () => {
    if (setLlmConfig) setLlmConfig(tempConfig);
    if (setApiKey && tempConfig.geminiKey !== undefined) setApiKey(tempConfig.geminiKey);
    setProfile(tempProfile);
    onClose();
  };

  const overlayStyle = {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    background: 'var(--backdrop-color, rgba(0,0,0,0.5))', backdropFilter: 'blur(8px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 100, padding: '1rem'
  };

  const modalStyle = {
    background: 'var(--panel-bg, #fff)', border: '1px solid var(--panel-border, #eee)',
    borderRadius: '24px', width: '100%', maxWidth: '540px', maxHeight: '90vh',
    overflowY: 'auto', padding: '1.75rem', display: 'flex', flexDirection: 'column',
    gap: '1.25rem', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)',
    color: 'var(--text-main, #000)'
  };

  const inputGroupStyle = { display: 'flex', flexDirection: 'column', gap: '0.4rem' };

  const labelStyle = {
    fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-muted, #666)',
    display: 'flex', alignItems: 'center', gap: '0.5rem',
    textTransform: 'uppercase', letterSpacing: '0.04em'
  };

  const inputStyle = {
    width: '100%', padding: '0.75rem 1rem', borderRadius: '10px',
    background: 'var(--input-bg, #f9f9f9)', border: '1px solid var(--panel-border, #ddd)',
    color: 'var(--text-main, #000)', fontFamily: 'inherit', fontSize: '0.9rem',
    outline: 'none', boxSizing: 'border-box'
  };

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: '700', margin: 0 }}>Tutor & Model Settings</h2>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted, #666)', marginTop: '0.2rem' }}>Configure learner profile and AI backend engine</div>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted, #666)', cursor: 'pointer', padding: '0.25rem' }}>
            <X size={20} />
          </button>
        </div>

        <div style={inputGroupStyle}>
          <label style={labelStyle}><User size={15} /> Student Name</label>
          <input 
            type="text" style={inputStyle} value={tempProfile?.student_name || ''}
            onChange={e => setTempProfile({...tempProfile, student_name: e.target.value})}
            placeholder="e.g. Alex"
          />
        </div>

        <div style={inputGroupStyle}>
          <label style={labelStyle}><Book size={15} /> Grade Level</label>
          <input 
            type="text" style={{ ...inputStyle, opacity: 0.7, cursor: 'not-allowed' }} 
            value={tempProfile?.grade_level || 'Grade 8'} disabled title="Locked to Class 8 Math curriculum"
          />
        </div>

        <div style={inputGroupStyle}>
          <label style={labelStyle}>Difficulty Level</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['Beginner', 'Intermediate', 'Advanced'].map(diff => (
              <button 
                key={diff} type="button" className="btn"
                style={{ 
                  flex: 1, justifyContent: 'center', cursor: 'pointer',
                  background: tempProfile?.difficulty === diff ? 'rgba(99,102,241,0.2)' : 'var(--chip-bg, #eee)',
                  borderColor: tempProfile?.difficulty === diff ? 'var(--accent, #6366f1)' : 'var(--panel-border, #ddd)',
                  color: tempProfile?.difficulty === diff ? 'var(--text-main, #000)' : 'var(--text-muted, #666)',
                  fontSize: '0.82rem', padding: '0.5rem', borderRadius: '8px', borderStyle: 'solid', borderWidth: '1px'
                }}
                onClick={() => setTempProfile({...tempProfile, difficulty: diff})}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        <div style={inputGroupStyle}>
          <label style={labelStyle}>AI Model Engine</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.75rem' }}>
            {Object.values(PROVIDERS_DATA).map(p => {
              const Icon = p.icon;
              const isSelected = tempConfig.provider === p.id;
              return (
                <div
                  key={p.id} onClick={() => setTempConfig({ ...tempConfig, provider: p.id })}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                    padding: '0.75rem 1rem', borderRadius: '12px', cursor: 'pointer',
                    background: isSelected ? 'rgba(99, 102, 241, 0.15)' : 'var(--chip-bg, #f5f5f5)',
                    border: `1.5px solid ${isSelected ? 'var(--accent, #6366f1)' : 'var(--panel-border, #ddd)'}`,
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '8px',
                    background: isSelected ? 'var(--accent, #6366f1)' : 'rgba(0, 0, 0, 0.08)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: isSelected ? '#fff' : '#666'
                  }}>
                    <Icon size={16} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>{p.name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted, #666)' }}>{p.badge}</div>
                  </div>
                  {isSelected && <Check size={16} color="var(--accent, #6366f1)" />}
                </div>
              );
            })}
          </div>
        </div>

        <div style={{
          background: 'rgba(99, 102, 241, 0.05)', border: '1px solid rgba(99, 102, 241, 0.2)',
          borderRadius: '12px', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem'
        }}>

          <div style={inputGroupStyle}>
            <label style={labelStyle}><Sparkles size={14} /> Model</label>
            <select
              style={{ ...inputStyle, cursor: 'pointer' }}
              value={currentModel}
              onChange={e => setTempConfig({ ...tempConfig, [activeProvider.modelProp]: e.target.value })}
            >
              {activeProvider.models.map(m => (
                <option key={m.id} value={m.id} style={{ background: 'var(--option-bg, #fff)', color: 'var(--text-main, #000)' }}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div style={inputGroupStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label style={labelStyle}><Key size={14} /> {activeProvider.keyLabel}</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <button
                  type="button" onClick={() => setShowKey(prev => !prev)}
                  style={{
                    background: 'var(--chip-bg, #eee)', border: '1px solid var(--panel-border, #ddd)',
                    color: 'var(--text-main, #333)', cursor: 'pointer', display: 'flex', alignItems: 'center',
                    gap: '0.3rem', fontSize: '0.72rem', padding: '0.25rem 0.5rem', borderRadius: '6px'
                  }}
                  title={showKey ? "Hide API Key" : "Show API Key"}
                >
                  {showKey ? <EyeOff size={13} /> : <Eye size={13} />}
                  <span>{showKey ? "Hide" : "Show"}</span>
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.7rem', color: 'var(--success, #10b981)' }}>
                  <ShieldCheck size={12} /> Circuit Breaker Active
                </div>
              </div>
            </div>
            
            {/* FIXED: Switched textarea to standard input for perfect cross-browser password masking */}
            <input 
              type={showKey ? "text" : "password"}
              style={inputStyle} 
              value={currentKey}
              onChange={e => setTempConfig({ ...tempConfig, [activeProvider.keyProp]: e.target.value })}
              placeholder={activeProvider.keyPlaceholder}
            />
          </div>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted, #666)', lineHeight: '1.4' }}>
            {activeProvider.note}
          </div>
        </div>

        <button 
          className="btn btn-primary" 
          style={{ 
            justifyContent: 'center', padding: '0.85rem', marginTop: '0.5rem', 
            fontSize: '0.95rem', background: 'var(--accent, #6366f1)', color: '#fff', 
            border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '600'
          }} 
          onClick={handleSave}
        >
          Save Configuration
        </button>
      </div>
    </div>
  );
};

export default SettingsModal;