import React, { useState, useEffect, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import moment from 'moment';
import { SkipForward, RotateCcw, CheckCircle, Coffee, PowerOff, Users, Clock, Monitor, QrCode, ExternalLink, Link as LinkIcon } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { speakCall, primeVoices } from '@/lib/queueVoice';
import { createPageUrl } from '@/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';

export default function OfficerPanel() {
  const { canEdit } = usePageLock('officer_panel');
  const [counters, setCounters] = useState([]);
  const [selectedCounter, setSelectedCounter] = useState('');
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [savedRate, setSavedRate] = useState(0.85);
  const [showQR, setShowQR] = useState(false);
  const publicUrl = window.location.origin + createPageUrl('PublicOfficerPanel');

  const today = moment().format('YYYY-MM-DD');

  useEffect(() => {
    const loadCounters = () => base44.entities.QueueCounter.filter({ status: 'Aktif' }).then(setCounters);
    loadCounters();
    base44.entities.AppSettings.list().then(r => {
      if (r[0]?.queue_sound) {
        try { setSavedRate(JSON.parse(r[0].queue_sound).rate || 0.85); } catch {}
      }
    });
    primeVoices();
    const unsub = base44.entities.QueueCounter.subscribe(() => loadCounters());
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!selectedCounter) return;
    loadTickets();
    const unsub = base44.entities.QueueTicket.subscribe(() => loadTickets());
    return () => unsub();
  }, [selectedCounter]);

  const loadTickets = async () => {
    if (!selectedCounter) return;
    const selected = await base44.entities.QueueCounter.get(selectedCounter);
    if (!selected) return;
    const all = await base44.entities.QueueTicket.filter({ tanggal: today, jenis_layanan_id: selected.jenis_layanan_id }, 'created_date', 200);
    setTickets(all);
  };

  const counter = counters.find(c => c.id === selectedCounter);

  const waitingTickets = useMemo(() => tickets.filter(t => t.status === 'Menunggu'), [tickets]);
  const currentTicket = useMemo(() => tickets.find(t => t.status === 'Dipanggil' && t.loket_id === selectedCounter), [tickets, selectedCounter]);
  const historyToday = useMemo(() => tickets.filter(t => (t.status === 'Selesai' || t.status === 'Terlewati') && t.loket_id === selectedCounter).slice(0, 20), [tickets, selectedCounter]);

  const callNext = async () => {
    if (!counter || waitingTickets.length === 0) return;
    setLoading(true);
    const next = waitingTickets[0];
    await base44.entities.QueueTicket.update(next.id, { status: 'Dipanggil', loket_id: counter.id, jam_panggil: moment().format('HH:mm') });
    await base44.entities.QueueCounter.update(counter.id, { nomor_saat_ini: next.nomor_antrian });
    doSpeakCall(next.nomor_antrian, counter.nama);
    loadTickets();
    setLoading(false);
  };

  const recallCurrent = async () => {
    if (!currentTicket || !counter) return;
    doSpeakCall(currentTicket.nomor_antrian, counter.nama);
  };

  const skipCurrent = async () => {
    if (!currentTicket) return;
    setLoading(true);
    await base44.entities.QueueTicket.update(currentTicket.id, { status: 'Terlewati' });
    await base44.entities.QueueCounter.update(counter.id, { nomor_saat_ini: '' });
    loadTickets();
    setLoading(false);
  };

  const completeCurrent = async () => {
    if (!currentTicket) return;
    setLoading(true);
    await base44.entities.QueueTicket.update(currentTicket.id, { status: 'Selesai', jam_selesai: moment().format('HH:mm') });
    await base44.entities.QueueCounter.update(counter.id, { nomor_saat_ini: '' });
    loadTickets();
    setLoading(false);
  };

  const setCounterStatus = async (status) => {
    if (!counter) return;
    await base44.entities.QueueCounter.update(counter.id, { status });
    base44.entities.QueueCounter.filter({ status: 'Aktif' }).then(setCounters);
  };

  const doSpeakCall = (nomor, counterName) => {
    speakCall(nomor, counterName, savedRate);
  };

  if (!selectedCounter) {
    return (
      <div className="max-w-md mx-auto space-y-4">
        <div className="text-center">
          <Monitor className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-lg font-bold">Panel Petugas Loket</h2>
          <p className="text-muted-foreground text-sm mt-1">Pilih loket Anda untuk memulai pelayanan</p>
        </div>
        <Select value={selectedCounter} onValueChange={setSelectedCounter}>
          <SelectTrigger><SelectValue placeholder="Pilih loket..." /></SelectTrigger>
          <SelectContent>
            {counters.map(c => <SelectItem key={c.id} value={c.id}>{c.nama} ({c.kode})</SelectItem>)}
          </SelectContent>
        </Select>
        {counters.length === 0 && (
          <p className="text-center text-muted-foreground text-sm">Belum ada loket aktif. Silakan buka loket di Manajemen Loket.</p>
        )}
      </div>
    );
  }

  const waitEstimate = waitingTickets.length > 0 && counter ? (counter.estimasi_durasi || 5) * (waitingTickets.length + (currentTicket ? 1 : 0)) : 0;

  return (
    <div className="space-y-4 max-w-xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">{counter?.nama}</h2>
          <p className="text-sm text-muted-foreground">{counter?.petugas || 'Petugas'}</p>
        </div>
        <button onClick={() => setShowQR(true)} className="p-2 rounded-lg bg-white shadow hover:opacity-80">
          <QrCode className="w-5 h-5" />
        </button>
        {canEdit && <div className="flex gap-1">
          <Button variant="outline" size="sm" onClick={() => setCounterStatus('Istirahat')}><Coffee className="w-3 h-3 mr-1" /> Istirahat</Button>
          <Button variant="outline" size="sm" className="text-red-500" onClick={() => { setCounterStatus('Tutup'); setSelectedCounter(''); }}><PowerOff className="w-3 h-3 mr-1" /> Tutup</Button>
        </div>}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Card><CardContent className="p-3 text-center"><Users className="w-4 h-4 mx-auto text-muted-foreground" /><p className="text-lg font-bold">{waitingTickets.length}</p><p className="text-xs text-muted-foreground">Menunggu</p></CardContent></Card>
        <Card><CardContent className="p-3 text-center"><Clock className="w-4 h-4 mx-auto text-amber-500" /><p className="text-lg font-bold">{waitEstimate}</p><p className="text-xs text-muted-foreground">Est. Tunggu (mnt)</p></CardContent></Card>
        <Card><CardContent className="p-3 text-center"><CheckCircle className="w-4 h-4 mx-auto text-green-500" /><p className="text-lg font-bold">{historyToday.length}</p><p className="text-xs text-muted-foreground">Selesai</p></CardContent></Card>
      </div>

      {currentTicket ? (
        <Card className="border-2 border-primary shadow-lg">
          <CardContent className="p-4 space-y-3">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Sedang Melayani</p>
              <h3 className="text-3xl font-black text-primary">{currentTicket.nomor_antrian}</h3>
              <p className="text-sm font-semibold">{currentTicket.nama_pengunjung}</p>
            </div>
            {canEdit && <div className="grid grid-cols-3 gap-2">
              <Button variant="outline" size="sm" onClick={recallCurrent}><RotateCcw className="w-3 h-3 mr-1" /> Panggil Ulang</Button>
              <Button variant="outline" size="sm" className="text-amber-600" onClick={skipCurrent} disabled={loading}><SkipForward className="w-3 h-3 mr-1" /> Lewati</Button>
              <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={completeCurrent} disabled={loading}><CheckCircle className="w-3 h-3 mr-1" /> Selesai</Button>
            </div>}
          </CardContent>
        </Card>
      ) : (
        <Button onClick={callNext} disabled={waitingTickets.length === 0 || loading || !canEdit} size="lg" className="w-full h-16 text-lg">
          Panggil Berikutnya {waitingTickets.length > 0 && `(${waitingTickets[0]?.nomor_antrian})`}
        </Button>
      )}

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">Daftar Antrian Menunggu</CardTitle></CardHeader>
        <CardContent>
          {waitingTickets.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">Tidak ada antrian menunggu</p>
          ) : (
            <div className="space-y-1 max-h-60 overflow-y-auto">
              {waitingTickets.map((t, i) => (
                <div key={t.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    <Badge variant={i === 0 ? 'default' : 'outline'} className="text-xs">{t.nomor_antrian}</Badge>
                    <span className="text-sm">{t.nama_pengunjung}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">{t.jam_ambil}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {historyToday.length > 0 && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Riwayat Pelayanan Hari Ini</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {historyToday.map(t => (
                <div key={t.id} className="flex items-center justify-between p-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">{t.nomor_antrian}</Badge>
                    <span>{t.nama_pengunjung}</span>
                  </div>
                  <Badge className={t.status === 'Selesai' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>{t.status}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={showQR} onOpenChange={setShowQR}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Halaman Panel Petugas Publik</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-center p-6 bg-white rounded-lg border-2 border-gray-200">
              <QRCodeSVG id="qr-code-officer" value={publicUrl} size={200} level="H" includeMargin />
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600 text-center">Scan QR code atau gunakan link untuk mengakses panel petugas</p>
              <div className="flex gap-2">
                <Button onClick={() => {
                  const svg = document.getElementById('qr-code-officer');
                  const svgData = new XMLSerializer().serializeToString(svg);
                  const canvas = document.createElement('canvas');
                  const ctx = canvas.getContext('2d');
                  const img = new Image();
                  img.onload = () => {
                    canvas.width = img.width;
                    canvas.height = img.height;
                    ctx.drawImage(img, 0, 0);
                    const a = document.createElement('a');
                    a.download = 'qr-panel-petugas.png';
                    a.href = canvas.toDataURL('image/png');
                    a.click();
                    toast.success('QR Code berhasil diunduh!');
                  };
                  img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
                }} variant="outline" className="flex-1">
                  <QrCode className="w-4 h-4 mr-2" /> Unduh QR
                </Button>
                <Button onClick={() => { navigator.clipboard.writeText(publicUrl); toast.success('Link berhasil disalin!'); }} variant="outline" className="flex-1">
                  <LinkIcon className="w-4 h-4 mr-2" /> Copy Link
                </Button>
              </div>
              <Button onClick={() => window.open(publicUrl, '_blank')} className="w-full bg-blue-600 hover:bg-blue-700">
                <ExternalLink className="w-4 h-4 mr-2" /> Buka Halaman
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}