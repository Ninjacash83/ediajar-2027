import React, { useState, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import PageHeader from '@/components/ui/PageHeader';
import { TrendingUp, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function AccreditationScore() {
  const { canEdit } = usePageLock('accreditation_score');
  const { schoolWord } = useSchoolTerminology();
  const [instruments, setInstruments] = useState([]);
  const [editOpen, setEditOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const data = await base44.entities.AccreditationInstrument.list();
    setInstruments(data);
  };

  const stats = useMemo(() => {
    const terpenuhi = instruments.filter(i => i.status === 'Terpenuhi').length;
    const proses = instruments.filter(i => i.status === 'Dalam Proses').length;
    const belum = instruments.filter(i => i.status === 'Belum').length;
    const totalBobot = instruments.reduce((s, i) => s + (i.status === 'Terpenuhi' ? i.bobot : 0), 0);
    const maxBobot = instruments.reduce((s, i) => s + i.bobot, 0);
    const persentase = maxBobot > 0 ? Math.round((totalBobot / maxBobot) * 100) : 0;
    const predikat = persentase >= 91 ? 'A (Unggul)' : persentase >= 81 ? 'B (Baik)' : persentase >= 71 ? 'C (Cukup)' : 'D (Kurang)';
    return { terpenuhi, proses, belum, totalBobot, maxBobot, persentase, predikat };
  }, [instruments]);

  const openScoreDialog = (item) => {
    setEditItem({ ...item });
    setEditOpen(true);
  };

  const handleScoreSave = async () => {
    await base44.entities.AccreditationInstrument.update(editItem.id, { status: editItem.status, catatan: editItem.catatan });
    setEditOpen(false);
    loadData();
  };

  const groupedByStandar = useMemo(() => {
    const groups = {};
    instruments.forEach(i => {
      if (!groups[i.standar]) groups[i.standar] = [];
      groups[i.standar].push(i);
    });
    return groups;
  }, [instruments]);

  return (
    <div className="space-y-4">
      <PageHeader title="Penilaian Akreditasi" description={`Progres dan hasil penilaian akreditasi ${schoolWord.toLowerCase()}`} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{stats.persentase}%</p>
            <p className="text-sm text-muted-foreground">Skor Akreditasi</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold">{stats.predikat}</p>
            <p className="text-sm text-muted-foreground">Predikat</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{stats.terpenuhi}</p>
            <p className="text-sm text-muted-foreground">Terpenuhi</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-red-600">{stats.belum}</p>
            <p className="text-sm text-muted-foreground">Belum</p>
          </CardContent>
        </Card>
      </div>

      {Object.entries(groupedByStandar).map(([standar, items]) => {
        const t = items.filter(i => i.status === 'Terpenuhi').length;
        const b = items.filter(i => i.status === 'Belum').length;
        return (
          <Card key={standar}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">{standar}</CardTitle>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-green-600">{t} ✓</span>
                  <span className="text-red-600">{b} ✗</span>
                  <span className="text-muted-foreground">/ {items.length}</span>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full transition-all" style={{ width: `${items.length > 0 ? Math.round((t / items.length) * 100) : 0}%` }}></div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {items.map(item => (
                <div key={item.id} className="flex items-center justify-between px-4 py-2 border-t text-sm hover:bg-gray-50 cursor-pointer" onClick={() => canEdit && openScoreDialog(item)}>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground w-14">{item.butir}</span>
                    <span className="truncate max-w-xs">{item.indikator?.slice(0, 60)}</span>
                  </div>
                  <span className={`text-xs font-medium ${item.status === 'Terpenuhi' ? 'text-green-600' : item.status === 'Dalam Proses' ? 'text-amber-600' : 'text-red-600'}`}>{item.status}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Penilaian Butir</DialogTitle></DialogHeader>
          {editItem && (
            <div className="space-y-3">
              <div><Label>Butir</Label><p className="text-sm">{editItem.butir}</p></div>
              <div><Label>Standar</Label><p className="text-sm">{editItem.standar}</p></div>
              <div>
                <Label>Status</Label>
                <Select value={editItem.status} onValueChange={v => setEditItem({ ...editItem, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Terpenuhi">Terpenuhi</SelectItem>
                    <SelectItem value="Belum">Belum</SelectItem>
                    <SelectItem value="Dalam Proses">Dalam Proses</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Catatan</Label><Input value={editItem.catatan || ''} onChange={e => setEditItem({ ...editItem, catatan: e.target.value })} placeholder="Catatan penilaian..." /></div>
            </div>
          )}
          <DialogFooter><Button onClick={handleScoreSave}>Simpan</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}