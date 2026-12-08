import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { MessageSquare, Search, Loader2, Reply, Send } from 'lucide-react';
import StudentBackButton from '@/components/student/StudentBackButton';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { toast } from 'sonner';

export default function PublicDiscussionForum() {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedPost, setExpandedPost] = useState(null);
  const [replyDialogOpen, setReplyDialogOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [replyForm, setReplyForm] = useState({
    nama: '',
    tipe: '',
    konten: ''
  });

  const queryClient = useQueryClient();

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; }
  });

  const { studentWord, teacherWord, schoolWord } = useSchoolTerminology();

  const { data: posts = [], isLoading: isPostsLoading } = useQuery({
    queryKey: ['publicForumPosts'],
    queryFn: async () => {
      const result = await base44.entities.ForumPost.filter({
        status: 'Aktif'
      });
      return result.sort((a, b) => {
        if (a.is_pinned === b.is_pinned) return new Date(b.created_date) - new Date(a.created_date);
        return a.is_pinned ? -1 : 1;
      });
    }
  });

  const { data: replies = [] } = useQuery({
    queryKey: ['publicForumReplies'],
    queryFn: () => base44.entities.ForumReply.list()
  });

  const filteredPosts = posts.filter(p => {
    const matchCategory = !selectedCategory || p.kategori === selectedCategory;
    const matchSearch = !searchQuery || 
      p.judul.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.konten.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const getCategoryColor = (category) => {
    const colors = {
      'Pertanyaan': 'bg-blue-100 text-blue-800',
      'Diskusi': 'bg-purple-100 text-purple-800',
      'Pengumuman': 'bg-red-100 text-red-800',
      'Tugas': 'bg-yellow-100 text-yellow-800',
      'Umum': 'bg-gray-100 text-gray-800'
    };
    return colors[category] || colors['Umum'];
  };

  const getPostReplies = (postId) => {
    return replies.filter(r => r.post_id === postId);
  };

  const createReplyMutation = useMutation({
    mutationFn: (data) => base44.entities.ForumReply.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['publicForumReplies'] });
      toast.success('Balasan berhasil dikirim');
      setReplyDialogOpen(false);
      setReplyForm({ nama: '', tipe: '', konten: '' });
      setSelectedPost(null);
    },
    onError: () => {
      toast.error('Gagal mengirim balasan');
    }
  });

  const handleReply = (post) => {
    setSelectedPost(post);
    setReplyDialogOpen(true);
  };

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    if (!replyForm.nama.trim() || !replyForm.tipe || !replyForm.konten.trim()) {
      toast.error('Semua field harus diisi');
      return;
    }
    if (!selectedPost) {
      toast.error('Post tidak ditemukan');
      return;
    }
    try {
      await createReplyMutation.mutateAsync({
        post_id: selectedPost.id,
        penulis_nama: replyForm.nama.trim(),
        penulis_tipe: replyForm.tipe,
        konten: replyForm.konten.trim(),
        is_answer: false
      });
    } catch (error) {
      console.error('Error submitting reply:', error);
      toast.error('Gagal mengirim balasan. Silakan coba lagi.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-8 px-4">
      <StudentBackButton />
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <MessageSquare className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Forum Diskusi</h1>
          <p className="text-xl text-gray-600">Berbagi pengetahuan dan berdiskusi</p>
        </div>

        <Card className="shadow-2xl border-0 mb-8">
          <CardContent className="p-8">
            <div className="space-y-4">
              {/* Search */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Cari Diskusi</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Cari judul atau konten diskusi..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Category Filter */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Kategori</label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Semua kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={null}>Semua kategori</SelectItem>
                    <SelectItem value="Pertanyaan">Pertanyaan</SelectItem>
                    <SelectItem value="Diskusi">Diskusi</SelectItem>
                    <SelectItem value="Pengumuman">Pengumuman</SelectItem>
                    <SelectItem value="Tugas">Tugas</SelectItem>
                    <SelectItem value="Umum">Umum</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Posts List */}
        {isPostsLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        ) : filteredPosts.length === 0 ? (
          <Card className="shadow-lg border-0">
            <CardContent className="p-12 text-center">
              <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Tidak ada diskusi yang ditemukan</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredPosts.map(post => {
              const postReplies = getPostReplies(post.id);
              const isExpanded = expandedPost === post.id;

              return (
                <Card key={post.id} className="shadow-lg border-0">
                  <CardContent className="p-6">
                    <div 
                      className="cursor-pointer"
                      onClick={() => setExpandedPost(isExpanded ? null : post.id)}
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {post.is_pinned && (
                              <Badge variant="outline" className="bg-yellow-100 text-yellow-800">📌 Pinned</Badge>
                            )}
                            <Badge className={getCategoryColor(post.kategori)}>
                              {post.kategori}
                            </Badge>
                          </div>

                          <h3 className="font-bold text-gray-900 text-lg mb-2">{post.judul}</h3>
                          
                          <p className="text-gray-700 text-sm mb-3 line-clamp-2">{post.konten}</p>

                          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                            <div>
                              <p className="font-medium text-gray-900">{post.penulis_nama}</p>
                              <p className="text-xs">{post.penulis_tipe}</p>
                            </div>
                            <div className="text-xs">
                              {format(new Date(post.created_date), 'd MMMM yyyy HH:mm', { locale: id })}
                            </div>
                            <div className="flex items-center gap-1">
                              <Reply className="w-4 h-4" />
                              {postReplies.length} balasan
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Replies */}
                      {isExpanded && (
                        <div className="mt-6 pt-6 border-t space-y-4">
                          <div className="flex items-center justify-between mb-4">
                            <p className="font-semibold text-gray-900 text-sm">Balasan ({postReplies.length})</p>
                            <Button 
                              size="sm" 
                              onClick={(e) => {
                                e.stopPropagation();
                                handleReply(post);
                              }}
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              <Reply className="w-4 h-4 mr-2" />
                              Balas
                            </Button>
                          </div>
                          {postReplies.length > 0 && postReplies.map(reply => (
                            <div key={reply.id} className="bg-gray-50 rounded-lg p-4 ml-4 border-l-2 border-blue-200">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <p className="font-medium text-gray-900">{reply.penulis_nama}</p>
                                  <p className="text-xs text-gray-600">{reply.penulis_tipe}</p>
                                </div>
                                <p className="text-xs text-gray-500">
                                  {format(new Date(reply.created_date), 'd MMM yyyy', { locale: id })}
                                </p>
                              </div>
                              <p className="text-sm text-gray-700">{reply.konten}</p>
                              {reply.is_answer && (
                                <Badge className="mt-2 bg-green-100 text-green-800">✓ Jawaban Terbaik</Badge>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <div className="text-center mt-8 text-sm text-gray-500">
          <p>© {schoolProfile?.tahun_ajaran?.split('/')[0] || new Date().getFullYear()} {schoolProfile?.nama_sekolah || schoolWord} - Semua Hak Dilindungi</p>
        </div>
      </div>

      {/* Reply Dialog */}
      <Dialog open={replyDialogOpen} onOpenChange={setReplyDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Balas Diskusi</DialogTitle>
            <DialogDescription>
              Kirim balasan Anda untuk topik diskusi ini
            </DialogDescription>
          </DialogHeader>
          {selectedPost && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="font-semibold text-gray-900 mb-2">{selectedPost.judul}</p>
              <p className="text-sm text-gray-600 line-clamp-2">{selectedPost.konten}</p>
            </div>
          )}
          <form onSubmit={handleSubmitReply} className="space-y-4">
            <div>
              <Label>Nama Anda *</Label>
              <Input
                value={replyForm.nama}
                onChange={(e) => setReplyForm({...replyForm, nama: e.target.value})}
                placeholder="Masukkan nama..."
              />
            </div>
            <div>
              <Label>Anda adalah *</Label>
              <Select value={replyForm.tipe} onValueChange={(v) => setReplyForm({...replyForm, tipe: v})}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih tipe..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Siswa">{studentWord}</SelectItem>
                  <SelectItem value="Guru">{teacherWord}</SelectItem>
                  <SelectItem value="Orang Tua">Orang Tua</SelectItem>
                  <SelectItem value="Alumni">Alumni</SelectItem>
                  <SelectItem value="Umum">Umum</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Balasan Anda *</Label>
              <Textarea
                value={replyForm.konten}
                onChange={(e) => setReplyForm({...replyForm, konten: e.target.value})}
                placeholder="Tulis balasan Anda..."
                rows={6}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setReplyDialogOpen(false)}>
                Batal
              </Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={createReplyMutation.isPending}>
                <Send className="w-4 h-4 mr-2" />
                {createReplyMutation.isPending ? 'Mengirim...' : 'Kirim Balasan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}