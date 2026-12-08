import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Calendar, MapPin, Clock, CalendarDays, RefreshCw, AlertCircle, Plus, Pencil, Trash2, Globe, FileText } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { logActivity } from '@/lib/activityLogger';
import { toast } from 'sonner';

export default function PrincipalAgenda() {
  const queryClient = useQueryClient();
  const [googleEvents, setGoogleEvents] = useState([]);
  const [loadingGoogle, setLoadingGoogle] = useState(true);
  const [googleConnected, setGoogleConnected] = useState(true);
  const [googleError, setGoogleError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    judul: '',
    tanggal: format(new Date(), 'yyyy-MM-dd'),
    jam_mulai: '',
    jam_selesai: '',
    lokasi: '',
    keterangan: '',
  });

  // Fetch manual agenda items
  const { data: manualItems = [], isLoading: loadingManual } = useQuery({
    queryKey: ['principalAgendaItems'],
    queryFn: () => base44.entities.PrincipalAgendaItem.list('-tanggal', 100),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.PrincipalAgendaItem.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['principalAgendaItems'] });
      toast.success('Agenda manual berhasil ditambahkan');
      logActivity({ activity_type: 'create', module: 'Agenda Kepala Sekolah', description: `Tambah agenda: ${formData.judul}` });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.PrincipalAgendaItem.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['principalAgendaItems'] });
      toast.success('Agenda manual berhasil diperbarui');
      logActivity({ activity_type: 'update', module: 'Agenda Kepala Sekolah', description: `Edit agenda: ${formData.judul}` });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PrincipalAgendaItem.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['principalAgendaItems'] });
      toast.success('Agenda manual berhasil dihapus');
      logActivity({ activity_type: 'delete', module: 'Agenda Kepala Sekolah', description: 'Hapus agenda manual' });
    },
  });

  const fetchGoogleAgenda = async () => {
    setLoadingGoogle(true);
    setGoogleError(null);
    try {
      const res = await base44.functions.invoke('getPrincipalAgenda', { max_results: 50 });
      if (res.connected === false) {
        setGoogleConnected(false);
        setGoogleEvents([]);
      } else {
        setGoogleConnected(true);
        setGoogleEvents(res.events || []);
      }
    } catch (err) {
      setGoogleError(err.message || 'Gagal memuat agenda Google Calendar');
      setGoogleConnected(false);
      setGoogleEvents([]);
    } finally {
      setLoadingGoogle(false);
    }
  };

  useEffect(() => {
    fetchGoogleAgenda();
    logActivity({ activity_type: 'page_view', module: 'Agenda Kepala Sekolah', description: 'Membuka halaman Agenda Kepala Sekolah' });
  }, []);

  const formatEventDate = (dateStr, allDay) => {
    if (!dateStr) return '-';
    try {
      const dt = parseISO(dateStr);
      if (allDay) return format(dt, 'dd MMMM yyyy', { locale: id });
      return format(dt, 'dd MMMM yyyy, HH:mm', { locale: id });
    } catch {
      return dateStr;
    }
  };

  const formatEventTime = (dateStr, allDay) => {
    if (!dateStr || allDay) return null;
    try {
      return format(parseISO(dateStr), 'HH:mm');
    } catch {
      return null;
    }
  };

  // Merge manual items and Google Calendar events into a unified sorted list
  const getAllAgenda = () => {
    const now = new Date();
    const manual = manualItems.map(item => ({
      id: `manual-${item.id}`,
      source: 'manual',
      title: item.judul,
      tanggal: item.tanggal,
      start: item.tanggal ? `${item.tanggal}T${item.jam_mulai || '00:00'}:00` : null,
      end: item.tanggal ? `${item.tanggal}T${item.jam_selesai || '23:59'}:00` : null,
      jam_mulai: item.jam_mulai,
      jam_selesai: item.jam_selesai,
      location: item.lokasi || '',
      description: item.keterangan || '',
      all_day: !item.jam_mulai,
      rawId: item.id,
      status: item.status,
    }));

    const google = googleEvents.map(e => ({
      ...e,
      id: `google-${e.id}`,
      source: 'google_calendar',
    }));

    return [...manual, ...google]
      .filter(e => {
        if (!e.start) return false;
        try {
          return new Date(e.start) >= new Date(now.getFullYear(), now.getMonth(), now.getDate());
        } catch {
          return false;
        }
      })
      .sort((a, b) => new Date(a.start) - new Date(b.start));
  };

  const allAgenda = getAllAgenda();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.judul || !formData.tanggal) {
      toast.error('Judul dan tanggal harus diisi');
      return;
    }
    try {
      if (editingItem) {
        await updateMutation.mutateAsync({ id: editingItem.id, data: formData });
      } else {
        await createMutation.mutateAsync({ ...formData, sumber: 'manual' });
      }
      setShowForm(false);
      setEditingItem(null);
      setFormData({
        judul: '',
        tanggal: format(new Date(), 'yyyy-MM-dd'),
        jam_mulai: '',
        jam_selesai: '',
        lokasi: '',
        keterangan: '',
      });
    } catch (err) {
      toast.error('Gagal menyimpan agenda');
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      judul: item.judul || '',
      tanggal: item.tanggal || format(new Date(), 'yyyy-MM-dd'),
      jam_mulai: item.jam_mulai || '',
      jam_selesai: item.jam_selesai || '',
      lokasi: item.lokasi || '',
      keterangan: item.keterangan || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (confirm('Yakin ingin menghapus agenda ini?')) {
      await deleteMutation.mutateAsync(id);
    }
  };

  const openAddForm = () => {
    setEditingItem(null);
    setFormData({
      judul: '',
      tanggal: format(new Date(), 'yyyy-MM-dd'),
      jam_mulai: '',
      jam_selesai: '',
      lokasi: '',
      keterangan: '',
    });
    setShowForm(true);
  };

  return (
    <div>
      <PageHeader
        title="Agenda Kepala Sekolah"
        description="Jadwal kegiatan kepala sekolah — input manual & sinkronisasi Google Calendar"
        actions={
          <div className="flex gap-2">
            <Button
              onClick={openAddForm}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Tambah Agenda
            </Button>
            <Button
              onClick={fetchGoogleAgenda}
              disabled={loadingGoogle}
              variant="outline"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loadingGoogle ? 'animate-spin' : ''}`} />
              Sync Google
            </Button>
          </div>
        }
      />

      {/* Google Calendar status */}
      {!loadingGoogle && googleConnected && !googleError && (
        <Card className="mb-4 border-emerald-200 bg-emerald-50">
          <CardContent className="p-3 flex items-center gap-3">
            <Globe className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <p className="text-sm text-emerald-800">
              Google Calendar terhubung — {googleEvents.length} agenda dimuat dari kalender.
            </p>
          </CardContent>
        </Card>
      )}

      {!googleConnected && !loadingGoogle && (
        <Card className="mb-4 border-amber-300 bg-amber-50">
          <CardContent className="p-4 flex items-center gap-4">
            <AlertCircle className="w-6 h-6 text-amber-500 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-sm text-amber-800 mb-1">Google Calendar Belum Terhubung</h3>
              <p className="text-xs text-amber-700">
                Agenda manual tetap dapat digunakan. Admin dapat menghubungkan Google Calendar melalui Pengaturan.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading state */}
      {(loadingGoogle || loadingManual) && (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
        </div>
      )}

      {/* Empty state */}
      {!loadingGoogle && !loadingManual && allAgenda.length === 0 && (
        <Card className="mb-4">
          <CardContent className="p-12 text-center text-gray-500">
            <CalendarDays className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="text-lg font-medium">Tidak ada agenda mendatang</p>
            <p className="text-sm">Tambahkan agenda manual atau sinkronkan dengan Google Calendar</p>
          </CardContent>
        </Card>
      )}

      {/* Agenda list */}
      {!loadingGoogle && !loadingManual && allAgenda.length > 0 && (
        <div className="space-y-3">
          {allAgenda.map((event, idx) => {
            const isManual = event.source === 'manual';
            const time = event.jam_mulai || formatEventTime(event.start, event.all_day);
            const endTime = event.jam_selesai || formatEventTime(event.end, event.all_day);
            return (
              <Card key={event.id || idx} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-14 h-14 bg-teal-50 rounded-lg flex flex-col items-center justify-center border border-teal-100">
                      <span className="text-xs text-teal-600 font-medium">
                        {(() => {
                          try { return format(parseISO(event.start), 'EEE', { locale: id }); }
                          catch { return ''; }
                        })()}
                      </span>
                      <span className="text-lg font-bold text-teal-700">
                        {(() => {
                          try { return format(parseISO(event.start), 'dd'); }
                          catch { return '-'; }
                        })()}
                      </span>
                      <span className="text-xs text-teal-500">
                        {(() => {
                          try { return format(parseISO(event.start), 'MMM', { locale: id }); }
                          catch { return ''; }
                        })()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-800">{event.title}</h3>
                        <Badge className={isManual ? "bg-emerald-100 text-emerald-700 text-xs" : "bg-blue-100 text-blue-700 text-xs"}>
                          {isManual ? <><FileText className="w-3 h-3 mr-1" />Manual</> : <><Globe className="w-3 h-3 mr-1" />Google Calendar</>}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatEventDate(event.start, event.all_day)}
                        </span>
                        {time && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {time}{endTime && ` - ${endTime}`}
                          </span>
                        )}
                        {event.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {event.location}
                          </span>
                        )}
                      </div>
                      {event.description && (
                        <p className="text-xs text-gray-400 mt-2 line-clamp-2">{event.description}</p>
                      )}
                    </div>
                    {isManual && (
                      <div className="flex flex-col gap-1 flex-shrink-0">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleEdit(manualItems.find(m => m.id === event.rawId))}
                          className="h-7 w-7"
                        >
                          <Pencil className="w-3.5 h-3.5 text-blue-600" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(event.rawId)}
                          className="h-7 w-7"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-600" />
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Agenda' : 'Tambah Agenda Manual'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="mb-1.5 block">Judul / Kegiatan <span className="text-red-500">*</span></Label>
              <Input
                value={formData.judul}
                onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                placeholder="Judul agenda"
                required
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="mb-1.5 block">Tanggal <span className="text-red-500">*</span></Label>
                <Input
                  type="date"
                  value={formData.tanggal}
                  onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label className="mb-1.5 block">Jam Mulai</Label>
                <Input
                  type="time"
                  value={formData.jam_mulai}
                  onChange={(e) => setFormData({ ...formData, jam_mulai: e.target.value })}
                />
              </div>
              <div>
                <Label className="mb-1.5 block">Jam Selesai</Label>
                <Input
                  type="time"
                  value={formData.jam_selesai}
                  onChange={(e) => setFormData({ ...formData, jam_selesai: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label className="mb-1.5 block">Lokasi</Label>
              <Input
                value={formData.lokasi}
                onChange={(e) => setFormData({ ...formData, lokasi: e.target.value })}
                placeholder="Lokasi kegiatan"
              />
            </div>
            <div>
              <Label className="mb-1.5 block">Keterangan</Label>
              <Textarea
                value={formData.keterangan}
                onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
                placeholder="Keterangan tambahan"
                rows={3}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Batal
              </Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700">
                {editingItem ? 'Simpan Perubahan' : 'Tambah Agenda'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}