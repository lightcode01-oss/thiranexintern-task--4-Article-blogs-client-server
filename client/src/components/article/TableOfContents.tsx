import React, { useEffect, useState } from 'react';
import { List, ChevronRight } from 'lucide-react';

interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  content: string;
}

export const TableOfContents: React.FC<TableOfContentsProps> = ({ content }) => {
  const [headings, setHeadings] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    // Parse HTML string to extract <h2> and <h3> tags
    const parser = new DOMParser();
    const doc = parser.parseFromString(content, 'text/html');
    const elements = Array.from(doc.querySelectorAll('h2, h3'));

    const items: TocItem[] = elements.map((el, index) => {
      const text = el.textContent || `Section ${index + 1}`;
      const id = el.id || `heading-${index}-${text.toLowerCase().replace(/[^\w]+/g, '-')}`;
      const level = el.tagName === 'H2' ? 2 : 3;
      return { id, text, level };
    });

    setHeadings(items);

    // Also attach ids to DOM elements after rendering
    setTimeout(() => {
      const articleEl = document.querySelector('.prose-editorial');
      if (articleEl) {
        const domHeadings = articleEl.querySelectorAll('h2, h3');
        domHeadings.forEach((el, index) => {
          if (items[index]) {
            el.id = items[index].id;
          }
        });
      }
    }, 100);
  }, [content]);

  useEffect(() => {
    const handleScroll = () => {
      const domHeadings = Array.from(document.querySelectorAll('.prose-editorial h2, .prose-editorial h3'));
      const scrollPosition = window.scrollY + 200;

      for (let i = domHeadings.length - 1; i >= 0; i--) {
        const heading = domHeadings[i] as HTMLElement;
        if (heading.offsetTop <= scrollPosition) {
          setActiveId(heading.id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <div className="bg-slate-100/70 dark:bg-slate-900/70 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 backdrop-blur-sm">
      <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 mb-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <List className="w-4 h-4 text-brand-600" />
        <span>Table of Contents</span>
      </div>

      <nav className="space-y-2 text-xs">
        {headings.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById(item.id);
              if (el) {
                const yOffset = -100;
                const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
                window.scrollTo({ top: y, behavior: 'smooth' });
                setActiveId(item.id);
              }
            }}
            className={`flex items-start space-x-1.5 transition-colors py-1 ${
              item.level === 3 ? 'pl-4' : 'pl-0'
            } ${
              activeId === item.id
                ? 'text-brand-600 dark:text-brand-400 font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <ChevronRight className={`w-3 h-3 mt-0.5 flex-shrink-0 ${activeId === item.id ? 'text-brand-600' : 'text-slate-400'}`} />
            <span className="line-clamp-2">{item.text}</span>
          </a>
        ))}
      </nav>
    </div>
  );
};
