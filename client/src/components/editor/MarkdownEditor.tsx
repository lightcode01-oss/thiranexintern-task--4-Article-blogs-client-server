import React, { useState } from 'react';
import DOMPurify from 'dompurify';
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  Code,
  Quote,
  List,
  Link as LinkIcon,
  Image as ImageIcon,
  Eye,
  Edit3
} from 'lucide-react';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  minHeight?: string;
}

export const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  value,
  onChange,
  minHeight = '400px'
}) => {
  const [activeTab, setActiveTab] = useState<'write' | 'preview'>('write');

  const insertFormatting = (prefix: string, suffix: string = '') => {
    const textarea = document.getElementById('markdown-textarea') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end) || 'text';
    const replacement = `${prefix}${selectedText}${suffix}`;

    const newValue = value.substring(0, start) + replacement + value.substring(end);
    onChange(newValue);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + selectedText.length);
    }, 50);
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm">
      {/* Editor Header Bar */}
      <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/80 px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex-wrap gap-2">
        <div className="flex items-center space-x-1 border-r border-slate-200 dark:border-slate-700 pr-3">
          <button
            type="button"
            onClick={() => insertFormatting('<h2>', '</h2>')}
            title="Heading 2"
            className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertFormatting('<h3>', '</h3>')}
            title="Heading 3"
            className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300"
          >
            <Heading3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertFormatting('<strong>', '</strong>')}
            title="Bold"
            className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertFormatting('<em>', '</em>')}
            title="Italic"
            className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertFormatting('<pre><code class="language-typescript">\n', '\n</code></pre>')}
            title="Code Block"
            className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300"
          >
            <Code className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertFormatting('<blockquote>', '</blockquote>')}
            title="Blockquote"
            className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300"
          >
            <Quote className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertFormatting('<ul>\n  <li>', '</li>\n</ul>')}
            title="Unordered List"
            className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertFormatting('<a href="https://example.com" target="_blank" rel="noopener noreferrer">', '</a>')}
            title="Insert Link"
            className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300"
          >
            <LinkIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertFormatting('<img src="https://images.unsplash.com/photo-1518770660439-4636190af475" alt="Caption" />')}
            title="Insert Image"
            className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-700 dark:text-slate-300"
          >
            <ImageIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Edit / Preview Tabs */}
        <div className="flex bg-slate-200 dark:bg-slate-700 p-1 rounded-lg text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('write')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded-md transition-colors ${
              activeTab === 'write'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Editor</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`flex items-center space-x-1.5 px-3 py-1 rounded-md transition-colors ${
              activeTab === 'preview'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Editor Body */}
      {activeTab === 'write' ? (
        <textarea
          id="markdown-textarea"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Write your article content using HTML formatting or plain text..."
          style={{ minHeight }}
          className="w-full p-4 font-mono text-sm bg-transparent border-0 focus:ring-0 focus:outline-none text-slate-900 dark:text-slate-100 leading-relaxed resize-y"
        />
      ) : (
        <div
          style={{ minHeight }}
          className="p-6 prose-editorial max-w-none overflow-y-auto"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(value || '<p className="text-slate-400 italic">Nothing to preview yet.</p>')
          }}
        />
      )}
    </div>
  );
};
