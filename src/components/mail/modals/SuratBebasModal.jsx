import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Printer } from 'lucide-react';
import { format } from 'date-fns';
import { buildKopHtml, BASE_CSS, formatTanggal, printHtml, buildTtdHtml } from './printUtils';

// Toolbar button helper
function ToolBtn({ title, onClick, children, active }) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={e => { e.preventDefault(); onClick(); }}
      className={`px-2 py-1 text-sm rounded border hover:bg-gray-200 transition-colors ${active ? 'bg-gray-300 border-gray-400' : 'bg-white border-gray-300'}`}
    >
      {children}
    </button>
  );
}

let savedRange = null;

function saveSelection() {
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0) savedRange = sel.getRangeAt(0).cloneRange();
}

function restoreSelection() {
  if (!savedRange) return false;
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(savedRange);
  return true;
}

function exec(cmd, val = null) {
  document.execCommand(cmd, false, val);
}

function insertTableAtCursor(editorEl, rows, cols) {
  // Build table element
  const table = document.createElement('table');
  table.style.cssText = 'border-collapse:collapse;width:100%;margin:8px 0;';
  for (let r = 0; r < rows; r++) {
    const tr = document.createElement('tr');
    for (let c = 0; c < cols; c++) {
      const td = document.createElement('td');
      td.style.cssText = 'border:1px solid #555;padding:6px 10px;min-width:60px;';
      td.innerHTML = '&nbsp;';
      tr.appendChild(td);
    }
    table.appendChild(tr);
  }
  const br = document.createElement('p');
  br.innerHTML = '<br>';

  // Try to insert at saved cursor position
  if (savedRange) {
    restoreSelection();
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      range.deleteContents();
      range.insertNode(br);
      range.insertNode(table);
      // Move cursor after table
      const newRange = document.createRange();
      newRange.setStartAfter(br);
      newRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(newRange);
      savedRange = null;
      return;
    }
  }
  // Fallback: append to editor
  editorEl.appendChild(table);
  editorEl.appendChild(br);
}

