"use client";

import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, CheckCircle, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/hooks/useLanguage';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import Link from 'next/link';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t, lang } = useLanguage();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError(lang === 'ka' ? 'გთხოვთ, ატვირთოთ PDF ფაილი.' : lang === 'en' ? 'Please upload your PDF resume.' : 'Пожалуйста, загрузите ваше оригинальное резюме в PDF.');
      return;
    }
    if (!jobDescription.trim()) {
      setError(lang === 'ka' ? 'გთხოვთ, დაამატოთ ვაკანსიის აღწერა.' : lang === 'en' ? 'Please add the job description.' : 'Пожалуйста, добавьте описание вакансии, чтобы мы могли настроить ваше резюме.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('pdf', file);
      formData.append('jobDescription', jobDescription);
      formData.append('language', lang);

      const response = await fetch('/api/convert', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || t.errorRequired);
      }

      // Download the PDF stream directly
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ATS_Optimized_Resume_${lang.toUpperCase()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (err: any) {
      console.error(err);
      setError(err.message || t.errorRequired);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <main className="container">
        <header style={{ display: 'flex', justifyContent: 'flex-end', padding: '10px 0' }}>
          <LanguageSwitcher />
        </header>

        <h1>{t.title}</h1>
        <p className="subtitle">{t.subtitle}</p>

        <div className="glass-panel">
          <form onSubmit={handleSubmit} className="form-grid">
            
            {/* 1. PDF Upload */}
            <div className="input-group">
              <label>{t.pdfLabel}</label>
              {!file ? (
                <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
                  <input {...getInputProps()} />
                  <UploadCloud size={48} />
                  <div className="dropzone-text">{t.dropzoneText}</div>
                  <div className="dropzone-subtext">{t.dropzoneSubtext}</div>
                </div>
              ) : (
                <div className="file-selected">
                  <FileText size={32} />
                  <div style={{ flex: 1 }}>
                    <div className="file-name">{file.name}</div>
                    <div className="dropzone-subtext">{t.successUpload}</div>
                  </div>
                  <CheckCircle size={24} />
                  <button 
                    type="button" 
                    onClick={() => setFile(null)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginLeft: 'auto', textDecoration: 'underline' }}
                  >
                    {t.changeFile}
                  </button>
                </div>
              )}
            </div>

            {/* 2. Job Description */}
            <div className="input-group">
              <label>{t.jdLabel}</label>
              <textarea 
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder={t.jdPlaceholder}
              />
            </div>

            {/* Error Message */}
            {error && <div className="alert-error">{error}</div>}

            {/* Submit Button */}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <div className="loader"></div>
                  {t.loadingBtn}
                </>
              ) : (
                <>
                  {t.submitBtn} <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          {/* Cross-link to Chat CV Builder */}
          <div style={{ marginTop: '2.5rem', paddingTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.1)', textAlign: 'center' }}>
            <h3 style={{ marginBottom: '1rem', fontSize: '1.3rem', fontWeight: 600 }}>{t.noCvTitle}</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: '1.5' }}>
              {t.noCvDesc}
            </p>
            <Link 
              href="/create" 
              style={{ 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '0.5rem',
                padding: '0.8rem 1.5rem', 
                borderRadius: '8px', 
                border: '1px solid rgba(167, 139, 250, 0.5)', 
                background: 'rgba(167, 139, 250, 0.1)',
                color: '#e2e8f0', 
                textDecoration: 'none', 
                transition: 'all 0.2s',
                fontWeight: 500
              }}
              onMouseOver={(e) => e.currentTarget.style.background = 'rgba(167, 139, 250, 0.2)'}
              onMouseOut={(e) => e.currentTarget.style.background = 'rgba(167, 139, 250, 0.1)'}
            >
              {t.createChatBtn} <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </main>
      <footer suppressHydrationWarning>
        &copy; {new Date().getFullYear()} {t.footer}
      </footer>
    </>
  );
}
