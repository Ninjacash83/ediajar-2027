import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import PageHeader from '@/components/ui/PageHeader';
import DataTable from '@/components/ui/DataTable';
import { Sparkles, Loader2, Eye, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';

export default function IceBreaking() {
  const { canCreate, canEdit, canDelete } = usePageLock('ice_breaking');

  const { validGuruId, shouldFilterByGuru } = useTeacherIdentity();
  const [showDialog, setShowDialog] = useState(false);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedIceBreaking, setSelectedIceBreaking] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [formData, setFormData] = useState({
    judul: '',
    kategori: 'Energizer',
    durasi_menit: 5,
    jumlah_peserta: '',
    tujuan: '',
    cara_bermain: '',
    alat_bahan: '',
    generated_by_ai: false
  });

  const queryClient = useQueryClient();

  const { data: iceBreakingListRaw = [], isLoading } = useQuery({
    queryKey: ['icebreaking'],
    queryFn: () => base44.entities.IceBreaking.list('-created_date')
  });

  const iceBreakingList = shouldFilterByGuru
    ? iceBreakingListRaw.filter(r => r.guru_id === validGuruId)
    : iceBreakingListRaw;

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.IceBreaking.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['icebreaking'] });
      setShowDialog(false);
      resetForm();
      toast.success('Ice breaking berhasil disimpan');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.IceBreaking.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['icebreaking'] });
      setDeleteDialog(false);
      setSelectedIceBreaking(null);
      toast.success('Ice breaking berhasil dihapus');
    }
  });

  const resetForm = () => {
    setFormData({
      judul: '',
      kategori: 'Energizer',
      durasi_menit: 5,
      jumlah_peserta: '',
      tujuan: '',
      cara_bermain: '',
      alat_bahan: '',
      generated_by_ai: false
    });
  };

  const handleGenerateAI = async () => {
    if (!formData.judul) {
      toast.error('Mohon isi Judul terlebih dahulu');
      return;
    }

    setGenerating(true);
    try {
      const prompt = `Buatkan ide ice breaking dengan detail berikut:
- Judul: ${formData.judul}
- Kategori: ${formData.kategori}
- Durasi: ${formData.durasi_menit} menit
- Jumlah Peserta: ${formData.jumlah_peserta || '15-30 siswa'}

Berikan output dalam format JSON dengan struktur:
{
  "tujuan": "tujuan ice breaking",
  "cara_bermain": "langkah-langkah bermain yang detail dan mudah dipahami",
  "alat_bahan": "alat dan bahan yang diperlukan"
}

Ice breaking harus menyenangkan, edukatif, dan sesuai untuk siswa SMP.`;

      const result = await base44.integrations.Core.InvokeLLM({
        prompt: prompt,
        response_json_schema: {
          type: "object",
          properties: {
            tujuan: { type: "string" },
            cara_bermain: { type: "string" },
            alat_bahan: { type: "string" }
          }
        }
      });

      setFormData(prev => ({
        ...prev,
        ...result,
        generated_by_ai: true
      }));
      
      toast.success('Ice breaking berhasil digenerate dengan AI');
    } catch (error) {
      toast.error('Gagal generate ice breaking');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = () => {
    if (!formData.judul || !formData.kategori || !formData.cara_bermain) {
      toast.error('Mohon isi semua field yang wajib');
      return;
    }
    let guruIdToSave = validGuruId;
    if (!guruIdToSave) {
      try {
        const s = localStorage.getItem('app_identity');
        const identity = s ? JSON.parse(s) : null;
        if (identity?.type === 'Guru' && identity?.id && identity.id !== 'admin_backdoor') guruIdToSave = identity.id;
      } catch {}
    }
    if (!guruIdToSave) {
      toast.error('Tidak dapat menyimpan: identitas guru tidak ditemukan. Silakan login ulang.');
      return;
    }
    createMutation.mutate({ ...formData, guru_id: guruIdToSave });
  };

  const columns = [
    { header: 'Judul', accessor: 'judul' },
    { header: 'Kategori', accessor: 'kategori' },
    { header: 'Durasi', accessor: (row) => `${row.durasi_menit || 0} menit` },
    { header: 'Peserta', accessor: 'jumlah_peserta' },
    { 
      header: 'Sumber', 
      accessor: (row) => row.generated_by_ai ? '🤖 AI' : '✍️ Manual'
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Ice Breaking"
        description="Koleksi ide ice breaking untuk membuat kelas lebih seru"
        actions={
          canCreate && (
            <Button onClick={() => setShowDialog(true)}>
              <Sparkles className="w-4 h-4 mr-2" />
              Buat Ice Breaking
            </Button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={iceBreakingList}
        isLoading={isLoading}
        emptyMessage="Belum ada ice breaking"
        actions={(row) => (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSelectedIceBreaking(row);
                setShowViewDialog(true);
              }}
            >
              <Eye className="w-4 h-4" />
            </Button>
            {canDelete && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  setSelectedIceBreaking(row);
                  setDeleteDialog(true);
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        )}
      />

      {/* Create Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Buat Ice Breaking Baru</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Judul *</Label>
                <Input
                  value={formData.judul}
                  onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                  placeholder="Contoh: Tepuk Berganda"
                />
              </div>
              <div>
                <Label>Kategori *</Label>
                <Select value={formData.kategori} onValueChange={(value) => setFormData({ ...formData, kategori: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Energizer">Energizer</SelectItem>
                    <SelectItem value="Brain Gym">Brain Gym</SelectItem>
                    <SelectItem value="Games">Games</SelectItem>
                    <SelectItem value="Storytelling">Storytelling</SelectItem>
                    <SelectItem value="Music & Movement">Music & Movement</SelectItem>
                    <SelectItem value="Riddles">Riddles</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Durasi (menit)</Label>
                <Input
                  type="number"
                  value={formData.durasi_menit}
                  onChange={(e) => setFormData({ ...formData, durasi_menit: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div>
                <Label>Jumlah Peserta</Label>
                <Input
                  value={formData.jumlah_peserta}
                  onChange={(e) => setFormData({ ...formData, jumlah_peserta: e.target.value })}
                  placeholder="Contoh: 15-30 siswa"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                onClick={handleGenerateAI}
                disabled={generating}
                className="w-full"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate dengan AI
                  </>
                )}
              </Button>
            </div>

            <div>
              <Label>Tujuan</Label>
              <Textarea
                value={formData.tujuan}
                onChange={(e) => setFormData({ ...formData, tujuan: e.target.value })}
                rows={2}
                placeholder="Tujuan ice breaking"
              />
            </div>

            <div>
              <Label>Cara Bermain *</Label>
              <Textarea
                value={formData.cara_bermain}
                onChange={(e) => setFormData({ ...formData, cara_bermain: e.target.value })}
                rows={8}
                placeholder="Langkah-langkah pelaksanaan ice breaking"
              />
            </div>

            <div>
              <Label>Alat dan Bahan</Label>
              <Textarea
                value={formData.alat_bahan}
                onChange={(e) => setFormData({ ...formData, alat_bahan: e.target.value })}
                rows={3}
                placeholder="Alat dan bahan yang diperlukan"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowDialog(false)}>
                Batal
              </Button>
              <Button onClick={handleSubmit}>
                Simpan Ice Breaking
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedIceBreaking?.judul}</DialogTitle>
          </DialogHeader>
          {selectedIceBreaking && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-500">Kategori</Label>
                  <p className="font-medium">{selectedIceBreaking.kategori}</p>
                </div>
                <div>
                  <Label className="text-gray-500">Durasi</Label>
                  <p className="font-medium">{selectedIceBreaking.durasi_menit} menit</p>
                </div>
                <div>
                  <Label className="text-gray-500">Jumlah Peserta</Label>
                  <p className="font-medium">{selectedIceBreaking.jumlah_peserta || '-'}</p>
                </div>
              </div>

              <div>
                <Label className="text-gray-500">Tujuan</Label>
                <p className="whitespace-pre-wrap mt-1">{selectedIceBreaking.tujuan || '-'}</p>
              </div>

              <div>
                <Label className="text-gray-500">Cara Bermain</Label>
                <p className="whitespace-pre-wrap mt-1">{selectedIceBreaking.cara_bermain}</p>
              </div>

              <div>
                <Label className="text-gray-500">Alat dan Bahan</Label>
                <p className="whitespace-pre-wrap mt-1">{selectedIceBreaking.alat_bahan || '-'}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Ice Breaking</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus ice breaking "{selectedIceBreaking?.judul}"?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteMutation.mutate(selectedIceBreaking.id)}>
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}