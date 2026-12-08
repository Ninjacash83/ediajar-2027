import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QRCodeSVG } from 'qrcode.react';
import moment from 'moment';
import { Ticket, Clock, Check, Printer } from 'lucide-react';

export default function PublicTakeNumber() {
  const [services, setServices] = useState([]);
  const [ticket, setTicket] = useState(null);
  const [waitEstimate, setWaitEstimate] = useState(null);
  const [loading, setLoading] = useState(false);
  const today = moment().format('YYYY-MM-DD');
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
    if (!svc) return;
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
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full space-y-4" id="print-ticket">
          <Card className="shadow-lg border-2 border-primary/20">
            <CardContent className="p-6 text-center space-y-4">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Check className="w-8 h-8 text-primary" />
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Nomor Antrian Anda</p>
                <h2 className="text-5xl font-black text-primary tracking-wider mt-2">{ticket.nomor_antrian}</h2>
              </div>
              <div className="bg-muted rounded-lg p-3 text-sm space-y-1 text-left">
                <p><span className="text-muted-foreground">Layanan:</span> <span className="font-semibold">{svc?.nama}</span></p>
                <p><span className="text-muted-foreground">Tanggal:</span> <span className="font-semibold">{moment(ticket.tanggal).format('DD/MM/YYYY')}</span></p>
                <p><span className="text-muted-foreground">Jam Ambil:</span> <span className="font-semibold">{ticket.jam_ambil}</span></p>
                <p><span className="text-muted-foreground">Nama:</span> <span className="font-semibold">{ticket.nama_pengunjung}</span></p>
              </div>
              {waitEstimate !== null && (
                <div className="flex items-center justify-center gap-2 text-amber-600 bg-amber-50 rounded-lg p-2">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm font-medium">Estimasi tunggu: ±{waitEstimate} menit</span>
                </div>
              )}
              <div className="flex justify-center">
                <QRCodeSVG value={`QUEUE:${ticket.id}:${ticket.nomor_antrian}`} size={120} />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handlePrint} className="flex-1"><Printer className="w-4 h-4 mr-1" /> Cetak</Button>
                <Button onClick={resetForm} className="flex-1">Ambil Lagi</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 p-4">
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="text-center mb-2">
          <h1 className="text-2xl font-bold text-slate-800">Ambil Nomor Antrian</h1>
          <p className="text-muted-foreground text-sm mt-1">Pilih jenis layanan dan ambil nomor</p>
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
                <Button onClick={(e) => { e.stopPropagation(); handleTakeNumber(s.id); }} disabled={loading} size="sm" className="w-full mt-auto">
                  <Ticket className="w-4 h-4 mr-1" /> Ambil
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}