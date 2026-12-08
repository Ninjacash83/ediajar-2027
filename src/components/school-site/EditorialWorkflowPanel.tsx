'use client';

import React, { useState } from 'react';
import {
  PenLine,
  Send,
  Clock,
  CheckCircle2,
  Archive,
  History,
  RotateCcw,
  ShieldCheck,
  Plus,
  X,
  FileText,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  type EditorialCategory,
  type EditorialPost,
  type EditorialRevision,
  type EditorialStatus,
  sanitizeHtmlViaServer,
} from '@/lib/ehumasStudioStore';

interface EditorialWorkflowPanelProps {
  posts: EditorialPost[];
  onSavePost: (post: EditorialPost) => Promise<void> | void;
}

const STATUS_BADGE: Record<EditorialStatus, string> = {
  Draft: 'bg-slate-100 text-slate-700 border-slate-200',
  'Menunggu Review': 'bg-amber-50 text-amber-800 border-amber-200',
  Terjadwal: 'bg-blue-50 text-blue-700 border-blue-200',
  Terbit: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Arsip: 'bg-slate-200 text-slate-600 border-slate-300',
};

function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export default function EditorialWorkflowPanel({
  posts,
  onSavePost,
}: EditorialWorkflowPanelProps) {
  const [filterCategory, setFilterCategory] = useState<'Semua' | EditorialCategory>('Semua');
  const [filterStatus, setFilterStatus] = useState<'Semua' | EditorialStatus>('Semua');
  const [activePostId, setActivePostId] = useState<string>(posts[0]?.id || '');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const selectedPost = posts.find((p) => p.id === activePostId) || null;

  const [category, setCategory] = useState<EditorialCategory>(selectedPost?.category || 'Pengumuman');
  const [title, setTitle] = useState<string>(selectedPost?.title || '');
  const [contentHtml, setContentHtml] = useState<string>(selectedPost?.contentHtml || '');
  const [scheduledAt, setScheduledAt] = useState<string>(selectedPost?.scheduledAt || '');
  const [saving, setSaving] = useState(false);
  const [lastSanitizedNote, setLastSanitizedNote] = useState<string>('');

  const loadIntoEditor = (post: EditorialPost) => {
    setActivePostId(post.id);
    setCategory(post.category);
    setTitle(post.title);
    setContentHtml(post.contentHtml);
    setScheduledAt(post.scheduledAt || '');
    setLastSanitizedNote('');
  };

  const startNewPost = () => {
    setActivePostId('');
    setCategory('Berita');
    setTitle('');
    setContentHtml('<p>Tulis isi konten di sini...</p>');
    setScheduledAt('');
    setLastSanitizedNote('');
  };

  const handleAction = async (nextStatus: EditorialStatus, note: string) => {
    if (!title.trim()) {
      toast.error('Judul konten wajib diisi');
      return;
    }
    if (nextStatus === 'Terjadwal' && !scheduledAt) {
      toast.error('Pilih tanggal & waktu jadwal terbit terlebih dahulu');
      return;
    }

    setSaving(true);
    try {
      const { sanitizedHtml, sanitizedByServer } = await sanitizeHtmlViaServer(contentHtml);
      setContentHtml(sanitizedHtml);
      setLastSanitizedNote(
        sanitizedByServer
          ? 'HTML dibersihkan otomatis oleh server (/api/ehumas/sanitize-html)'
          : 'HTML dibersihkan otomatis oleh sanitizer lokal'
      );

      const now = new Date().toISOString();
      const nextVersion = selectedPost ? selectedPost.version + 1 : 1;
      const newRevision: EditorialRevision = {
        version: nextVersion,
        title: title.trim(),
        contentHtml: sanitizedHtml,
        status: nextStatus,
        updatedAt: now,
        editorName: 'Admin Humas',
        note,
      };

      const payload: EditorialPost = {
        id: selectedPost?.id || `post-${Date.now()}`,
        category,
        title: title.trim(),
        contentHtml: sanitizedHtml,
        status: nextStatus,
        version: nextVersion,
        scheduledAt: nextStatus === 'Terjadwal' ? scheduledAt : selectedPost?.scheduledAt,
        publishedAt: nextStatus === 'Terbit' ? now : selectedPost?.publishedAt,
        updatedAt: now,
        revisions: [...(selectedPost?.revisions || []), newRevision],
      };

      await onSavePost(payload);
      setActivePostId(payload.id);
      toast.success(
        nextStatus === 'Terbit'
          ? `Konten diterbitkan (Terbit, Versi ${nextVersion})`
          : `Status diperbarui ke ${nextStatus} (Versi ${nextVersion})`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreRevision = async (rev: EditorialRevision) => {
    setTitle(rev.title);
    setContentHtml(rev.contentHtml);
    setDrawerOpen(false);
    toast.success(`Versi ${rev.version} dimuat ke editor. Klik simpan/terbitkan untuk menerapkan.`);
  };

  const filteredPosts = posts.filter((p) => {
    if (filterCategory !== 'Semua' && p.category !== filterCategory) return false;
    if (filterStatus !== 'Semua' && p.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Post List */}
      <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Daftar Konten Redaksi</h3>
            <p className="text-[11px] text-slate-500">5 Status Editorial &amp; Revisi Berversi</p>
          </div>
          <button
            type="button"
            onClick={startNewPost}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            Baru
          </button>
        </div>

        {/* Category & Status Filters */}
        <div className="grid grid-cols-2 gap-2">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as 'Semua' | EditorialCategory)}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="Semua">Semua Jenis</option>
            <option value="Berita">Berita</option>
            <option value="Pengumuman">Pengumuman</option>
            <option value="Agenda">Agenda</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as 'Semua' | EditorialStatus)}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="Semua">Semua Status</option>
            <option value="Draft">Draft</option>
            <option value="Menunggu Review">Menunggu Review</option>
            <option value="Terjadwal">Terjadwal</option>
            <option value="Terbit">Terbit</option>
            <option value="Arsip">Arsip</option>
          </select>
        </div>

        {/* Items */}
        <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
          {filteredPosts.map((post) => {
            const isSelected = post.id === activePostId;
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => loadIntoEditor(post)}
                className={`w-full text-left p-3 rounded-xl border transition-all ${
                  isSelected
                    ? 'bg-blue-50/70 border-[#2563EB]'
                    : 'bg-slate-50/60 border-slate-200/80 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {post.category}
                  </span>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${STATUS_BADGE[post.status]}`}
                  >
                    {post.status === 'Terbit' ? `Terbit, Versi ${post.version}` : post.status}
                  </span>
                </div>
                <p className="font-bold text-xs text-slate-900 line-clamp-2">{post.title}</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {post.revisions.length} revisi &middot;{' '}
                  {new Date(post.updatedAt).toLocaleDateString('id-ID')}
                </p>
              </button>
            );
          })}
          {filteredPosts.length === 0 && (
            <p className="text-xs text-slate-400 text-center py-8">
              Belum ada konten pada filter ini.
            </p>
          )}
        </div>
      </div>

      {/* Right: Unified Editor */}
      <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <PenLine className="w-4 h-4 text-[#2563EB]" />
            <h3 className="font-bold text-sm text-slate-900">
              {selectedPost ? `Edit Konten (Versi ${selectedPost.version})` : 'Tulis Konten Baru'}
            </h3>
            {selectedPost && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${STATUS_BADGE[selectedPost.status]}`}
              >
                {selectedPost.status === 'Terbit'
                  ? `Terbit, Versi ${selectedPost.version}`
                  : selectedPost.status}
              </span>
            )}
          </div>

          {selectedPost && (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
            >
              <History className="w-3.5 h-3.5" />
              Riwayat Revisi ({selectedPost.revisions.length})
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as EditorialCategory)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold"
            >
              <option value="Pengumuman">Pengumuman</option>
              <option value="Berita">Berita</option>
              <option value="Agenda">Agenda</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Konten</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Jadwal Penilaian Akhir Semester..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-slate-700">
              Isi Konten (HTML — dibersihkan otomatis di server)
            </label>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
              <ShieldCheck className="w-3.5 h-3.5" />
              Auto HTML Sanitizer
            </span>
          </div>
          <textarea
            rows={7}
            value={contentHtml}
            onChange={(e) => setContentHtml(e.target.value)}
            placeholder="<p>Tulis pengumuman, berita, atau tempel tabel jadwal di sini...</p>"
            className="w-full rounded-xl border border-slate-200 p-3 text-xs font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
          {lastSanitizedNote && (
            <p className="text-[11px] text-emerald-700 font-medium mt-1">{lastSanitizedNote}</p>
          )}
        </div>

        {/* Live Sanitized Preview */}
        <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
            <FileText className="w-3 h-3" />
            Pratinjau Konten
          </p>
          <div
            className="prose prose-sm max-w-none text-slate-700 text-xs sm:text-sm"
            dangerouslySetInnerHTML={{ __html: contentHtml }}
          />
        </div>

        {/* Schedule Input + Workflow Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" />
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleAction('Draft', 'Disimpan sebagai Draft')}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
            >
              Simpan Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleAction('Menunggu Review', 'Diajukan untuk review editor')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold"
            >
              <Send className="w-3.5 h-3.5" />
              Ajukan Review
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleAction('Terjadwal', `Dijadwalkan tayang ${scheduledAt}`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#2563EB] border border-blue-200 text-xs font-semibold"
            >
              <Clock className="w-3.5 h-3.5" />
              Jadwalkan
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleAction('Terbit', 'Diterbitkan ke website publik')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-semibold shadow-xs"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Terbitkan
            </button>
            {selectedPost && selectedPost.status !== 'Arsip' && (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleAction('Arsip', 'Diarsipkan dari beranda publik')}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold"
              >
                <Archive className="w-3.5 h-3.5" />
                Arsipkan
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Revision History Slide-Over Drawer */}
      {drawerOpen && selectedPost && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white h-full shadow-2xl p-6 overflow-y-auto flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-base text-slate-900">Riwayat Revisi Berversi</h3>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{selectedPost.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 py-4 flex-1">
              {[...selectedPost.revisions].reverse().map((rev) => {
                const currentText = stripHtmlTags(contentHtml);
                const revText = stripHtmlTags(rev.contentHtml);
                const isSame = currentText === revText && title === rev.title;

                return (
                  <div
                    key={rev.version}
                    className="rounded-2xl border border-slate-200/80 p-4 bg-slate-50/60 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                        Versi {rev.version}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${STATUS_BADGE[rev.status]}`}
                        >
                          {rev.status}
                        </span>
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(rev.updatedAt).toLocaleString('id-ID')}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-slate-800">{rev.title}</p>
                    <p className="text-[11px] text-slate-500">
                      {rev.editorName} — {rev.note}
                    </p>

                    {/* Compact Diff Preview */}
                    <div className="rounded-lg bg-white border border-slate-200 p-2.5 text-[11px] text-slate-600 line-clamp-3">
                      {revText || '(Konten kosong)'}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] font-semibold text-slate-400">
                        {isSame ? 'Sama dengan editor saat ini' : 'Berbeda dari editor saat ini'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRestoreRevision(rev)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-[11px] font-semibold"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Pulihkan Versi {rev.version}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
