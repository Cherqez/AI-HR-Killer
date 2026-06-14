"use client";
import React, { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { FLAGS, Lang } from '@/lib/translations';

export default function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          background: 'rgba(255,255,255,0.1)', 
          border: '1px solid rgba(255,255,255,0.2)', 
          borderRadius: '8px', 
          padding: '8px 12px', 
          cursor: 'pointer', 
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '1rem'
        }}
      >
        <span>{FLAGS[lang].flag}</span>
        <span>{FLAGS[lang].name}</span>
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          right: 0,
          marginTop: '4px',
          background: '#1e1b4b',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '8px',
          overflow: 'hidden',
          zIndex: 10,
          minWidth: '120px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
        }}>
          {(Object.keys(FLAGS) as Lang[]).map((l) => (
            <button
              key={l}
              onClick={() => { setLang(l); setIsOpen(false); }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                width: '100%',
                padding: '10px 12px',
                background: lang === l ? 'rgba(255,255,255,0.1)' : 'transparent',
                border: 'none',
                color: 'white',
                cursor: 'pointer',
                textAlign: 'left',
                fontSize: '1rem'
              }}
              onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
              onMouseOut={(e) => e.currentTarget.style.background = lang === l ? 'rgba(255,255,255,0.1)' : 'transparent'}
            >
              <span>{FLAGS[l].flag}</span>
              <span>{FLAGS[l].name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
