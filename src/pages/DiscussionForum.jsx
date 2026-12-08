import React, { useState, useMemo, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Plus, Pin, Send, Users, Printer, QrCode, Download, LinkIcon, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import QRCode from 'qrcode.react';
import usePageLock from '@/components/utils/usePageLock';
import { exportTableToPDF } from '@/components/utils/pdfExport';
import { useTeacherIdentity } from '@/hooks/useTeacherIdentity';
import { formatSubjectLabel } from '@/hooks/useSubjectLabel';

export default function DiscussionForum() {
  const { canCreate, canEdit, canDelete } = usePageLock('discussion_forum');
  const { teacherIdentity, shouldFilterByGuru, isAdminGuru: isAdmin } = useTeacherIdentity();
  const [showPostForm, setShowPostForm] = useState(false);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const qrRef = useRef();
  const [selectedPost, setSelectedPost] = useState(null);
  const [postData, setPostData] = useState({
    kelas_id: '',
    mata_pelajaran_id: '',
    judul: '',
    konten: '',
    kategori: 'Umum',
    penulis_id: '',
    penulis_nama: '',
    penulis_tipe: 'Siswa',
    file_url: '',
    is_pinned: false,
    status: 'Aktif'
  });

  const [replyData, setReplyData] = useState({
    post_id: '',
    konten: '',
    penulis_id: '',
    penulis_nama: '',
    penulis_tipe: 'Siswa',
    file_url: '',
    is_answer: false
  });

  const queryClient = useQueryClient();

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['forumPosts'],
    queryFn: () => base44.entities.ForumPost.list('-created_date')
  });

  const { data: replies = [] } = useQuery({
    queryKey: ['forumReplies'],
    queryFn: () => base44.entities.ForumReply.list('-created_date')
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  const filteredSubjects = useMemo(() => {
    let result = shouldFilterByGuru
      ? subjects.filter(s => s.guru_pengampu_id === teacherIdentity.id)
      : subjects;
    return result.sort((a, b) => a.nama_mapel.localeCompare(b.nama_mapel));
  }, [subjects, shouldFilterByGuru, teacherIdentity]);

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const createPostMutation = useMutation({
    mutationFn: (data) => base44.entities.ForumPost.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
      toast.success('Topik berhasil dibuat');
      setShowPostForm(false);
      resetPostForm();
    }
  });

  const createReplyMutation = useMutation({
    mutationFn: (data) => base44.entities.ForumReply.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumReplies'] });
      toast.success('Balasan berhasil ditambahkan');
      setShowReplyForm(false);
      resetReplyForm();
    }
  });

  const deletePostMutation = useMutation({
    mutationFn: (postId) => base44.entities.ForumPost.delete(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumPosts'] });
      toast.success('Topik berhasil dihapus');
    }
  });

  const deleteReplyMutation = useMutation({
    mutationFn: (replyId) => base44.entities.ForumReply.delete(replyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forumReplies'] });
      toast.success('Balasan berhasil dihapus');
    }
  });

  const handleCreatePost = (e) => {
    e.preventDefault();
    createPostMutation.mutate(postData);
  };

  const handleCreateReply = (e) => {
    e.preventDefault();
    createReplyMutation.mutate(replyData);
  };

  const handleOpenReply = (post) => {
    setSelectedPost(post);
    setReplyData({ ...replyData, post_id: post.id });
    setShowReplyForm(true);
  };

  const resetPostForm = () => {
    setPostData({
      kelas_id: '',
      mata_pelajaran_id: '',
      judul: '',
      konten: '',
      kategori: 'Umum',
      penulis_id: '',
      penulis_nama: '',
      penulis_tipe: 'Siswa',
      file_url: '',
      is_pinned: false,
      status: 'Aktif'
    });
  };

  const resetReplyForm = () => {
    setReplyData({
      post_id: '',
      konten: '',
      penulis_id: '',
      penulis_nama: '',
      penulis_tipe: 'Siswa',
      file_url: '',
      is_answer: false
    });
  };

  const getPostReplies = (postId) => {
    return replies.filter(r => r.post_id === postId);
  };

  const getCategoryColor = (kategori) => {
    const colors = {
      'Pertanyaan': 'bg-blue-100 text-blue-700',
      'Diskusi': 'bg-green-100 text-green-700',
      'Pengumuman': 'bg-yellow-100 text-yellow-700',
      'Tugas': 'bg-red-100 text-red-700',
      'Umum': 'bg-gray-100 text-gray-700'
    };
    return colors[kategori] || colors['Umum'];
  };

  const handleDownloadQR = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = 'forum-diskusi-qrcode.png';
      link.href = canvas.toDataURL();
      link.click();
      toast.success('QR Code berhasil diunduh');
    }
  };

  const handleOpenPage = () => {
    const publicUrl = window.location.href.replace('DiscussionForum', 'PublicDiscussionForum');
    window.open(publicUrl, '_blank');
  };

  const handlePrintPDF = () => {
    const headers = ['Judul', 'Kategori', 'Penulis', 'Tipe', 'Balasan', 'Status'];
    const rows = posts.map((item) => [
      item.judul || '-',
      item.kategori || '-',
      item.penulis_nama || '-',
      item.penulis_tipe || '-',
      getPostReplies(item.id).length.toString(),
      item.status || '-'
    ]);
    exportTableToPDF('Daftar Forum Diskusi', headers, rows, '', '', schoolProfile);
  };

  return (
    <div>
      <PageHeader
        title="💬 Forum Diskusi"
        description="Diskusi dan tanya jawab antar guru dan siswa"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowQRCode(true)}>
              <QrCode className="w-4 h-4 mr-2" />
              Lihat QR Code
            </Button>
            <Button variant="outline" onClick={handlePrintPDF}>
              <Printer className="w-4 h-4 mr-2" />
              Cetak PDF
            </Button>
            {canCreate && (
              <Button onClick={() => setShowPostForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Buat Topik Baru
              </Button>
            )}
          </div>
        }
      />

      <div className="space-y-4">
        {posts.map((post) => {
          const postReplies = getPostReplies(post.id);
          return (
            <Card key={post.id} className={post.is_pinned ? 'border-blue-500 border-2' : ''}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {post.is_pinned && (
                        <Pin className="w-4 h-4 text-blue-600" />
                      )}
                      <Badge className={getCategoryColor(post.kategori)}>
                        {post.kategori}
                      </Badge>
                      {post.mata_pelajaran_id && (
                        <Badge variant="outline">
                          {subjects.find(s => s.id === post.mata_pelajaran_id)?.nama_mapel}
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="text-lg">{post.judul}</CardTitle>
                    <p className="text-sm text-gray-500 mt-1">
                      oleh <span className="font-medium">{post.penulis_nama}</span> 
                      <span className="mx-2">•</span>
                      {post.penulis_tipe}
                    </p>
                  </div>
                  {canDelete && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deletePostMutation.mutate(post.id)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 whitespace-pre-wrap mb-4">{post.konten}</p>
                
                {postReplies.length > 0 && (
                  <div className="border-t pt-4 space-y-3">
                    <p className="text-sm font-medium text-gray-500 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4" />
                      {postReplies.length} Balasan
                    </p>
                    {postReplies.map((reply) => (
                       <div key={reply.id} className="pl-4 border-l-2 border-gray-200 flex items-start justify-between gap-2">
                         <div className="flex-1">
                           <p className="text-sm font-medium text-gray-900">
                             {reply.penulis_nama} 
                             <span className="font-normal text-gray-500 ml-2">({reply.penulis_tipe})</span>
                             {reply.is_answer && (
                               <Badge className="ml-2 bg-green-100 text-green-700">Jawaban Terbaik</Badge>
                             )}
                           </p>
                           <p className="text-sm text-gray-700 mt-1">{reply.konten}</p>
                         </div>
                         {canDelete && (
                           <Button
                             variant="ghost"
                             size="sm"
                             onClick={() => deleteReplyMutation.mutate(reply.id)}
                             className="text-red-600 hover:bg-red-50 mt-1"
                           >
                             <Trash2 className="w-3 h-3" />
                           </Button>
                         )}
                       </div>
                     ))}
                  </div>
                )}

                {canCreate && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-4"
                    onClick={() => handleOpenReply(post)}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Balas
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}

        {posts.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center text-gray-500">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p>Belum ada topik diskusi</p>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={showQRCode} onOpenChange={setShowQRCode}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>QR Code - Forum Diskusi</DialogTitle>
          </DialogHeader>
          <div className="flex justify-center p-4 bg-white rounded" ref={qrRef}>
            <QRCode value={window.location.href.replace('DiscussionForum', 'PublicDiscussionForum')} size={256} level="H" />
          </div>
          <p className="text-sm text-gray-600 text-center">Scan QR code untuk membuka halaman forum diskusi</p>
          <div className="flex gap-2 justify-center pt-4">
            <Button variant="outline" onClick={handleDownloadQR}>
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <Button onClick={handleOpenPage}>
              <LinkIcon className="w-4 h-4 mr-2" />
              Buka Halaman
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showPostForm} onOpenChange={setShowPostForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Buat Topik Diskusi Baru</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreatePost} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Kategori *</Label>
                <Select value={postData.kategori} onValueChange={(val) => setPostData({...postData, kategori: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pertanyaan">Pertanyaan</SelectItem>
                    <SelectItem value="Diskusi">Diskusi</SelectItem>
                    <SelectItem value="Pengumuman">Pengumuman</SelectItem>
                    <SelectItem value="Tugas">Tugas</SelectItem>
                    <SelectItem value="Umum">Umum</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Mata Pelajaran</Label>
                <Select value={postData.mata_pelajaran_id} onValueChange={(val) => setPostData({...postData, mata_pelajaran_id: val})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih (opsional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredSubjects.map(s => (
                      <SelectItem key={s.id} value={s.id}>{formatSubjectLabel(s, teachers, isAdmin)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Judul *</Label>
              <Input
                value={postData.judul}
                onChange={(e) => setPostData({...postData, judul: e.target.value})}
                required
              />
            </div>

            <div>
              <Label>Konten *</Label>
              <Textarea
                value={postData.konten}
                onChange={(e) => setPostData({...postData, konten: e.target.value})}
                rows={6}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nama Penulis *</Label>
                <Input
                  value={postData.penulis_nama}
                  onChange={(e) => setPostData({...postData, penulis_nama: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Tipe Penulis *</Label>
                <Select value={postData.penulis_tipe} onValueChange={(val) => setPostData({...postData, penulis_tipe: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Siswa">Siswa</SelectItem>
                    <SelectItem value="Guru">Guru</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setShowPostForm(false)}>
                Batal
              </Button>
              <Button type="submit">
                Posting
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={showReplyForm} onOpenChange={setShowReplyForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Balas Topik: {selectedPost?.judul}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateReply} className="space-y-4">
            <div>
              <Label>Balasan *</Label>
              <Textarea
                value={replyData.konten}
                onChange={(e) => setReplyData({...replyData, konten: e.target.value})}
                rows={4}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nama Anda *</Label>
                <Input
                  value={replyData.penulis_nama}
                  onChange={(e) => setReplyData({...replyData, penulis_nama: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label>Anda adalah *</Label>
                <Select value={replyData.penulis_tipe} onValueChange={(val) => setReplyData({...replyData, penulis_tipe: val})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Siswa">Siswa</SelectItem>
                    <SelectItem value="Guru">Guru</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setShowReplyForm(false)}>
                Batal
              </Button>
              <Button type="submit">
                <Send className="w-4 h-4 mr-2" />
                Kirim Balasan
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}