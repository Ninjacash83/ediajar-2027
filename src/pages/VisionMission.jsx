import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Save, Eye, Target, Award } from 'lucide-react';
import { toast } from 'sonner';
import usePageLock from '@/components/utils/usePageLock';
import useSchoolType from '@/hooks/useSchoolType';
import useCRUDWithProgress from '@/components/utils/useCRUDWithProgress';
import LoadingOverlay from '@/components/ui/LoadingOverlay';

export default function VisionMission() {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    visi: '',
    misi: '',
    tujuan: '',
    motto: ''
  });

  const queryClient = useQueryClient();
  const { canCreate, canEdit } = usePageLock('vision_mission');
  const { schoolWord } = useSchoolType();
  const { loadingState, isProcessing, createWithProgress, updateWithProgress } = useCRUDWithProgress();

  const { data: visionMissions = [] } = useQuery({
    queryKey: ['visionMissions'],
    queryFn: () => base44.entities.VisionMission.list()
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const currentData = visionMissions[0];



  const handleEdit = () => {
    if (currentData) {
      setFormData(currentData);
    }
    setIsEditing(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (currentData) {
      await updateWithProgress(currentData.id, formData, (id, data) => base44.entities.VisionMission.update(id, data), {
        title: 'Memperbarui Visi Misi',
        successMessage: 'Visi Misi berhasil diperbarui',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['visionMissions'] }); setIsEditing(false); }
      });
    } else {
      await createWithProgress(formData, (data) => base44.entities.VisionMission.create(data), {
        title: 'Menyimpan Visi Misi',
        successMessage: 'Visi Misi berhasil disimpan',
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['visionMissions'] }); setIsEditing(false); }
      });
    }
  };

  const misiArray = currentData?.misi?.split('\n').filter(m => m.trim()) || [];
  const tujuanArray = currentData?.tujuan?.split('\n').filter(t => t.trim()) || [];

  return (
    <div>
      <PageHeader 
        title={`Visi & Misi ${schoolWord}`}
        description={`Visi, Misi, dan Tujuan ${schoolProfile?.nama_sekolah || 'SMP ADZ DZAKIRIN'}`}
        actions={
          !isEditing && (currentData ? canEdit : canCreate) && (
            <Button onClick={handleEdit} className="bg-blue-600 hover:bg-blue-700">
              <Save className="w-4 h-4 mr-2" />
              {currentData ? 'Edit' : 'Tambah'} Visi Misi
            </Button>
          )
        }
      />

      {isEditing ? (
        <Card>
          <CardHeader>
            <CardTitle>Edit Visi & Misi</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>{`Visi ${schoolWord} *`}</Label>
                <Textarea
                  value={formData.visi}
                  onChange={(e) => setFormData({...formData, visi: e.target.value})}
                  required
                  rows={4}
                  placeholder="Masukkan visi sekolah..."
                />
              </div>
              <div>
                <Label>{`Misi ${schoolWord} (pisahkan dengan enter untuk list)`}</Label>
                <Textarea
                  value={formData.misi}
                  onChange={(e) => setFormData({...formData, misi: e.target.value})}
                  rows={8}
                  placeholder="Masukkan misi sekolah, satu misi per baris..."
                />
              </div>
              <div>
                <Label>{`Tujuan ${schoolWord} (pisahkan dengan enter untuk list)`}</Label>
                <Textarea
                  value={formData.tujuan}
                  onChange={(e) => setFormData({...formData, tujuan: e.target.value})}
                  rows={6}
                  placeholder="Masukkan tujuan sekolah, satu tujuan per baris..."
                />
              </div>
              <div>
                <Label>{`Motto ${schoolWord}`}</Label>
                <Textarea
                  value={formData.motto}
                  onChange={(e) => setFormData({...formData, motto: e.target.value})}
                  rows={2}
                  placeholder="Masukkan motto sekolah..."
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setIsEditing(false)} disabled={isProcessing}>
                  Batal
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" disabled={isProcessing}>
                  <Save className="w-4 h-4 mr-2" />
                  Simpan
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : currentData ? (
        <div className="space-y-6">
          {/* Visi */}
          <Card className="border-l-4 border-l-blue-600">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100">
              <CardTitle className="flex items-center gap-2 text-blue-900">
                <Eye className="w-5 h-5" />
                VISI
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="text-lg text-gray-800 leading-relaxed font-medium">
                {currentData.visi}
              </p>
            </CardContent>
          </Card>

          {/* Misi */}
          {misiArray.length > 0 && (
            <Card className="border-l-4 border-l-green-600">
              <CardHeader className="bg-gradient-to-r from-green-50 to-green-100">
                <CardTitle className="flex items-center gap-2 text-green-900">
                  <Target className="w-5 h-5" />
                  MISI
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <ol className="space-y-3">
                  {misiArray.map((misi, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span className="flex-shrink-0 w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                        {idx + 1}
                      </span>
                      <span className="flex-1 text-gray-800 leading-relaxed pt-1">
                        {misi}
                      </span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          )}

          {/* Tujuan */}
          {tujuanArray.length > 0 && (
            <Card className="border-l-4 border-l-orange-600">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-orange-100">
                <CardTitle className="flex items-center gap-2 text-orange-900">
                  <Target className="w-5 h-5" />
                  TUJUAN
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <ul className="space-y-3">
                  {tujuanArray.map((tujuan, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span className="flex-shrink-0 w-2 h-2 bg-orange-600 rounded-full mt-2"></span>
                      <span className="flex-1 text-gray-800 leading-relaxed">
                        {tujuan}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Motto */}
          {currentData.motto && (
            <Card className="border-l-4 border-l-purple-600">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100">
                <CardTitle className="flex items-center gap-2 text-purple-900">
                  <Award className="w-5 h-5" />
                  MOTTO
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <p className="text-xl text-center text-purple-900 font-bold italic">
                  "{currentData.motto}"
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-gray-500">
            Belum ada data Visi & Misi. Klik tombol "Tambah Visi Misi" untuk menambahkan.
          </CardContent>
        </Card>
      )}
      <LoadingOverlay {...loadingState} />
    </div>
  );
}