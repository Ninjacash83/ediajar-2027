import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { BANNER_TEMPLATES } from '@/lib/BannerTemplates';
import { Edit3, Save, X, Upload, Plus, ArrowLeft, GripVertical, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

function DraggableText({ box, editMode, onChange, onPositionChange, onDelete }) {
  const elRef = useRef();
  const dragState = useRef(null);

  const startDrag = (clientX, clientY) => {
    const container = elRef.current.parentElement;
    const rect = container.getBoundingClientRect();
    dragState.current = {
      startMouseX: clientX,
      startMouseY: clientY,
      startX: box.x,
      startY: box.y,
      containerW: rect.width,
      containerH: rect.height,
    };
  };

  const moveDrag = useCallback((clientX, clientY) => {
    if (!dragState.current) return;
    const { startMouseX, startMouseY, startX, startY, containerW, containerH } = dragState.current;
    const newX = Math.max(0, Math.min(90, startX + ((clientX - startMouseX) / containerW) * 100));
    const newY = Math.max(0, Math.min(90, startY + ((clientY - startMouseY) / containerH) * 100));
    onPositionChange(box.id, newX, newY);
  }, [box.id, onPositionChange]);

  const endDrag = useCallback(() => {
    dragState.current = null;
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
    document.removeEventListener('touchmove', onTouchMove);
    document.removeEventListener('touchend', onTouchEnd);
  }, []);

  const onMouseMove = useCallback((e) => moveDrag(e.clientX, e.clientY), [moveDrag]);
  const onMouseUp = useCallback(() => endDrag(), [endDrag]);
  const onTouchMove = useCallback((e) => { e.preventDefault(); moveDrag(e.touches[0].clientX, e.touches[0].clientY); }, [moveDrag]);
  const onTouchEnd = useCallback(() => endDrag(), [endDrag]);

  const handleMouseDown = (e) => {
    if (!editMode) return;
    if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON') return;
    e.preventDefault();
    startDrag(e.clientX, e.clientY);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const handleTouchStart = (e) => {
    if (!editMode) return;
    if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON') return;
    startDrag(e.touches[0].clientX, e.touches[0].clientY);
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    document.addEventListener('touchend', onTouchEnd);
  };

  useEffect(() => () => {
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
    document.removeEventListener('touchmove', onTouchMove);
    document.removeEventListener('touchend', onTouchEnd);
  }, []);

  const style = {
    position: 'absolute',
    left: `${box.x}%`,
    top: `${box.y}%`,
    zIndex: editMode ? 30 : 10,
    cursor: editMode ? 'move' : 'default',
    userSelect: editMode ? 'none' : 'auto',
    textAlign: box.textAlign || 'center',
  };

  return (
    <div ref={elRef} style={style} onMouseDown={handleMouseDown} onTouchStart={handleTouchStart}>
      {editMode ? (
        <div className="relative">
          <div className="absolute -top-3 -left-3 w-6 h-6 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg z-50 cursor-move">
            <GripVertical className="w-3 h-3" />
          </div>
          <textarea
            className="bg-white/20 backdrop-blur-sm border-2 border-white/60 rounded-xl px-4 py-2 outline-none resize-none"
            style={{ fontSize: `${box.fontSize}px`, color: box.color, fontWeight: 'bold', minWidth: '200px', maxWidth: '80vw', textAlign: box.textAlign || 'center' }}
            value={box.content}
            onChange={e => onChange(box.id, { content: e.target.value })}
            rows={2}
            onMouseDown={e => e.stopPropagation()}
          />
          <button
            onMouseDown={e => e.stopPropagation()}
            onClick={() => onDelete(box.id)}
            className="absolute -top-3 -right-3 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg z-50"
          >
            <X className="w-3 h-3" />
          </button>
          <div className="absolute -bottom-9 left-0 flex gap-1" onMouseDown={e => e.stopPropagation()}>
            <button onClick={() => onChange(box.id, { fontSize: Math.max(12, box.fontSize - 4) })} className="px-2 py-0.5 bg-black/60 text-white text-xs rounded hover:bg-black/80">A-</button>
            <button onClick={() => onChange(box.id, { fontSize: box.fontSize + 4 })} className="px-2 py-0.5 bg-black/60 text-white text-xs rounded hover:bg-black/80">A+</button>
            <button onClick={() => onChange(box.id, { textAlign: 'left' })} title="Rata Kiri" className={`px-2 py-0.5 text-xs rounded flex items-center ${(box.textAlign||'center')==='left' ? 'bg-white text-black' : 'bg-black/60 text-white hover:bg-black/80'}`}><AlignLeft className="w-3 h-3" /></button>
            <button onClick={() => onChange(box.id, { textAlign: 'center' })} title="Rata Tengah" className={`px-2 py-0.5 text-xs rounded flex items-center ${(box.textAlign||'center')==='center' ? 'bg-white text-black' : 'bg-black/60 text-white hover:bg-black/80'}`}><AlignCenter className="w-3 h-3" /></button>
            <button onClick={() => onChange(box.id, { textAlign: 'right' })} title="Rata Kanan" className={`px-2 py-0.5 text-xs rounded flex items-center ${(box.textAlign||'center')==='right' ? 'bg-white text-black' : 'bg-black/60 text-white hover:bg-black/80'}`}><AlignRight className="w-3 h-3" /></button>
          </div>
        </div>
      ) : (
        <span style={{ fontSize: `${box.fontSize}px`, color: box.color, fontWeight: 'bold', whiteSpace: 'pre-wrap', textShadow: '0 2px 8px rgba(0,0,0,0.5)', textAlign: box.textAlign || 'center', display: 'block' }}>
          {box.content}
        </span>
      )}
    </div>
  );
}

export default function FullscreenBanner() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [editMode, setEditMode] = useState(false);
  const [allBoxes, setAllBoxes] = useState([]);
  const [uploadingBg, setUploadingBg] = useState(false);
  const [pendingBgUrl, setPendingBgUrl] = useState(null);
  const fileRef = useRef();

  const { data: banners = [] } = useQuery({
    queryKey: ['banners'],
    queryFn: () => base44.entities.Banner.list('-created_date'),
    refetchInterval: 10000,
  });

  const activeBanner = banners.find(b => b.aktif) || null;
  const tmpl = activeBanner ? BANNER_TEMPLATES.find(t => t.id === activeBanner.template_id) : null;

  const buildAllBoxes = (banner, template) => {
    if (!banner || !template) return [];
    let saved = [];
    try { saved = JSON.parse(banner.text_elements_json || '[]'); } catch {}
    const boxes = template.textElements
      .map(el => {
        const s = saved.find(s => s.id === el.id && !s.custom);
        if (s?.deleted) return null;
        return {
          id: el.id,
          content: s?.content ?? el.defaultContent,
          x: s?.x ?? el.defaultX ?? 10,
          y: s?.y ?? el.defaultY ?? 10,
          fontSize: s?.fontSize ?? el.defaultFontSize ?? 32,
          color: s?.color ?? el.defaultColor ?? '#ffffff',
          textAlign: s?.textAlign ?? 'center',
          custom: false,
        };
      })
      .filter(Boolean);
    const customBoxes = saved.filter(s => s.custom && !s.deleted);
    return [...boxes, ...customBoxes];
  };

  useEffect(() => {
    if (activeBanner) {
      setAllBoxes(buildAllBoxes(activeBanner, tmpl));
    }
  }, [activeBanner?.id, activeBanner?.text_elements_json]);

  const handleEnterEdit = () => {
    setEditMode(true);
  };

  const handleChange = useCallback((id, updates) => {
    setAllBoxes(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
  }, []);

  const handlePositionChange = useCallback((id, x, y) => {
    setAllBoxes(prev => prev.map(b => b.id === id ? { ...b, x, y } : b));
  }, []);

  const handleDelete = useCallback((id) => {
    setAllBoxes(prev => prev.map(b => {
      if (b.id !== id) return b;
      if (b.custom) return null;
      return { ...b, deleted: true };
    }).filter(Boolean));
  }, []);

  const handleAddTextBox = () => {
    setAllBoxes(prev => [...prev, {
      id: `custom_${Date.now()}`,
      content: 'Teks Baru',
      x: 10,
      y: 80,
      fontSize: 32,
      color: '#ffffff',
      textAlign: 'center',
      custom: true,
    }]);
  };

  const handleSave = async () => {
    if (!activeBanner) return;
    // Sertakan box yang deleted agar saat reload tetap diketahui statusnya
    const deletedIds = new Set();
    const tmplElements = tmpl?.textElements || [];
    tmplElements.forEach(el => {
      const inBoxes = allBoxes.find(b => b.id === el.id);
      if (!inBoxes) deletedIds.add(el.id);
    });
    const deletedEntries = [...deletedIds].map(id => ({ id, deleted: true }));
    const toSave = [...allBoxes, ...deletedEntries];
    const updateData = { text_elements_json: JSON.stringify(toSave) };
    if (pendingBgUrl) updateData.gambar_url = pendingBgUrl;
    await base44.entities.Banner.update(activeBanner.id, updateData);
    qc.invalidateQueries(['banners']);
    setEditMode(false);
    setPendingBgUrl(null);
    toast.success('Banner disimpan!');
  };

  const handleUploadBg = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingBg(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setPendingBgUrl(file_url);
    setUploadingBg(false);
    toast.success('Background diperbarui!');
  };

  const bgUrl = editMode && pendingBgUrl ? pendingBgUrl : activeBanner?.gambar_url;

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ fontFamily: 'sans-serif' }}>
      {/* Background */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{ background: bgUrl ? `url(${bgUrl}) center/cover no-repeat` : (tmpl?.background || '#111827') }}
      />
      {bgUrl && <div className="absolute inset-0 bg-black/40" />}

      {/* All Text Boxes */}
      <div className="absolute inset-0">
        {allBoxes.filter(b => !b.deleted).map(box => (
          <DraggableText
            key={box.id}
            box={box}
            editMode={editMode}
            onChange={handleChange}
            onPositionChange={handlePositionChange}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {!activeBanner && (
        <div className="absolute inset-0 flex items-center justify-center text-white/50 text-3xl font-semibold">
          Belum ada banner aktif
        </div>
      )}

      {/* Back Button */}
      <button
        onClick={() => navigate('/BannerManager')}
        className="absolute top-4 left-4 z-50 flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white backdrop-blur-md border border-white/20 text-sm font-semibold transition-all"
      >
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>

      {/* Toolbar */}
      <div className="absolute top-4 right-4 flex items-center gap-2 z-50">
        {!editMode ? (
          <button
            onClick={handleEnterEdit}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white backdrop-blur-md border border-white/20 text-sm font-semibold transition-all"
          >
            <Edit3 className="w-4 h-4" /> Edit
          </button>
        ) : (
          <>
            <button
              onClick={handleAddTextBox}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/90 hover:bg-blue-600 text-white backdrop-blur-md text-sm font-semibold transition-all"
            >
              <Plus className="w-4 h-4" /> Tambah Teks
            </button>
            {activeBanner?.template_id === 'custom_bg' && (
              <>
                <button
                  onClick={() => fileRef.current?.click()}
                  disabled={uploadingBg}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white backdrop-blur-md border border-white/20 text-sm font-semibold transition-all"
                >
                  <Upload className="w-4 h-4" />
                  {uploadingBg ? 'Uploading...' : 'Ganti BG'}
                </button>
                <span className="text-[10px] text-white/70 max-w-[180px] leading-tight">JPG/PNG · maks 2 MB · 1920×1080 px</span>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUploadBg} />
              </>
            )}
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500/90 hover:bg-green-600 text-white backdrop-blur-md text-sm font-semibold transition-all"
            >
              <Save className="w-4 h-4" /> Simpan
            </button>
            <button
              onClick={() => { setEditMode(false); setPendingBgUrl(null); setAllBoxes(buildAllBoxes(activeBanner, tmpl)); }}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white backdrop-blur-md border border-white/20 text-sm font-semibold transition-all"
            >
              <X className="w-4 h-4" /> Batal
            </button>
          </>
        )}
      </div>

      {editMode && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-yellow-400/90 text-yellow-900 text-sm font-bold backdrop-blur-sm">
          ✏️ Mode Edit — Drag untuk pindah, ✕ untuk hapus
        </div>
      )}
    </div>
  );
}