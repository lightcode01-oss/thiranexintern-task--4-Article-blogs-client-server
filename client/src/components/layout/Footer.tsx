import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, CheckCircle, Github, Twitter, Linkedin, Sparkles } from 'lucide-react';
import { api } from '../../services/api';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.post('/newsletter/subscribe', { email });
      setSubscribed(true);
      setEmail('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to subscribe. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-brand-500 to-indigo-500 flex items-center justify-center text-white font-extrabold text-xl shadow">
                A
              </div>
              <span className="text-xl font-black text-white tracking-tight">
                AXELITH <span className="text-brand-400 font-bold text-xs uppercase tracking-widest ml-1">INSIGHTS</span>
              </span>
            </Link>
            <p className="text-slate-400 text-sm max-w-sm leading-relaxed">
              <strong>Ideas. Engineering. Intelligence.</strong><br />
              Axelith Insights publishes editorial perspectives, technical architecture breakdowns, and artificial intelligence research for builders shaping the digital frontier.
            </p>
            <div className="flex items-center space-x-4 pt-2">
              <a href="https://github.com" target="_blank" rel="noreferrer" className="p-2 bg-slate-800 hover:bg-brand-600 rounded-full text-slate-300 hover:text-white transition-colors">
                <Github className="w-4 h-4" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="p-2 bg-slate-800 hover:bg-brand-600 rounded-full text-slate-300 hover:text-white transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="p-2 bg-slate-800 hover:bg-brand-600 rounded-full text-slate-300 hover:text-white transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">Publication</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-brand-400 transition-colors">Home Editorial</Link>
              </li>
              <li>
                <Link to="/articles" className="hover:text-brand-400 transition-colors">All Articles</Link>
              </li>
              <li>
                <Link to="/articles?sort=popular" className="hover:text-brand-400 transition-colors">Popular Stories</Link>
              </li>
              <li>
                <Link to="/search" className="hover:text-brand-400 transition-colors">Search Archive</Link>
              </li>
            </ul>
          </div>

          {/* Topics */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">Featured Topics</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/categories/ai-machine-learning" className="hover:text-brand-400 transition-colors">AI & Machine Learning</Link>
              </li>
              <li>
                <Link to="/categories/software-engineering" className="hover:text-brand-400 transition-colors">Software Engineering</Link>
              </li>
              <li>
                <Link to="/categories/web-development" className="hover:text-brand-400 transition-colors">Web Development</Link>
              </li>
              <li>
                <Link to="/categories/cybersecurity" className="hover:text-brand-400 transition-colors">Cybersecurity</Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Subscription */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              <span>Newsletter</span>
            </h3>
            <p className="text-xs text-slate-400">
              Get our weekly editorial digest delivered directly to your inbox. No spam.
            </p>
            {subscribed ? (
              <div className="flex items-center space-x-2 text-emerald-400 text-xs font-medium bg-emerald-950/50 border border-emerald-800 p-2.5 rounded-lg">
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                <span>Subscribed! Check your inbox soon.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full px-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500 pr-10"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="absolute right-1 top-1 bottom-1 px-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-md flex items-center justify-center transition-colors disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
                {error && <p className="text-[11px] text-red-400">{error}</p>}
              </form>
            )}
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 space-y-4 sm:space-y-0">
          <p>© {new Date().getFullYear()} Axelith Insights. All rights reserved.</p>
          <div className="flex space-x-6">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Editorial Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