export default function SuratBebasModal({ open, onClose, schoolProfile, teachers = [] }) {
  const [form, setForm] = useState({
    judul: '',
    nomor: '',
    tanggal: format(new Date(), 'yyyy-MM-dd'),
    perihal: '',
    kota: '',
  });
  const editorRef = useRef(null);
  const [showTablePicker, setShowTablePicker] = useState(false);
  const [tableSize, setTableSize] = useState({ r: 0, c: 0 });

  useEffect(() => {
    if (open) {
      setForm(f => ({
        ...f,
        kota: schoolProfile?.kabupaten || '',
        tanggal: format(new Date(), 'yyyy-MM-dd'),
      }));
      // clear editor
      setTimeout(() => {
        if (editorRef.current) editorRef.current.innerHTML = '';
      }, 50);
    }
  }, [open, schoolProfile]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const namaKepala = schoolProfile?.kepala_sekolah || teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nama || '';
  const nipKepala = teachers.find(t => t.jabatan === 'Kepala Sekolah')?.nip || '';

  const handlePrint = () => {
    const school = schoolProfile || {};
    const isiHtml = editorRef.current?.innerHTML || '';
    const html = `<!DOCTYPE html>
<html>
<head>
  <title>Surat</title>
  <style>
    ${BASE_CSS}
    table { border-collapse: collapse; width: 100%; margin: 8px 0; }
    table td, table th { border: 1px solid #555; padding: 4px 8px; }
    ol, ul { padding-left: 1.5em; margin: 4px 0; }
    blockquote { border-left: 3px solid #ccc; padding-left: 10px; color: #555; margin: 6px 0; }
  </style>
</head>
<body>
  ${buildKopHtml(school)}
  <div class="judul"><h2>${form.judul ? form.judul.toUpperCase() : 'SURAT'}</h2></div>
  ${form.nomor ? `<div class="nomor">Nomor : ${form.nomor}</div>` : ''}
  ${form.perihal ? `<div class="nomor" style="margin-bottom:16px;">Perihal : ${form.perihal}</div>` : ''}
  <div style="line-height:1.9;">${isiHtml}</div>
  ${buildTtdHtml({
    kota: form.kota,
    tanggal: form.tanggal,
    namaKepala,
    nipKepala,
    school,
    qrData: `Surat | No: ${form.nomor} | Perihal: ${form.perihal} | Sekolah: ${school.nama_sekolah || ''} | Tanggal: ${formatTanggal(form.tanggal)}`,
  })}
</body>
</html>`;
    printHtml(html, school);
  };

  const FONT_SIZES = ['1', '2', '3', '4', '5', '6', '7'];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-blue-600" />
            Surat Bebas / Kosong
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 py-2">
          {/* Form fields */}
          <div>
            <Label className="text-xs text-gray-600 mb-1 block">Judul Surat</Label>
            <Input value={form.judul} onChange={e => set('judul', e.target.value)} placeholder="Contoh: SURAT KETERANGAN, SURAT TUGAS, dll..." />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-gray-600 mb-1 block">Nomor Surat</Label>
              <Input value={form.nomor} onChange={e => set('nomor', e.target.value)} placeholder="Nomor surat..." />
            </div>
            <div>
              <Label className="text-xs text-gray-600 mb-1 block">Tanggal</Label>
              <Input type="date" value={form.tanggal} onChange={e => set('tanggal', e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-gray-600 mb-1 block">Kota</Label>
              <Input value={form.kota} onChange={e => set('kota', e.target.value)} placeholder="Nama kota..." />
            </div>
            <div>
              <Label className="text-xs text-gray-600 mb-1 block">Perihal</Label>
              <Input value={form.perihal} onChange={e => set('perihal', e.target.value)} placeholder="Perihal surat..." />
            </div>
          </div>

          {/* Rich Text Editor */}
          <div>
            <Label className="text-xs text-gray-600 mb-1 block">Isi Surat</Label>
            <div className="border rounded-md overflow-hidden shadow-sm">
              {/* Toolbar */}
              <div className="flex flex-wrap gap-1 p-2 bg-gray-50 border-b">
                <ToolBtn title="Bold" onClick={() => exec('bold')}><b>B</b></ToolBtn>
                <ToolBtn title="Italic" onClick={() => exec('italic')}><i>I</i></ToolBtn>
                <ToolBtn title="Underline" onClick={() => exec('underline')}><u>U</u></ToolBtn>
                <ToolBtn title="Strikethrough" onClick={() => exec('strikeThrough')}><s>S</s></ToolBtn>
                <div className="w-px bg-gray-300 mx-1" />
                <ToolBtn title="Align Left" onClick={() => exec('justifyLeft')}>⬅</ToolBtn>
                <ToolBtn title="Align Center" onClick={() => exec('justifyCenter')}>≡</ToolBtn>
                <ToolBtn title="Align Right" onClick={() => exec('justifyRight')}>➡</ToolBtn>
                <ToolBtn title="Justify" onClick={() => exec('justifyFull')}>☰</ToolBtn>
                <div className="w-px bg-gray-300 mx-1" />
                <ToolBtn title="Ordered List" onClick={() => exec('insertOrderedList')}>1.</ToolBtn>
                <ToolBtn title="Unordered List" onClick={() => exec('insertUnorderedList')}>•</ToolBtn>
                <ToolBtn title="Indent" onClick={() => exec('indent')}>→</ToolBtn>
                <ToolBtn title="Outdent" onClick={() => exec('outdent')}>←</ToolBtn>
                <div className="w-px bg-gray-300 mx-1" />
                {/* Font size */}
                <select
                  className="text-xs border border-gray-300 rounded px-1 py-1 bg-white"
                  title="Ukuran Font"
                  onChange={e => exec('fontSize', e.target.value)}
                  defaultValue=""
                >
                  <option value="" disabled>Ukuran</option>
                  <option value="1">8pt</option>
                  <option value="2">10pt</option>
                  <option value="3">12pt (Normal)</option>
                  <option value="4">14pt</option>
                  <option value="5">18pt</option>
                  <option value="6">24pt</option>
                  <option value="7">36pt</option>
                </select>
                {/* Heading */}
                <select
                  className="text-xs border border-gray-300 rounded px-1 py-1 bg-white"
                  title="Heading"
                  onChange={e => { exec('formatBlock', e.target.value); }}
                  defaultValue=""
                >
                  <option value="" disabled>Heading</option>
                  <option value="p">Normal</option>
                  <option value="h1">H1</option>
                  <option value="h2">H2</option>
                  <option value="h3">H3</option>
                </select>
                {/* Color */}
                <label className="flex items-center gap-1 text-xs border border-gray-300 rounded px-2 py-1 bg-white cursor-pointer" title="Warna Teks">
                  A
                  <input type="color" className="w-4 h-4 border-none p-0 cursor-pointer" onChange={e => exec('foreColor', e.target.value)} />
                </label>
                {/* Highlight */}
                <label className="flex items-center gap-1 text-xs border border-gray-300 rounded px-2 py-1 bg-white cursor-pointer" title="Highlight">
                  🖌
                  <input type="color" className="w-4 h-4 border-none p-0 cursor-pointer" onChange={e => exec('hiliteColor', e.target.value)} />
                </label>
                <div className="w-px bg-gray-300 mx-1" />
                {/* Table picker */}
                <div className="relative">
                  <ToolBtn title="Sisipkan Tabel" onClick={() => setShowTablePicker(v => !v)}>⊞ Tabel</ToolBtn>
                  {showTablePicker && (
                    <div className="absolute top-8 left-0 z-50 bg-white border rounded shadow-lg p-2">
                      <p className="text-xs text-gray-500 mb-2">Pilih ukuran tabel ({tableSize.r}×{tableSize.c})</p>
                      <div className="grid gap-0.5" style={{ gridTemplateColumns: 'repeat(8, 20px)' }}>
                        {Array.from({ length: 6 }, (_, r) =>
                          Array.from({ length: 8 }, (_, c) => (
                            <div
                              key={`${r}-${c}`}
                              onMouseEnter={() => setTableSize({ r: r + 1, c: c + 1 })}
                              onClick={() => {
                                insertTableAtCursor(editorRef.current, tableSize.r, tableSize.c);
                                setShowTablePicker(false);
                                setTableSize({ r: 0, c: 0 });
                              }}
                              className={`w-5 h-5 border cursor-pointer ${r < tableSize.r && c < tableSize.c ? 'bg-blue-200 border-blue-400' : 'bg-gray-100 border-gray-300'}`}
                            />
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <ToolBtn title="Sisipkan Garis Horizontal" onClick={() => exec('insertHorizontalRule')}>― HR</ToolBtn>
                <div className="w-px bg-gray-300 mx-1" />
                <ToolBtn title="Hapus Format" onClick={() => exec('removeFormat')}>✕ Format</ToolBtn>
              </div>

              {/* Editable area */}
              <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                className="p-3 min-h-[280px] focus:outline-none text-sm"
                style={{ lineHeight: '1.8', fontFamily: 'Arial, sans-serif' }}
                onKeyUp={saveSelection}
                onMouseUp={saveSelection}
                onBlur={saveSelection}
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Gunakan toolbar di atas untuk format teks, sisipkan tabel, daftar, heading, warna, dan lainnya.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700">
            <Printer className="w-4 h-4 mr-2" />
            Cetak Surat
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}