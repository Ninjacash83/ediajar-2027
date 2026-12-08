import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import usePageLock from '@/components/utils/usePageLock';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Printer, Pencil, Trash2, MailOpen, Send, History, Paperclip, Upload, FileText, X, Eye } from 'lucide-react';
import TemplateSuratDropdown from '@/components/mail/TemplateSuratDropdown';
import LetterHistoryPanel from '@/components/mail/LetterHistoryPanel';
import DataTable from '@/components/ui/DataTable';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const initialIncomingFormState = {
  nomor_surat: '',
  tanggal_surat: '',
  tanggal_terima: format(new Date(), 'yyyy-MM-dd'),
  pengirim: '',
  perihal: '',
  keterangan: '',
  attachments: []
};

const initialOutgoingFormState = {
  nomor_surat: '',
  tanggal_surat: format(new Date(), 'yyyy-MM-dd'),
  tujuan: '',
  perihal: '',
  keterangan: '',
  attachments: []
};

export default function Mail() {
  const { canCreate, canEdit, canDelete } = usePageLock('mail');
  const { loadingState, isProcessing, createWithProgress, updateWithProgress, deleteWithProgress } = useCRUDWithProgress();
  const [activeTab, setActiveTab] = useState('incoming');
  const [codeFormData, setCodeFormData] = useState({ kode: '', kategori: '', keterangan: '' });
  const [editingCodeId, setEditingCodeId] = useState(null);
  const [codeDialogOpen, setCodeDialogOpen] = useState(false);
  const [deleteCodeDialogOpen, setDeleteCodeDialogOpen] = useState(false);
  const [selectedCode, setSelectedCode] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedMail, setSelectedMail] = useState(null);
  const [formData, setFormData] = useState(initialIncomingFormState);
  const [editingId, setEditingId] = useState(null);
  const [mailType, setMailType] = useState('incoming');
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0);
  
  const queryClient = useQueryClient();

  const { data: incomingMails = [], isLoading: loadingIncoming } = useQuery({
    queryKey: ['incomingMails'],
    queryFn: () => base44.entities.IncomingMail.list('-tanggal_terima')
  });

  const { data: outgoingMails = [], isLoading: loadingOutgoing } = useQuery({
    queryKey: ['outgoingMails'],
    queryFn: () => base44.entities.OutgoingMail.list('-tanggal_surat')
  });

  const { data: mailCodes = [], isLoading: loadingCodes } = useQuery({
    queryKey: ['mailCodes'],
    queryFn: () => base44.entities.MailCode.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const createIncomingMutation = useMutation({
    mutationFn: (data) => base44.entities.IncomingMail.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incomingMails'] });
      toast.success('Surat masuk berhasil ditambahkan');
      handleClose();
    }
  });

  const updateIncomingMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.IncomingMail.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incomingMails'] });
      toast.success('Surat masuk berhasil diperbarui');
      handleClose();
    }
  });

  const deleteIncomingMutation = useMutation({
    mutationFn: (id) => base44.entities.IncomingMail.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incomingMails'] });
      toast.success('Surat masuk berhasil dihapus');
      setDeleteDialogOpen(false);
    },
    onError: (error) => {
      if (error.message?.includes('not found')) {
        toast.error('Surat sudah dihapus');
        queryClient.invalidateQueries({ queryKey: ['incomingMails'] });
        setDeleteDialogOpen(false);
      } else {
        toast.error('Gagal menghapus surat');
      }
    }
  });

  const createOutgoingMutation = useMutation({
    mutationFn: (data) => base44.entities.OutgoingMail.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['outgoingMails'] });
      toast.success('Surat keluar berhasil ditambahkan');
      handleClose();
    }
  });

  const updateOutgoingMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.OutgoingMail.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['outgoingMails'] });
      toast.success('Surat keluar berhasil diperbarui');
      handleClose();
    }
  });

  const deleteOutgoingMutation = useMutation({
    mutationFn: (id) => base44.entities.OutgoingMail.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['outgoingMails'] });
      toast.success('Surat keluar berhasil dihapus');
      setDeleteDialogOpen(false);
    },
    onError: (error) => {
      if (error.message?.includes('not found')) {
        toast.error('Surat sudah dihapus');
        queryClient.invalidateQueries({ queryKey: ['outgoingMails'] });
        setDeleteDialogOpen(false);
      } else {
        toast.error('Gagal menghapus surat');
      }
    }
  });

  const createCodeMutation = useMutation({
    mutationFn: (data) => base44.entities.MailCode.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mailCodes'] });
      toast.success('Kode surat berhasil ditambahkan');
      handleCloseCodeDialog();
    }
  });

  const updateCodeMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MailCode.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mailCodes'] });
      toast.success('Kode surat berhasil diperbarui');
      handleCloseCodeDialog();
    }
  });

  const deleteCodeMutation = useMutation({
    mutationFn: (id) => base44.entities.MailCode.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mailCodes'] });
      toast.success('Kode surat berhasil dihapus');
      setDeleteCodeDialogOpen(false);
    }
  });

  const handleClose = () => {
    setIsOpen(false);
    setFormData(mailType === 'incoming' ? initialIncomingFormState : initialOutgoingFormState);
    setEditingId(null);
    setFileInputKey(prev => prev + 1);
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploadingFiles(true);
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        uploadedUrls.push(file_url);
      }
      setFormData(prev => ({
        ...prev,
        attachments: [...(prev.attachments || []), ...uploadedUrls]
      }));
      toast.success(`${files.length} file berhasil diunggah`);
    } catch (error) {
      toast.error('Gagal mengunggah file');
      console.error(error);
    } finally {
      setUploadingFiles(false);
      setFileInputKey(prev => prev + 1);
    }
  };

  const handleRemoveAttachment = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const getFileName = (url) => {
    try {
      return url.split('/').pop() || 'Lampiran';
    } catch {
      return 'Lampiran';
    }
  };

  const handleAdd = (type) => {
    setMailType(type);
    setFormData(type === 'incoming' ? initialIncomingFormState : initialOutgoingFormState);
    setIsOpen(true);
  };

  const handleEdit = (mail, type) => {
    setMailType(type);
    setFormData(mail);
    setEditingId(mail.id);
    setIsOpen(true);
  };

  const handleDelete = (mail, type) => {
    setMailType(type);
    setSelectedMail(mail);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mailType === 'incoming') {
      if (editingId) {
        await updateWithProgress(editingId, formData, (id, data) => base44.entities.IncomingMail.update(id, data), {
          title: 'Memperbarui Surat Masuk',
          successMessage: 'Surat masuk berhasil diperbarui',
          onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['incomingMails'] }); handleClose(); }
        });
      } else {
        await createWithProgress(formData, (data) => base44.entities.IncomingMail.create(data), {
          title: 'Menambah Surat Masuk',
          successMessage: 'Surat masuk berhasil ditambahkan',
          onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['incomingMails'] }); handleClose(); }
        });
      }
    } else {
      if (editingId) {
        await updateWithProgress(editingId, formData, (id, data) => base44.entities.OutgoingMail.update(id, data), {
          title: 'Memperbarui Surat Keluar',
          successMessage: 'Surat keluar berhasil diperbarui',
          onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['outgoingMails'] }); handleClose(); }
        });
      } else {
        await createWithProgress(formData, (data) => base44.entities.OutgoingMail.create(data), {
          title: 'Menambah Surat Keluar',
          successMessage: 'Surat keluar berhasil ditambahkan',
          onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['outgoingMails'] }); handleClose(); }
        });
      }
    }
  };

  const handleDeleteConfirm = async () => {
    setDeleteDialogOpen(false);
    if (mailType === 'incoming') {
      await deleteWithProgress(selectedMail?.id, (id) => base44.entities.IncomingMail.delete(id), {
        title: 'Menghapus Surat Masuk',
        successMessage: 'Surat masuk berhasil dihapus',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['incomingMails'] })
      });
    } else {
      await deleteWithProgress(selectedMail?.id, (id) => base44.entities.OutgoingMail.delete(id), {
        title: 'Menghapus Surat Keluar',
        successMessage: 'Surat keluar berhasil dihapus',
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['outgoingMails'] })
      });
    }
  };

  const handleCloseCodeDialog = () => {
    setCodeDialogOpen(false);
    setCodeFormData({ kode: '', kategori: '', keterangan: '' });
    setEditingCodeId(null);
  };

  const handleEditCode = (code) => {
    setCodeFormData(code);
    setEditingCodeId(code.id);
    setCodeDialogOpen(true);
  };

  const handleDeleteCode = (code) => {
    setSelectedCode(code);
    setDeleteCodeDialogOpen(true);
  };

  const handleSubmitCode = async (e) => {
    e.preventDefault();
    if (editingCodeId) {
      await updateWithProgress(editingCodeId, codeFormData, (id, data) => base44.entities.MailCode.update(id, data), {
        title: 'Memperbarui Kode Surat',
        successMessage: 'Kode surat berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['mailCodes'] }); handleCloseCodeDialog(); }
      });
    } else {
      await createWithProgress(codeFormData, (data) => base44.entities.MailCode.create(data), {
        title: 'Menambah Kode Surat',
        successMessage: 'Kode surat berhasil ditambahkan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['mailCodes'] }); handleCloseCodeDialog(); }
      });
    }
  };

  const printIncomingToPDF = () => {
    const headers = ['No. Surat', 'Tgl Surat', 'Tgl Terima', 'Pengirim', 'Perihal', 'Keterangan'];
    const rows = incomingMails.map(m => [
      m.nomor_surat,
      format(new Date(m.tanggal_surat), 'dd/MM/yyyy'),
      format(new Date(m.tanggal_terima), 'dd/MM/yyyy'),
      m.pengirim,
      m.perihal,
      m.keterangan || '-'
    ]);
    exportTableToPDF('Surat Masuk', headers, rows, '', '', schoolProfile);
  };

  const printOutgoingToPDF = () => {
    const headers = ['No. Surat', 'Tgl Surat', 'Tujuan', 'Perihal', 'Keterangan'];
    const rows = outgoingMails.map(m => [
      m.nomor_surat,
      format(new Date(m.tanggal_surat), 'dd/MM/yyyy'),
      m.tujuan,
      m.perihal,
      m.keterangan || '-'
    ]);
    exportTableToPDF('Surat Keluar', headers, rows, '', '', schoolProfile);
  };

  return (
    <div>
      <PageHeader 
        title="Surat Menyurat" 
        description="Kelola surat masuk dan surat keluar"
      />

      <div className="flex justify-end mb-4">
        <TemplateSuratDropdown />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-3xl grid-cols-4 mb-6">
          <TabsTrigger value="incoming" className="flex items-center gap-2">
            <MailOpen className="w-4 h-4" />
            Surat Masuk
          </TabsTrigger>
          <TabsTrigger value="outgoing" className="flex items-center gap-2">
            <Send className="w-4 h-4" />
            Surat Keluar
          </TabsTrigger>
          <TabsTrigger value="codes" className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Kode Surat
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="w-4 h-4" />
            Riwayat Template
          </TabsTrigger>
        </TabsList>

        {/* Surat Masuk */}
        <TabsContent value="incoming">
          <div className="flex justify-end gap-3 mb-4">
            <Button variant="outline" onClick={printIncomingToPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => handleAdd('incoming')} className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Surat Masuk
              </Button>
            )}
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold">No</TableHead>
                      <TableHead className="font-semibold">No. Surat</TableHead>
                      <TableHead className="font-semibold">Tgl Surat</TableHead>
                      <TableHead className="font-semibold">Tgl Terima</TableHead>
                      <TableHead className="font-semibold">Pengirim</TableHead>
                      <TableHead className="font-semibold">Perihal</TableHead>
                      <TableHead className="font-semibold text-center">Lampiran</TableHead>
                      <TableHead className="font-semibold text-center">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingIncoming ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-12">Loading...</TableCell>
                      </TableRow>
                    ) : incomingMails.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-12 text-gray-500">
                          Belum ada surat masuk
                        </TableCell>
                      </TableRow>
                    ) : (
                      incomingMails.map((mail, idx) => (
                        <TableRow key={mail.id} className="hover:bg-gray-50">
                          <TableCell>{idx + 1}</TableCell>
                          <TableCell className="font-medium">{mail.nomor_surat}</TableCell>
                          <TableCell>{format(new Date(mail.tanggal_surat), 'dd/MM/yyyy')}</TableCell>
                          <TableCell>{format(new Date(mail.tanggal_terima), 'dd/MM/yyyy')}</TableCell>
                          <TableCell>{mail.pengirim}</TableCell>
                          <TableCell>{mail.perihal}</TableCell>
                          <TableCell className="text-center">
                            {mail.attachments && mail.attachments.length > 0 ? (
                              <div className="flex items-center justify-center gap-1">
                                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                  <Paperclip className="w-3 h-3 mr-1" />
                                  {mail.attachments.length}
                                </Badge>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => window.open(mail.attachments[0], '_blank')}
                                  className="h-7 px-2 text-xs text-blue-600 hover:bg-blue-50"
                                >
                                  <Eye className="w-3 h-3 mr-1" />
                                  View
                                </Button>
                              </div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {(canEdit || canDelete) && (
                              <div className="flex justify-center gap-1">
                                {canEdit && (
                                  <Button variant="ghost" size="icon" onClick={() => handleEdit(mail, 'incoming')} className="h-8 w-8">
                                    <Pencil className="h-4 w-4 text-blue-600" />
                                  </Button>
                                )}
                                {canDelete && (
                                  <Button variant="ghost" size="icon" onClick={() => handleDelete(mail, 'incoming')} className="h-8 w-8">
                                    <Trash2 className="h-4 w-4 text-red-600" />
                                  </Button>
                                )}
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Surat Keluar */}
        <TabsContent value="outgoing">
          <div className="flex justify-end gap-3 mb-4">
            <Button variant="outline" onClick={printOutgoingToPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => handleAdd('outgoing')} className="bg-emerald-600 hover:bg-emerald-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Surat Keluar
              </Button>
            )}
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold">No</TableHead>
                      <TableHead className="font-semibold">No. Surat</TableHead>
                      <TableHead className="font-semibold">Tgl Surat</TableHead>
                      <TableHead className="font-semibold">Tujuan</TableHead>
                      <TableHead className="font-semibold">Perihal</TableHead>
                      <TableHead className="font-semibold text-center">Lampiran</TableHead>
                      <TableHead className="font-semibold text-center">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingOutgoing ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-12">Loading...</TableCell>
                      </TableRow>
                    ) : outgoingMails.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-12 text-gray-500">
                          Belum ada surat keluar
                        </TableCell>
                      </TableRow>
                    ) : (
                      outgoingMails.map((mail, idx) => (
                        <TableRow key={mail.id} className="hover:bg-gray-50">
                          <TableCell>{idx + 1}</TableCell>
                          <TableCell className="font-medium">{mail.nomor_surat}</TableCell>
                          <TableCell>{format(new Date(mail.tanggal_surat), 'dd/MM/yyyy')}</TableCell>
                          <TableCell>{mail.tujuan}</TableCell>
                          <TableCell>{mail.perihal}</TableCell>
                          <TableCell className="text-center">
                            {mail.attachments && mail.attachments.length > 0 ? (
                              <div className="flex items-center justify-center gap-1">
                                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                  <Paperclip className="w-3 h-3 mr-1" />
                                  {mail.attachments.length}
                                </Badge>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => window.open(mail.attachments[0], '_blank')}
                                  className="h-7 px-2 text-xs text-blue-600 hover:bg-blue-50"
                                >
                                  <Eye className="w-3 h-3 mr-1" />
                                  View
                                </Button>
                              </div>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {(canEdit || canDelete) && (
                              <div className="flex justify-center gap-1">
                                {canEdit && (
                                  <Button variant="ghost" size="icon" onClick={() => handleEdit(mail, 'outgoing')} className="h-8 w-8">
                                    <Pencil className="h-4 w-4 text-blue-600" />
                                  </Button>
                                )}
                                {canDelete && (
                                  <Button variant="ghost" size="icon" onClick={() => handleDelete(mail, 'outgoing')} className="h-8 w-8">
                                    <Trash2 className="h-4 w-4 text-red-600" />
                                  </Button>
                                )}
                              </div>
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <LetterHistoryPanel />
        </TabsContent>

        <TabsContent value="codes">
          <div className="flex justify-end mb-4">
            {canCreate && (
              <Button onClick={() => setCodeDialogOpen(true)} className="bg-purple-600 hover:bg-purple-700">
                <Plus className="w-4 h-4 mr-2" />
                Tambah Kode Surat
              </Button>
            )}
          </div>
          <DataTable
            columns={[
              { header: 'Kode', accessor: 'kode', render: (row) => <Badge className="bg-purple-600">{row.kode}</Badge> },
              { header: 'Kategori', accessor: 'kategori' },
              { header: 'Keterangan', accessor: 'keterangan', render: (row) => row.keterangan || '-' }
            ]}
            data={mailCodes}
            isLoading={loadingCodes}
            onEdit={canEdit ? handleEditCode : undefined}
            onDelete={canDelete ? handleDeleteCode : undefined}
            emptyMessage="Belum ada kode surat"
          />
        </TabsContent>
      </Tabs>

      {/* Add/Edit Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Edit' : 'Tambah'} {mailType === 'incoming' ? 'Surat Masuk' : 'Surat Keluar'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Nomor Surat *</Label>
                <Input
                  value={formData.nomor_surat}
                  onChange={(e) => setFormData({...formData, nomor_surat: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Tanggal Surat *</Label>
                <Input
                  type="date"
                  value={formData.tanggal_surat}
                  onChange={(e) => setFormData({...formData, tanggal_surat: e.target.value})}
                  required
                />
              </div>
              {mailType === 'incoming' && (
                <div>
                  <Label>Tanggal Terima *</Label>
                  <Input
                    type="date"
                    value={formData.tanggal_terima}
                    onChange={(e) => setFormData({...formData, tanggal_terima: e.target.value})}
                    required
                  />
                </div>
              )}
              <div className={mailType === 'incoming' ? '' : 'md:col-span-2'}>
                <Label>{mailType === 'incoming' ? 'Pengirim' : 'Tujuan'} *</Label>
                <Input
                  value={mailType === 'incoming' ? formData.pengirim : formData.tujuan}
                  onChange={(e) => setFormData({
                    ...formData, 
                    [mailType === 'incoming' ? 'pengirim' : 'tujuan']: e.target.value
                  })}
                  required
                />
              </div>
              <div className="md:col-span-2">
                <Label>Perihal *</Label>
                <Input
                  value={formData.perihal}
                  onChange={(e) => setFormData({...formData, perihal: e.target.value})}
                  required
                />
              </div>
              <div className="md:col-span-2">
                <Label>Keterangan</Label>
                <Textarea
                  value={formData.keterangan}
                  onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
                  rows={3}
                />
              </div>
              <div className="md:col-span-2">
                <Label>Lampiran Dokumen</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                  <input
                    key={fileInputKey}
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif"
                    onChange={handleFileUpload}
                    disabled={uploadingFiles}
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">
                      {uploadingFiles ? 'Mengunggah...' : 'Klik untuk upload file'}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      PDF, DOC, DOCX, XLS, XLSX, JPG, PNG (Max 10MB)
                    </p>
                  </label>
                </div>
                {formData.attachments && formData.attachments.length > 0 && (
                  <div className="mt-3 space-y-2">
                    <p className="text-sm font-medium text-gray-700">File terlampir ({formData.attachments.length}):</p>
                    {formData.attachments.map((url, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-gray-50 p-2 rounded border">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <FileText className="w-4 h-4 text-blue-600 flex-shrink-0" />
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline truncate"
                          >
                            {getFileName(url)}
                          </a>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveAttachment(idx)}
                          className="ml-2 p-1 hover:bg-red-100 rounded"
                        >
                          <X className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} disabled={isProcessing}>Batal</Button>
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700" disabled={isProcessing}>
                {editingId ? 'Simpan Perubahan' : 'Tambah Surat'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Surat?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus surat "{selectedMail?.nomor_surat}"? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
              disabled={isProcessing}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={codeDialogOpen} onOpenChange={setCodeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCodeId ? 'Edit Kode Surat' : 'Tambah Kode Surat'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitCode} className="space-y-4">
            <div>
              <Label>Kode *</Label>
              <Input
                value={codeFormData.kode}
                onChange={(e) => setCodeFormData({...codeFormData, kode: e.target.value})}
                required
                placeholder="Contoh: 001/KS/2024"
              />
            </div>
            <div>
              <Label>Kategori *</Label>
              <Input
                value={codeFormData.kategori}
                onChange={(e) => setCodeFormData({...codeFormData, kategori: e.target.value})}
                required
                placeholder="Contoh: Kesiswaan"
              />
            </div>
            <div>
              <Label>Keterangan</Label>
              <Textarea
                value={codeFormData.keterangan}
                onChange={(e) => setCodeFormData({...codeFormData, keterangan: e.target.value})}
                rows={3}
                placeholder="Keterangan kode surat..."
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseCodeDialog} disabled={isProcessing}>Batal</Button>
              <Button type="submit" className="bg-purple-600 hover:bg-purple-700" disabled={isProcessing}>
                {editingCodeId ? 'Simpan Perubahan' : 'Tambah'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteCodeDialogOpen} onOpenChange={setDeleteCodeDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Kode Surat?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus kode surat {selectedCode?.kode}? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                setDeleteCodeDialogOpen(false);
                await deleteWithProgress(selectedCode?.id, (id) => base44.entities.MailCode.delete(id), {
                  title: 'Menghapus Kode Surat',
                  successMessage: 'Kode surat berhasil dihapus',
                  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mailCodes'] })
                });
              }}
              className="bg-red-600 hover:bg-red-700"
              disabled={isProcessing}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <LoadingOverlay {...loadingState} />
      </div>
      );
      }