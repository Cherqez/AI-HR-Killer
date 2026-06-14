"use client";

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Send, CheckCircle, Download, Edit2, CornerDownRight } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import LanguageSwitcher from '@/components/LanguageSwitcher';

interface Message {
  id: string; // unique ID
  role: 'bot' | 'user';
  text: string;
  questionIndex?: number; // Maps user answer back to the question for editing
}

interface Answer {
  questionIndex: number;
  questionText: string;
  answerText: string;
}

export default function CreateCVPage() {
  const { t, q, lang } = useLanguage();
  const [step, setStep] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize first messages once `t` and `q` are loaded
  useEffect(() => {
    if (messages.length === 0 && t && q && q.length > 0) {
      setMessages([
        { id: Date.now().toString(), role: 'bot', text: t.botWelcome },
        { id: (Date.now() + 1).toString(), role: 'bot', text: q[0].main, questionIndex: 0 }
      ]);
    }
  }, [t, q, messages.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;
    
    const newMsgId = Date.now().toString();
    const newMessages = [...messages, { id: newMsgId, role: 'user', text: inputValue, questionIndex: step } as Message];
    const newAnswers = [...answers, { questionIndex: step, questionText: q[step].main, answerText: inputValue }];
    
    const nextStep = step + 1;
    
    if (nextStep < q.length) {
      newMessages.push({ id: (Date.now() + 1).toString(), role: 'bot', text: q[nextStep].main, questionIndex: nextStep });
      setStep(nextStep);
    } else {
      newMessages.push({ id: (Date.now() + 1).toString(), role: 'bot', text: t.botDone });
      setStep(nextStep); // step === q.length
    }
    
    setMessages(newMessages);
    setAnswers(newAnswers);
    setInputValue("");
  };

  const handleRephrase = () => {
    if (step >= q.length) return;
    const prefix = lang === 'ru' ? 'Давайте попробуем иначе: ' 
                 : lang === 'en' ? 'Let me rephrase that: ' 
                 : 'მოდით სხვაგვარად ვცადოთ: ';
    
    const newMessages = [...messages, { 
      id: Date.now().toString(), 
      role: 'bot', 
      text: prefix + q[step].alt,
      questionIndex: step 
    } as Message];
    setMessages(newMessages);
  };

  const startEditing = (msg: Message) => {
    setEditingMessageId(msg.id);
    setEditValue(msg.text);
  };

  const saveEdit = (id: string, questionIdx?: number) => {
    if (!editValue.trim() || questionIdx === undefined) {
      setEditingMessageId(null);
      return;
    }
    
    setMessages(prev => prev.map(m => m.id === id ? { ...m, text: editValue } : m));
    setAnswers(prev => prev.map(a => a.questionIndex === questionIdx ? { ...a, answerText: editValue } : a));
    setEditingMessageId(null);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const jobDescAnswer = answers.find(a => a.questionIndex === 5); // Question 6 is index 5
      const jobDescription = jobDescAnswer ? jobDescAnswer.answerText : 'General Position';
      
      const res = await fetch('/api/chat-to-cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers, jobDescription, language: lang })
      });
      
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || t.errorRequired);
      }
      
      // Download the PDF stream directly
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ATS_Generated_CV_${lang.toUpperCase()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
    } catch (err: any) {
      console.error(err);
      alert(err.message || t.errorRequired);
    } finally {
      setIsGenerating(false);
    }
  };

  if (!t || !q) return null;

  return (
    <main className="container" style={{ display: 'flex', flexDirection: 'column', height: '100vh', padding: '1rem', maxWidth: '800px' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', marginTop: '1rem' }}>
        <h1 style={{ fontSize: '1.75rem', margin: 0, background: 'linear-gradient(45deg, #a78bfa, #f472b6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          {t.chatTitle}
        </h1>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <LanguageSwitcher />
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem', padding: '0.5rem 1rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)' }}>
            <ArrowLeft size={16} /> {t.backBtn}
          </Link>
        </div>
      </header>

      <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }}>
        {/* Chat Area */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {messages.map((m) => (
            <div key={m.id} style={{ 
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
              backgroundColor: m.role === 'user' ? 'rgba(79, 70, 229, 0.4)' : 'rgba(255, 255, 255, 0.05)',
              border: m.role === 'user' ? '1px solid rgba(79, 70, 229, 0.5)' : '1px solid rgba(255, 255, 255, 0.1)',
              color: 'var(--text-main)',
              padding: '0.8rem 1.2rem',
              borderRadius: '16px',
              borderBottomRightRadius: m.role === 'user' ? '4px' : '16px',
              borderBottomLeftRadius: m.role === 'bot' ? '4px' : '16px',
              maxWidth: '85%',
              lineHeight: '1.5',
              fontSize: '0.95rem',
              position: 'relative'
            }} className="message-bubble">
              {editingMessageId === m.id ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '250px' }}>
                  <textarea 
                    value={editValue}
                    onChange={e => setEditValue(e.target.value)}
                    style={{ width: '100%', minHeight: '60px', borderRadius: '8px', padding: '8px', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid rgba(255,255,255,0.2)', fontFamily: 'inherit' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                    <button onClick={() => setEditingMessageId(null)} style={{ padding: '6px 12px', borderRadius: '6px', background: 'transparent', color: '#ccc', border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer' }}>Cancel</button>
                    <button onClick={() => saveEdit(m.id, m.questionIndex)} style={{ padding: '6px 16px', borderRadius: '6px', background: '#4f46e5', color: 'white', border: 'none', cursor: 'pointer' }}>{t.save}</button>
                  </div>
                </div>
              ) : (
                <>
                  {m.text}
                  {m.role === 'user' && (
                    <button 
                      onClick={() => startEditing(m)}
                      className="edit-btn"
                      title={t.edit}
                    >
                      <Edit2 size={12} />
                    </button>
                  )}
                </>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input / Action Area */}
        <div style={{ padding: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.2)' }}>
          {step < q.length ? (
            <>
              <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
                <input 
                  type="text" 
                  value={inputValue}
                  onChange={e => setInputValue(e.target.value)}
                  placeholder={t.inputPlaceholder}
                  style={{ 
                    flex: 1, 
                    padding: '1rem 1.25rem', 
                    borderRadius: '12px', 
                    border: '1px solid rgba(255,255,255,0.1)', 
                    background: 'rgba(0,0,0,0.2)', 
                    color: 'white',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.2s'
                  }}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      if (inputValue.trim()) handleSubmit();
                    }
                  }}
                />
                <button 
                  type="submit" 
                  className="btn-primary" 
                  style={{ padding: '0 1.5rem', margin: 0, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  disabled={!inputValue.trim()}
                  title={t.send}
                >
                  <Send size={20} />
                </button>
              </form>
              <button 
                onClick={handleRephrase}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 1rem', borderRadius: '8px', 
                  border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'var(--text-muted)', 
                  cursor: 'pointer', fontSize: '0.85rem', transition: 'all 0.2s'
                }}
                onMouseOver={(e) => { e.currentTarget.style.color = 'white'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)' }}
                onMouseOut={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent' }}
              >
                <CornerDownRight size={14} /> {t.rephrase}
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
              <CheckCircle size={48} color="#10b981" />
              <p style={{ color: 'var(--text-muted)' }}>{t.infoCollected} ({answers.length} {t.answersCount})</p>
              <button 
                onClick={handleGenerate} 
                className="btn-primary" 
                style={{ width: '100%', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '1.1rem' }} 
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <div className="loader" style={{ width: '20px', height: '20px', borderWidth: '3px' }}></div>
                    {t.generating}
                  </>
                ) : (
                  <>
                    <Download size={22} /> {t.generate}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
      
    </main>
  );
}
