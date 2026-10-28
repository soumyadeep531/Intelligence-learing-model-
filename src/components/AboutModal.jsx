import React from 'react';
import { X, Mail, Sparkles, BookOpen, Brain, Zap, ShieldCheck } from 'lucide-react';
import sudipImg from '../assets/sudip_das.png';

const AboutModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const overlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'var(--backdrop-color, rgba(0, 0, 0, 0.65))',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 110,
    padding: '1rem'
  };

  const modalStyle = {
    background: 'var(--panel-bg, #1a1b26)',
    border: '1px solid var(--panel-border, #2e304b)',
    borderRadius: '24px',
    width: '100%',
    maxWidth: '720px',
    maxHeight: '90vh',
    overflowY: 'auto',
    padding: '1.75rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    color: 'var(--text-main, #fff)',
    position: 'relative'
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={e => e.stopPropagation()}>
        {/* Header with Close */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--panel-border)', paddingBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'var(--gradient-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Sparkles size={18} color="#fff" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: '700', margin: 0 }}>About AI Tutor Project</h2>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Class 8 Adaptive Math Learning Platform</div>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="btn"
            style={{ padding: '0.35rem', borderRadius: '8px' }}
            title="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* 2-Column Compact Layout: Left Profile, Right Project Description */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.25rem',
          alignItems: 'start'
        }}>
          {/* Left Column: Creator Profile */}
          <div style={{
            background: 'var(--card-bg, rgba(255, 255, 255, 0.03))',
            border: '1px solid var(--panel-border)',
            borderRadius: '16px',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '0.85rem'
          }}>
            <div style={{ position: 'relative' }}>
              <img 
                src={sudipImg} 
                alt="Sudip Das" 
                style={{
                  width: '120px',
                  height: '145px',
                  objectFit: 'cover',
                  borderRadius: '16px',
                  border: '2px solid var(--accent, #3e3ee6)',
                  boxShadow: '0 8px 24px rgba(99, 102, 241, 0.25)'
                }}
                onError={(e) => {
                  e.target.src = '/sudip_das.png';
                }}
              />
              <span style={{
                position: 'absolute',
                bottom: '-6px',
                right: '-6px',
                background: 'var(--success, #10b981)',
                color: '#fff',
                fontSize: '0.65rem',
                fontWeight: '700',
                padding: '0.15rem 0.45rem',
                borderRadius: '10px',
                border: '2px solid var(--panel-bg)'
              }}>
                Lead
              </span>
            </div>

            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: '700', margin: '0 0 0.2rem 0' }}>Sudip Das</h3>
              <div style={{ fontSize: '0.78rem', color: 'var(--accent, #6366f1)', fontWeight: '600' }}>
                Creator & Developer
              </div>
            </div>

            {/* Email Box */}
            <a 
              href="mailto:sudipabc555@gmail.com"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.8rem',
                color: 'var(--text-main)',
                textDecoration: 'none',
                background: 'var(--chip-bg, rgba(255, 255, 255, 0.05))',
                border: '1px solid var(--panel-border)',
                padding: '0.45rem 0.75rem',
                borderRadius: '8px',
                wordBreak: 'break-all',
                transition: 'all 0.2s ease',
                width: '100%',
                justifyContent: 'center'
              }}
              title="Send email to Sudip Das"
            >
              <Mail size={14} color="var(--accent)" />
              <span>Sudipabc555@gmail.com</span>
            </a>

            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>
              Specialized in AI application engineering, adaptive education architectures, and interactive STEM learning interfaces.
            </div>
          </div>

          {/* Right Column: Project Overview (Compact & Rich) */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem'
          }}>
            <div style={{
              background: 'rgba(99, 102, 241, 0.06)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
              borderRadius: '14px',
              padding: '1rem'
            }}>
              <div style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Brain size={15} /> Project Mission
              </div>
              <p style={{ fontSize: '0.85rem', lineHeight: '1.5', margin: 0, color: 'var(--text-main)' }}>
                An intelligent Socratic tutor tailored for <strong>Class 8 Mathematics</strong>. Built to transform rote textbook learning into active discovery, step-by-step problem solving, and targeted mastery.
              </p>
            </div>

            {/* Feature Highlights */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.55rem'
            }}>
              <div style={{
                display: 'flex',
                gap: '0.6rem',
                alignItems: 'flex-start',
                padding: '0.6rem 0.75rem',
                background: 'var(--card-bg)',
                border: '1px solid var(--panel-border)',
                borderRadius: '10px'
              }}>
                <Zap size={16} color="#eab308" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>
                  <strong>3 Adaptive Modes:</strong> Socratic Learn, Hint-driven Practice, and instant MCQ Quizzes with difficulty tiers.
                </div>
              </div>

              <div style={{
                display: 'flex',
                gap: '0.6rem',
                alignItems: 'flex-start',
                padding: '0.6rem 0.75rem',
                background: 'var(--card-bg)',
                border: '1px solid var(--panel-border)',
                borderRadius: '10px'
              }}>
                <BookOpen size={16} color="var(--accent)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>
                  <strong>Live LaTeX Formula Engine:</strong> Real-time KaTeX formula cheat sheets, subtopic equations, and variable breakdowns.
                </div>
              </div>

              <div style={{
                display: 'flex',
                gap: '0.6rem',
                alignItems: 'flex-start',
                padding: '0.6rem 0.75rem',
                background: 'var(--card-bg)',
                border: '1px solid var(--panel-border)',
                borderRadius: '10px'
              }}>
                <ShieldCheck size={16} color="var(--success, #10b981)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>
                  <strong>Personalized Learner Profile:</strong> Tracks active strengths, areas needing practice, session progress, and AI lesson recommendations.
                </div>
              </div>
            </div>

            {/* Tech Badges */}
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.4rem',
              marginTop: '0.2rem'
            }}>
              {['React 19', 'Vite', 'KaTeX Math', 'Groq (Qwen 3.8 27B)', 'Gemini Flash-Lite', 'Socratic AI'].map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: '600',
                    color: 'var(--text-muted)',
                    background: 'var(--chip-bg)',
                    border: '1px solid var(--panel-border)',
                    padding: '0.2rem 0.55rem',
                    borderRadius: '6px'
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutModal;
