import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import PageHeader from '@/components/ui/PageHeader';
import { QRCodeSVG } from 'qrcode.react';
import moment from 'moment';
import { Ticket, QrCode, Clock, Printer, Check, ExternalLink, Link as LinkIcon } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';

export default function TakeNumber() {
  const { canCreate } = usePageLock('take_number');

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const primaryLogoUrl = schoolProfile?.logo_utama === 'kanan' ? schoolProfile?.logo_kanan_url : schoolProfile?.logo_url;

  const [services, setServices] = useState([]);
  const [ticket, setTicket] = useState(null);
  const [waitEstimate, setWaitEstimate] = useState(null);
  const [showQR, setShowQR] = useState(false);
  const [loading, setLoading] = useState(false);
  const today = moment().format('YYYY-MM-DD');
  const publicUrl = window.location.origin + createPageUrl('PublicTakeNumber');
  const ticketIdRef = useRef(null);

  useEffect(() => {
    ticketIdRef.current = ticket?.id;
  }, [ticket?.id]);

  useEffect(() => {
    const loadServices = () => base44.entities.QueueService.filter({ aktif: true }).then(setServices);
    loadServices();
    const unsubService = base44.entities.QueueService.subscribe(() => loadServices());
    const unsubTicket = base44.entities.QueueTicket.subscribe((event) => {
      if (ticketIdRef.current && event.data?.id === ticketIdRef.current) {
        setTicket(event.data);
        if (event.data.status === 'Selesai' || event.data.status === 'Terlewati') {
          setWaitEstimate(null);
        }
      }
    });
    return () => { unsubService(); unsubTicket(); };
  }, []);

  const handleTakeNumber = async (serviceId) => {
    const svc = services.find(s => s.id === serviceId);
    if (!svc || !canCreate) return;
    setLoading(true);

    const existing = await base44.entities.QueueTicket.filter({ tanggal: today, jenis_layanan_id: svc.id }, '-created_date', 1);
    let nextNum = 1;
    if (existing.length) {
      const lastNum = parseInt(existing[0].nomor_antrian.split('-')[1]) || 0;
      nextNum = lastNum + 1;
    }
    const nomor = `${svc.kode}-${String(nextNum).padStart(3, '0')}`;

    const newTicket = await base44.entities.QueueTicket.create({
      nomor_antrian: nomor,
      tanggal: today,
      jam_ambil: moment().format('HH:mm'),
      jenis_layanan_id: svc.id,
      nama_pengunjung: 'Pengunjung',
      status: 'Menunggu',
    });

    const waiting = await base44.entities.QueueTicket.filter({ tanggal: today, jenis_layanan_id: svc.id, status: 'Menunggu' });
    const est = svc.estimasi_durasi * (waiting.length - 1);

    setTicket(newTicket);
    setWaitEstimate(est);
    setLoading(false);
  };

  const resetForm = () => {
    setTicket(null);
    setWaitEstimate(null);
  };

  const handlePrint = () => window.print();

  if (ticket) {
    const svc = services.find(s => s.id === ticket.jenis_layanan_id);
    return (
      <div className="max-w-md mx-auto space-y-4" id="print-ticket">
        <div className="no-print"><PageHeader title="Nomor Antrian" /></div>
        <Card className="shadow-lg border-2 border-primary/20 print-ticket-card">
          <CardContent className="p-6 text-center space-y-4 print-ticket-content">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden print-logo-circle">
                {primaryLogoUrl ? (
                  <img src={primaryLogoUrl} alt="Logo" className="w-full h-full object-contain p-1" />
                ) : (
                  <Check className="w-8 h-8 text-primary" />
                )}
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Nomor Antrian Anda</p>
              <h2 className="text-5xl font-black text-primary tracking-wider mt-2 print-ticket-number">{ticket.nomor_antrian}</h2>
            </div>
            <div className="bg-muted rounded-lg p-3 text-sm space-y-1 text-center print-ticket-details">
              <p><span className="text-muted-foreground">Layanan:</span> <span className="font-semibold">{svc?.nama}</span></p>
              <p><span className="text-muted-foreground">Tanggal:</span> <span className="font-semibold">{moment(ticket.tanggal).format('DD/MM/YYYY')}</span></p>
              <p><span className="text-muted-foreground">Jam Ambil:</span> <span className="font-semibold">{ticket.jam_ambil}</span></p>
            </div>
            {waitEstimate !== null && (
              <div className="flex items-center justify-center gap-2 text-amber-600 bg-amber-50 rounded-full px-4 py-2 print-ticket-estimasi">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">Estimasi tunggu: ±{waitEstimate} menit</span>
              </div>
            )}
            <div className="flex justify-center no-print">
              <QRCodeSVG value={`QUEUE:${ticket.id}:${ticket.nomor_antrian}`} size={120} />
            </div>
            <div className="flex gap-2 no-print">
              <Button variant="outline" onClick={handlePrint} className="flex-1"><Printer className="w-4 h-4 mr-1" /> Cetak</Button>
              <Button onClick={resetForm} className="flex-1">Ambil Lagi</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">Ambil Nomor Antrian</h2>
          <p className="text-sm text-muted-foreground">Pilih jenis layanan dan ambil nomor</p>
        </div>
        <Button onClick={() => setShowQR(true)} variant="outline" size="sm">
          <QrCode className="w-4 h-4 mr-2" /> QR Code
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {services.map(s => (
          <Card key={s.id} className="border-2 hover:border-primary transition-colors">
            <CardContent className="p-4 h-full flex flex-col items-center justify-between text-center gap-2 aspect-square cursor-pointer" onClick={() => handleTakeNumber(s.id)}>
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Badge className="text-sm font-bold">{s.kode}</Badge>
              </div>
              <p className="font-semibold text-sm leading-tight">{s.nama}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" /> ±{s.estimasi_durasi || 5} mnt
              </p>
              <Button onClick={(e) => { e.stopPropagation(); handleTakeNumber(s.id); }} disabled={loading || !canCreate} size="sm" className="w-full mt-auto">
                <Ticket className="w-4 h-4 mr-1" /> Ambil
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={showQR} onOpenChange={setShowQR}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Halaman Ambil Antrian Publik</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-center p-6 bg-white rounded-lg border-2 border-gray-200">
              <QRCodeSVG id="qr-code-takenumber" value={publicUrl} size={200} level="H" includeMargin />
            </div>
            <div className="space-y-2">
              <p className="text-sm text-gray-600 text-center">Scan QR code atau gunakan link untuk mengakses halaman ambil antrian</p>
              <div className="flex gap-2">
                <Button onClick={() => {
                  const svg = document.getElementById('qr-code-takenumber');
                  const svgData = new XMLSerializer().serializeToString(svg);
                  const canvas = document.createElement('canvas');
                  const ctx = canvas.getContext('2d');
                  const img = new Image();
                  img.onload = () => {
                    canvas.width = img.width;
                    canvas.height = img.height;
                    ctx.drawImage(img, 0, 0);
                    const a = document.createElement('a');
                    a.download = 'qr-ambil-antrian.png';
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