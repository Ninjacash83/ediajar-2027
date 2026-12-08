import React, { useState } from 'react';
import { Paperclip } from 'lucide-react';
import { toast } from 'sonner';
import { base44 } from '@/api/base44Client';

export default function BuktiLink({ uri, label = 'Lihat bukti' }) {
  const [loading, setLoading] = useState(false);

  const open = async () => {
    setLoading(true);
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: uri, expires_in: 300 });
      window.open(signed_url, '_blank', 'noopener');
    } catch {
      toast.error('Bukti tidak dapat dibuka');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={open}
      disabled={loading}
      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600 hover:bg-slate-200 disabled:opacity-60"
    >
      <Paperclip className="h-3 w-3" />
      {loading ? 'Membuka...' : label}
    </button>
  );
}