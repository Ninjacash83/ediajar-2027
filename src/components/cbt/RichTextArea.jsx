import React, { useRef, useEffect, useCallback } from 'react';
import { Bold, Italic, Underline } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function RichTextArea({ value, onChange, onFocus, rows = 4, placeholder, className, textareaRef }) {
  const divRef = useRef(null);

  useEffect(() => {
    const el = divRef.current;
    if (!el || document.activeElement === el) return;
    if (el.innerHTML !== value) {
      el.innerHTML = value || '';
    }
  }, [value]);

  const setRef = useCallback((el) => {
    divRef.current = el;
    if (typeof textareaRef === 'function') textareaRef(el);
    else if (textareaRef && typeof textareaRef === 'object') textareaRef.current = el;
  }, [textareaRef]);

  const emitChange = () => {
    const el = divRef.current;
    if (!el) return;
    onChange({ target: { value: el.innerHTML } });
  };

  const applyFormat = (command) => {
    divRef.current?.focus();
    document.execCommand(command, false, null);
    emitChange();
  };

  const minHeight = `${rows * 1.75}rem`;

  return (
    <div className="relative">
      <div
        ref={setRef}
        contentEditable
        suppressContentEditableWarning
        onFocus={onFocus}
        onInput={emitChange}
        data-placeholder={placeholder}
        className={cn(
          'w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 pr-[90px] pb-10 empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground',
          className
        )}
        style={{ minHeight, lineHeight: '1.75' }}
      />
      <div className="absolute bottom-2 right-2 flex gap-1">
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); applyFormat('bold'); }}
          title="Bold"
          className="w-7 h-7 flex items-center justify-center rounded border border-gray-300 bg-white hover:bg-blue-50 hover:border-blue-400 text-gray-600 transition-colors"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); applyFormat('italic'); }}
          title="Italic"
          className="w-7 h-7 flex items-center justify-center rounded border border-gray-300 bg-white hover:bg-blue-50 hover:border-blue-400 text-gray-600 transition-colors"
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); applyFormat('underline'); }}
          title="Underline"
          className="w-7 h-7 flex items-center justify-center rounded border border-gray-300 bg-white hover:bg-blue-50 hover:border-blue-400 text-gray-600 transition-colors"
        >
          <Underline className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}