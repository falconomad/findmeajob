/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Search, 
  FileText, 
  Briefcase, 
  MapPin, 
  ExternalLink, 
  CheckCircle2, 
  Loader2, 
  AlertCircle,
  Sparkles,
  ArrowRight,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { findJobMatches, JobMatch } from './services/geminiService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [resume, setResume] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [matches, setMatches] = useState<JobMatch[]>([]);
  const [error, setError] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resume.trim()) return;

    setIsSearching(true);
    setError(null);
    setMatches([]);

    try {
      const results = await findJobMatches(resume);
      setMatches(results);
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err) {
      setError('Failed to find job matches. Please try again later.');
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">CareerMatch AI</h1>
          </div>
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
            Powered by Gemini 3 Flash
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <section className="mb-12 text-center max-w-2xl mx-auto">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight"
          >
            Find your next role with <span className="text-indigo-600">precision</span>.
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-slate-600"
          >
            Paste your resume below and we'll scan the web for the top 10 active job listings that match your unique skill set.
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-4 inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold"
          >
            <Clock className="w-3 h-3" />
            Searching for jobs posted after {new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toLocaleDateString()}
          </motion.div>
        </section>

        {/* Input Section */}
        <section className="mb-16">
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8"
          >
            <form onSubmit={handleSearch} className="space-y-6">
              <div>
                <label htmlFor="resume" className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Your Resume Content
                </label>
                <textarea
                  id="resume"
                  rows={10}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none text-slate-800 placeholder:text-slate-400"
                  placeholder="Paste your full resume text here... (Experience, Skills, Projects)"
                  value={resume}
                  onChange={(e) => setResume(e.target.value)}
                  disabled={isSearching}
                />
              </div>

              <button
                type="submit"
                disabled={isSearching || !resume.trim()}
                className={cn(
                  "w-full py-4 px-6 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-200",
                  isSearching || !resume.trim() 
                    ? "bg-slate-400 cursor-not-allowed" 
                    : "bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98]"
                )}
              >
                {isSearching ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Scanning the Web...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Find My Matches
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </section>

        {/* Error State */}
        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-8 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Section */}
        <div ref={resultsRef}>
          <AnimatePresence>
            {matches.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-indigo-500" />
                    Top 10 Matches
                  </h3>
                  <span className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                    Found {matches.length} listings
                  </span>
                </div>

                <div className="grid gap-6">
                  {matches.map((job, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="group bg-white rounded-2xl border border-slate-200 p-6 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/5 transition-all"
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md uppercase tracking-wider">
                              {job.matchScore}% Match
                            </span>
                            <div className="flex items-center gap-1 text-slate-500 text-sm">
                              <MapPin className="w-3.5 h-3.5" />
                              {job.location}
                            </div>
                            <div className="flex items-center gap-1 text-slate-400 text-sm">
                              <Clock className="w-3.5 h-3.5" />
                              {job.postedAt}
                            </div>
                          </div>
                          <h4 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-indigo-600 transition-colors">
                            {job.title}
                          </h4>
                          <p className="text-lg font-medium text-slate-700 mb-4">{job.company}</p>
                          
                          <div className="bg-slate-50 rounded-xl p-4 mb-4">
                            <h5 className="text-xs font-bold text-slate-400 uppercase mb-2 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              Why it matches
                            </h5>
                            <p className="text-sm text-slate-600 leading-relaxed">
                              {job.matchReason}
                            </p>
                          </div>

                          <div className="prose prose-sm max-w-none text-slate-600 line-clamp-3 mb-6">
                            <ReactMarkdown>{job.description}</ReactMarkdown>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2 min-w-[140px]">
                          <a
                            href={job.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors"
                          >
                            View Job
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Empty State / Welcome */}
        {!isSearching && matches.length === 0 && !error && (
          <div className="text-center py-20 bg-slate-100/50 rounded-3xl border-2 border-dashed border-slate-200">
            <div className="bg-white w-16 h-16 rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-indigo-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Ready to start your search?</h3>
            <p className="text-slate-500 max-w-xs mx-auto">
              Your dream job is just a paste away. We'll find active listings that actually fit your profile.
            </p>
          </div>
        )}
      </main>

      <footer className="max-w-5xl mx-auto px-6 py-12 border-t border-slate-200 mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-slate-400 text-sm">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            <span>© 2026 CareerMatch AI</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-slate-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-slate-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-slate-600 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
