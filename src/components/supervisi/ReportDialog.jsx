import React, { useMemo, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Printer } from 'lucide-react';
import { buildReportHtml } from '@/lib/supervisi/reportHtml';
import { logActivity } from '@/lib/activityLogger';

// Lihat laporan; "Cetak / PDF" membuka dialog cetak (pilih "Simpan sebagai PDF" untuk file PDF)
export default function ReportDialog({ cfg, rec, data, onClose }) {
  const frame = useRef(null);
  const html = useMemo(() => (rec ? buildReportHtml(cfg, rec, data) : ''), [cfg, rec, data]);
  if (!rec) return null;
  const print = () => {
    frame.current?.contentWindow?.focus();
    frame.current?.contentWindow?.print();
    logActivity({ activity_type: 'download', module: cfg.title, description: `Cetak/PDF ${cfg.title}` });
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-5xl w-[96vw] h-[90vh] flex flex-col">
        <DialogHeader className="flex-row items-center justify-between space-y-0 pr-8">
          <DialogTitle className="text-base">{cfg.title}</DialogTitle>
          <Button size="sm" onClick={print}><Printer className="w-4 h-4" /> Cetak / PDF</Button>
        </DialogHeader>
        <iframe ref={frame} title="Laporan" srcDoc={html} className="flex-1 w-full border rounded-lg bg-white" />
      </DialogContent>
    </Dialog>
  );
}