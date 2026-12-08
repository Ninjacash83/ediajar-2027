import React, { useRef, useEffect, useCallback } from 'react';
import { Bold, Italic, Underline } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function RichTextInput({ value, onChange, onFocus, placeholder, className, inputRef }) {
  const divRef = useRef(null);
  const isComposing = useRef(false);

  // Sync external value into contenteditable only when not focused
  useEffect(() => {
    const el = divRef.current;
    if (!el || document.activeElement === el) return;
    if (el.innerHTML !== value) {
      el.innerHTML = value || '';
    }
  }, [value]);

  // Expose the underlying div via inputRef (for symbol insertion compatibility)
  const setRef = useCallback((el) => {
    divRef.current = el;
    if (typeof inputRef === 'function') inputRef(el);
    else if (inputRef && typeof inputRef === 'object') inputRef.current = el;
  }, [inputRef]);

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

  return (
    <div className="relative flex-1">
      <div
        ref={setRef}
        contentEditable
        suppressContentEditableWarning
        onFocus={onFocus}
        onInput={emitChange}
        onCompositionStart={() => { isComposing.current = true; }}
        onCompositionEnd={() => { isComposing.current = false; emitChange(); }}
        data-placeholder={placeholder}
        className={cn(
          'flex min-h-[40px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 pr-[90px] empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground',
          className
        )}
        style={{ lineHeight: '1.5' }}
      />
      <div className="absolute inset-y-0 right-1 flex items-center gap-0.5">
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); applyFormat('bold'); }}
          title="Bold"
          className="w-6 h-6 flex items-center justify-center rounded border border-gray-300 bg-white hover:bg-blue-50 hover:border-blue-400 text-gray-600 transition-colors"
        >
          <Bold className="w-3 h-3" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); applyFormat('italic'); }}
          title="Italic"
          className="w-6 h-6 flex items-center justify-center rounded border border-gray-300 bg-white hover:bg-blue-50 hover:border-blue-400 text-gray-600 transition-colors"
        >
          <Italic className="w-3 h-3" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => { e.preventDefault(); applyFormat('underline'); }}
          title="Underline"
          className="w-6 h-6 flex items-center justify-center rounded border border-gray-300 bg-white hover:bg-blue-50 hover:border-blue-400 text-gray-600 transition-colors"
        >
          <Underline className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}