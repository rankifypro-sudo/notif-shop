"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import { sanitizeHtml } from '@/lib/sanitizeHtml';
import {
  Bold, Italic, Underline, Strikethrough, List, ListOrdered,
  Quote, Link2, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Heading1, Heading2, Heading3, Heading4, Eraser, Code2, Eye, Minus,
} from 'lucide-react';

interface ClassicEditorProps {
  value: string;
  onChange: (value: string) => void;
  minHeight?: number;
  placeholder?: string;
  label?: string;
}

export default function ClassicEditor({
  value,
  onChange,
  minHeight = 220,
  placeholder = 'متن خود را اینجا بنویسید...',
  label,
}: ClassicEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<'visual' | 'html'>('visual');

  useEffect(() => {
    if (mode === 'visual' && editorRef.current && editorRef.current.innerHTML !== value) {
      // قبل از نوشتن در DOM پاک‌سازی می‌شود (دفاع در برابر XSS ذخیره‌شده)
      editorRef.current.innerHTML = sanitizeHtml(value || '');
    }
  }, [value, mode]);

  const execute = (command: string, commandValue?: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, commandValue);
    onChange(editorRef.current.innerHTML);
  };

  const addLink = () => {
    const url = window.prompt('لینک را وارد کنید:', 'https://');
    if (url) execute('createLink', url);
  };

  const setHeading = (tag: string) => {
    execute('formatBlock', tag);
  };

  const contentStats = useMemo(() => {
    const plainText = (value || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return {
      chars: plainText.length,
      words: plainText ? plainText.split(' ').length : 0,
    };
  }, [value]);

  const ToolButton = ({
    onClick,
    children,
    title,
  }: {
    onClick: () => void;
    children: React.ReactNode;
    title: string;
  }) => (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      title={title}
      className="w-9 h-9 rounded-xl border border-gray-100 bg-white hover:bg-teal-50 hover:border-teal-200 text-gray-600 hover:text-teal-700 transition-all flex items-center justify-center shadow-sm"
    >
      {children}
    </button>
  );

  return (
    <div className="rounded-2xl border-2 border-gray-100 bg-white overflow-hidden shadow-sm">
      {label && (
        <div className="px-4 pt-4 text-sm font-black text-gray-700">{label}</div>
      )}

      {/* Top tabs */}
      <div className="px-4 pt-4 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('visual')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all ${
              mode === 'visual'
                ? 'bg-teal-600 text-white shadow-lg shadow-teal-600/20'
                : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
            }`}
          >
            <Eye size={14} /> دیداری
          </button>
          <button
            type="button"
            onClick={() => setMode('html')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all ${
              mode === 'html'
                ? 'bg-gray-800 text-white shadow-lg shadow-gray-800/20'
                : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
            }`}
          >
            <Code2 size={14} /> HTML
          </button>
        </div>

        <div className="text-[11px] text-gray-400 font-bold flex items-center gap-3">
          <span>{contentStats.words.toLocaleString('fa-IR')} کلمه</span>
          <span>{contentStats.chars.toLocaleString('fa-IR')} کاراکتر</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-b from-gray-50/80 to-white">
        <div className="flex items-center gap-2 flex-wrap">
          <ToolButton onClick={() => setHeading('H1')} title="هدینگ ۱"><Heading1 size={16} /></ToolButton>
          <ToolButton onClick={() => setHeading('H2')} title="هدینگ ۲"><Heading2 size={16} /></ToolButton>
          <ToolButton onClick={() => setHeading('H3')} title="هدینگ ۳"><Heading3 size={16} /></ToolButton>
          <ToolButton onClick={() => setHeading('H4')} title="هدینگ ۴"><Heading4 size={16} /></ToolButton>

          <span className="w-px h-7 bg-gray-200 mx-1" />

          <ToolButton onClick={() => execute('bold')} title="بولد"><Bold size={16} /></ToolButton>
          <ToolButton onClick={() => execute('italic')} title="ایتالیک"><Italic size={16} /></ToolButton>
          <ToolButton onClick={() => execute('underline')} title="زیرخط"><Underline size={16} /></ToolButton>
          <ToolButton onClick={() => execute('strikeThrough')} title="خط خورده"><Strikethrough size={16} /></ToolButton>

          <span className="w-px h-7 bg-gray-200 mx-1" />

          <ToolButton onClick={() => execute('insertUnorderedList')} title="لیست نقطه‌ای"><List size={16} /></ToolButton>
          <ToolButton onClick={() => execute('insertOrderedList')} title="لیست شماره‌ای"><ListOrdered size={16} /></ToolButton>
          <ToolButton onClick={() => execute('formatBlock', 'BLOCKQUOTE')} title="نقل قول"><Quote size={16} /></ToolButton>
          <ToolButton onClick={() => execute('insertHorizontalRule')} title="خط افقی"><Minus size={16} /></ToolButton>

          <span className="w-px h-7 bg-gray-200 mx-1" />

          <ToolButton onClick={addLink} title="افزودن لینک"><Link2 size={16} /></ToolButton>
          <ToolButton onClick={() => execute('justifyLeft')} title="چپ چین"><AlignLeft size={16} /></ToolButton>
          <ToolButton onClick={() => execute('justifyCenter')} title="وسط چین"><AlignCenter size={16} /></ToolButton>
          <ToolButton onClick={() => execute('justifyRight')} title="راست چین"><AlignRight size={16} /></ToolButton>
          <ToolButton onClick={() => execute('justifyFull')} title="تراز کامل"><AlignJustify size={16} /></ToolButton>

          <span className="w-px h-7 bg-gray-200 mx-1" />

          <ToolButton onClick={() => execute('removeFormat')} title="حذف فرمت"><Eraser size={16} /></ToolButton>
        </div>
      </div>

      {/* Editor */}
      <div className="p-4 bg-white">
        {mode === 'visual' ? (
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
            className="classic-editor-content outline-none rounded-2xl border border-gray-100 bg-gray-50/30 px-4 py-4 text-sm leading-8 text-gray-700 focus:bg-white focus:border-teal-300 transition-all"
            style={{ minHeight }}
            data-placeholder={placeholder}
          />
        ) : (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            dir="ltr"
            spellCheck={false}
            className="w-full rounded-2xl border border-gray-100 bg-gray-950 text-green-300 font-mono text-xs sm:text-sm px-4 py-4 outline-none focus:border-teal-400 transition-all"
            style={{ minHeight }}
            placeholder="<h2>Title</h2>\n<p>Your html...</p>"
          />
        )}
      </div>
    </div>
  );
}
