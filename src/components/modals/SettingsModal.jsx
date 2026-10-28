import React, { useState } from 'react';
import {
  X,
  Zap,
  Sparkles,
  Key,
  ShieldCheck,
  Eye,
  EyeOff,
  Check,
  User,
  Sliders
} from 'lucide-react';
import { GROQ_MODELS, GEMINI_MODELS } from '../../lib/api/llm';

const PROVIDERS = {
  groq: {
    id: 'groq',
    name: 'Groq Cloud',
    badge: 'Ultra-Fast LPU (Recommended)',
    icon: Zap,
    keyProp: 'groqKey',
    modelProp: 'groqModel',
    keyLabel: 'Groq API Key',
    placeholder: 'gsk_...',
    defaultModel: 'qwen/qwen3.8-27b',
    helpText: 'Ultra-fast inference via Groq LPUs. Free API keys at console.groq.com/keys.',
    models: GROQ_MODELS.map(m => ({ id: m, name: m }))
  },
  gemini: {
    id: 'gemini',
    name: 'Google Gemini',
    badge: 'Flash Lite Models',
    icon: Sparkles,
    keyProp: 'geminiKey',
    modelProp: 'geminiModel',
    keyLabel: 'Gemini API Key',
    placeholder: 'AIzaSy...',
    defaultModel: 'gemini-2.5-flash-lite',
    helpText: 'Google Gemini Flash-Lite models. Get keys at aistudio.google.com/apikey.',
    models: GEMINI_MODELS.map(m => ({ id: m, name: m }))
  }
};

const SettingsModal = ({
  isOpen = false,
  onClose,
  llmConfig = {},
  setLlmConfig,
  profile = {},
  setProfile
}) => {
  const [tempConfig, setTempConfig] = useState(() => ({
    provider: 'groq',
    groqModel: 'qwen/qwen3.8-27b',
    groqKey: '',
    geminiModel: 'gemini-2.5-flash-lite',
    geminiKey: '',
    ...llmConfig
  }));

  const [tempProfile, setTempProfile] = useState(() => ({
    student_name: 'Alex',
    grade_level: 'Class 8',
    ...profile
  }));

  const [showKey, setShowKey] = useState(false);

  if (!isOpen) return null;

  const activeProvider = PROVIDERS[tempConfig.provider] || PROVIDERS.groq;
  const currentKey = tempConfig[activeProvider.keyProp] || '';
  const currentModel = tempConfig[activeProvider.modelProp] || activeProvider.defaultModel;

  // Check if env variable key is present
  const envGroq = typeof import.meta !== 'undefined' && import.meta.env?.VITE_GROQ_API_KEY;
  const envGemini = typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY;
  const hasEnvKey = tempConfig.provider === 'groq' ? Boolean(envGroq) : Boolean(envGemini);

  const handleSave = () => {
    if (setLlmConfig) setLlmConfig(tempConfig);
    if (setProfile) setProfile(tempProfile);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--backdrop-color)] backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] bg-[var(--panel-bg)] border border-[var(--panel-border)] rounded-2xl flex flex-col shadow-[var(--modal-shadow)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--panel-border)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] flex items-center justify-center font-bold">
              ⚙️
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-[var(--text-main)]">
                Platform Settings
              </h2>
              <p className="text-[12px] text-[var(--text-muted)]">
                Configure your LLM provider, API keys, and student profile.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--surface-hover)] transition-colors"
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 scrollbar-thin">
          {/* Provider Selection (Groq vs Gemini) */}
          <div className="space-y-2">
            <label className="text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
              LLM Provider
            </label>
            <div className="grid grid-cols-2 gap-3">
              {Object.values(PROVIDERS).map((p) => {
                const Icon = p.icon;
                const isSelected = tempConfig.provider === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setTempConfig(prev => ({ ...prev, provider: p.id }))}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col gap-1.5 ${
                      isSelected
                        ? 'border-[var(--accent)] bg-[var(--accent-subtle)] ring-1 ring-[var(--accent)]'
                        : 'border-[var(--panel-border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-2">
                        <Icon size={16} className={isSelected ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'} />
                        <span className="text-[13px] font-semibold text-[var(--text-main)]">{p.name}</span>
                      </div>
                      {isSelected && <Check size={14} className="text-[var(--accent)]" />}
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)]">{p.badge}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Model Selector */}
          <div className="space-y-2">
            <label className="text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1.5">
              <Sliders size={13} className="text-[var(--accent)]" />
              Model Architecture
            </label>
            <select
              value={currentModel}
              onChange={(e) =>
                setTempConfig(prev => ({
                  ...prev,
                  [activeProvider.modelProp]: e.target.value
                }))
              }
              className="select-box"
            >
              {activeProvider.models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* API Key */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1.5">
                <Key size={13} className="text-[var(--accent)]" />
                {activeProvider.keyLabel}
              </label>
              {hasEnvKey && (
                <span className="text-[11px] font-medium text-[var(--success)] flex items-center gap-1">
                  <ShieldCheck size={12} /> Detected from environment
                </span>
              )}
            </div>

            <div className="relative flex items-center">
              <input
                type={showKey ? 'text' : 'password'}
                value={currentKey}
                onChange={(e) =>
                  setTempConfig(prev => ({
                    ...prev,
                    [activeProvider.keyProp]: e.target.value
                  }))
                }
                placeholder={hasEnvKey ? 'Using key from environment (or override here)' : activeProvider.placeholder}
                className="input-text pr-10 font-mono text-[12px]"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 text-[var(--text-muted)] hover:text-[var(--text-main)]"
                title={showKey ? 'Hide key' : 'Show key'}
              >
                {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              {activeProvider.helpText}
            </p>
          </div>

          {/* Student Profile Info */}
          <div className="space-y-2 pt-2 border-t border-[var(--panel-border)]">
            <label className="text-[12px] font-semibold text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-1.5">
              <User size={13} className="text-[var(--accent)]" />
              Student Profile
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[11px] text-[var(--text-muted)] mb-1 block">Student Name</span>
                <input
                  type="text"
                  value={tempProfile.student_name || ''}
                  onChange={(e) => setTempProfile(prev => ({ ...prev, student_name: e.target.value }))}
                  placeholder="e.g. Alex"
                  className="input-text"
                />
              </div>
              <div>
                <span className="text-[11px] text-[var(--text-muted)] mb-1 block">Default Grade / Class</span>
                <input
                  type="text"
                  value={tempProfile.grade_level || ''}
                  onChange={(e) => setTempProfile(prev => ({ ...prev, grade_level: e.target.value }))}
                  placeholder="e.g. Class 8"
                  className="input-text"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[var(--panel-border)] bg-[var(--surface)] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="btn btn-primary"
          >
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
