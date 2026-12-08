import React, { useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import RichTextInput from '@/components/cbt/RichTextInput';
import MathSymbolToolbar from '@/components/cbt/MathSymbolToolbar';
import HarakatKeyboard from '@/components/cbt2/HarakatKeyboard';
import MathToolbar from '@/components/cbt2/MathToolbar';
import { latexSpanHtml } from '@/lib/cbt2/math';
import { Button } from '@/components/ui/button';
import { Sigma, Languages, ImagePlus, Loader2, Keyboard, ImageIcon } from 'lucide-react';
import UploadSizeHint from '@/components/ui/UploadSizeHint';

export default function QuestionBodyEditor({ draft, onChange }) {
  const editorRef = useRef(null);
  const fileRef = useRef(null);
  const [showMath, setShowMath] = useState(false);
  const [showHarakat, setShowHarakat] = useState(false);
  const [showSymbols, setShowSymbols] = useState(false);
  const [uploading, setUploading] = useState(false);

  const insertHtml = (html) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (!sel.rangeCount || !el.contains(sel.anchorNode)) {
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    }
    document.execCommand('insertHTML', false, html);
    onChange('pertanyaan', el.innerHTML);
  };

  const uploadImage = async (file) => {
    if (!file || !file.type.startsWith('image/')) return null;
    setUploading(true);
    try {
      const res = await base44.integrations.Core.UploadPublicFile({ file });
      return res.file_url;
    } catch (err) {
      toast.error('Gagal mengunggah gambar. Periksa kuota integrasi workspace.');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handlePaste = async (e) => {
    const item = Array.from(e.clipboardData?.items || []).find((i) => i.type.startsWith('image/'));
    if (!item) return;
    e.preventDefault();
    const file = item.getAsFile();
    const url = await uploadImage(file);
    if (url) insertHtml(`<img src="${url}" class="max-h-56 rounded border my-2" />`);
  };

  const handleInsertLatex = (src, displayMode = false) => {
    const html = latexSpanHtml(src, displayMode);
    if (!html) return;
    insertHtml(html);
    toast.success('Rumus disisipkan ke naskah soal');
  };

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const url = await uploadImage(file);
    if (url) {
      onChange('gambar_url', url);
      toast.success('Gambar soal tersimpan');
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <Button type="button" size="sm" variant={showMath ? 'default' : 'outline'} className="h-8 text-xs" onClick={() => setShowMath((v) => !v)}>
          <Sigma className="w-3.5 h-3.5 mr-1" /> Rumus
        </Button>
        <Button type="button" size="sm" variant={showHarakat ? 'default' : 'outline'} className="h-8 text-xs" onClick={() => setShowHarakat((v) => !v)}>
          <Keyboard className="w-3.5 h-3.5 mr-1" /> Harakat
        </Button>
        <Button type="button" size="sm" variant="outline" className="h-8 text-xs" onClick={() => setShowSymbols((v) => !v)}>
          <Sigma className="w-3.5 h-3.5 mr-1" /> Simbol
        </Button>
        <Button type="button" size="sm" variant={draft.rtl ? 'default' : 'outline'} className="h-8 text-xs" onClick={() => onChange('rtl', !draft.rtl)}>
          <Languages className="w-3.5 h-3.5 mr-1" /> {draft.rtl ? 'RTL Aktif' : 'Arab RTL'}
        </Button>
        <Button type="button" size="sm" variant="outline" className="h-8 text-xs" disabled={uploading} onClick={() => fileRef.current?.click()}>
          {uploading ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <ImagePlus className="w-3.5 h-3.5 mr-1" />} Gambar
        </Button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFilePick} />
      </div>
      <UploadSizeHint guide="question_image" />

      {showMath && <MathToolbar onInsert={handleInsertLatex} />}

      {showHarakat && <HarakatKeyboard onInsert={(ch) => insertHtml(ch)} />}

      {showSymbols && <MathSymbolToolbar onInsert={(sym) => insertHtml(sym)} />}

      <div onPaste={handlePaste}>
        <RichTextInput
          value={draft.pertanyaan || ''}
          onChange={(e) => onChange('pertanyaan', e.target.value)}
          placeholder="Tulis naskah soal di sini. Tempel gambar dengan Ctrl+V."
          inputRef={editorRef}
          className={draft.rtl ? 'min-h-[120px] text-right' : 'min-h-[120px]'}
        />
      </div>
      <p className="text-xs text-gray-500">
        Tip: sisipkan rumus lewat tombol <b>Rumus</b>. Rumus yang diketik manual dengan $...$ juga ikut dirender saat soal ditampilkan.
      </p>

      {draft.gambar_url ? (
        <div className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5">
          <ImageIcon className="w-3.5 h-3.5" />
          <span className="truncate flex-1">Gambar soal terlampir</span>
          <button type="button" className="text-red-600 hover:underline" onClick={() => onChange('gambar_url', '')}>Hapus</button>
        </div>
      ) : null}
    </div>
  );
}