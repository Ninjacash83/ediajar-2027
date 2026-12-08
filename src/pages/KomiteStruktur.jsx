import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import PageHeader from '@/components/ui/PageHeader';
import { Users, Phone, Mail, Briefcase, Crown } from 'lucide-react';

const JABATAN_ORDER = ['Ketua', 'Wakil Ketua', 'Sekretaris', 'Bendahara', 'Sie Pendidikan', 'Sie Sarana', 'Sie Humas', 'Anggota'];
const JABATAN_STYLE = {
  'Ketua': { card: 'border-red-300 bg-gradient-to-br from-red-50 to-white', badge: 'bg-red-500 text-white', icon: Crown },
  'Wakil Ketua': { card: 'border-orange-300 bg-gradient-to-br from-orange-50 to-white', badge: 'bg-orange-500 text-white', icon: Users },
  'Sekretaris': { card: 'border-blue-300 bg-gradient-to-br from-blue-50 to-white', badge: 'bg-blue-500 text-white', icon: Users },
  'Bendahara': { card: 'border-green-300 bg-gradient-to-br from-green-50 to-white', badge: 'bg-green-500 text-white', icon: Users },
  'Sie Pendidikan': { card: 'border-purple-300 bg-gradient-to-br from-purple-50 to-white', badge: 'bg-purple-500 text-white', icon: Users },
  'Sie Sarana': { card: 'border-cyan-300 bg-gradient-to-br from-cyan-50 to-white', badge: 'bg-cyan-500 text-white', icon: Users },
  'Sie Humas': { card: 'border-pink-300 bg-gradient-to-br from-pink-50 to-white', badge: 'bg-pink-500 text-white', icon: Users },
  'Anggota': { card: 'border-gray-300 bg-gradient-to-br from-gray-50 to-white', badge: 'bg-gray-500 text-white', icon: Users },
};

function MemberCard({ member, style }) {
  const Icon = style.icon;
  return (
    <Card className={`${style.card} border-2`}>
      <CardContent className="p-4 flex items-start gap-3">
        <div className="w-12 h-12 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center overflow-hidden flex-shrink-0">
          {member.foto_url ? <img src={member.foto_url} alt={member.nama} className="w-full h-full object-cover" /> : <Icon className="w-6 h-6 text-gray-400" />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{member.nama}</p>
          <Badge className={`${style.badge} text-xs mt-1`}>{member.jabatan}</Badge>
          {member.no_hp && <p className="text-xs text-gray-500 flex items-center gap-1 mt-1"><Phone className="w-3 h-3" />{member.no_hp}</p>}
          {member.pekerjaan && <p className="text-xs text-gray-500 flex items-center gap-1"><Briefcase className="w-3 h-3" />{member.pekerjaan}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

export default function KomiteStruktur() {
  const { data: members = [], isLoading } = useQuery({
    queryKey: ['komiteMembers'],
    queryFn: () => base44.entities.KomiteMember.list('-created_date', 200)
  });

  const grouped = JABATAN_ORDER.map(j => ({ jabatan: j, members: members.filter(m => m.jabatan === j) })).filter(g => g.members.length > 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Struktur Komite" description="Susunan kepengurusan komite sekolah/madrasah/PKBM" />
      {isLoading ? (
        <Card><CardContent className="py-12 text-center text-gray-400">Memuat data...</CardContent></Card>
      ) : grouped.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-gray-400">Belum ada data anggota komite. Silakan tambahkan data pada menu Data Komite.</CardContent></Card>
      ) : (
        <div className="space-y-6">
          {grouped.map(group => {
            const style = JABATAN_STYLE[group.jabatan] || JABATAN_STYLE['Anggota'];
            const isTop = ['Ketua', 'Wakil Ketua', 'Sekretaris', 'Bendahara'].includes(group.jabatan);
            return (
              <Card key={group.jabatan}>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    <span className={`w-8 h-8 rounded-lg ${style.badge} flex items-center justify-center`}>
                      <style.icon className="w-4 h-4" />
                    </span>
                    {group.jabatan}
                    <Badge variant="secondary" className="ml-1">{group.members.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={isTop ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3' : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3'}>
                    {group.members.map(m => <MemberCard key={m.id} member={m} style={style} />)}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}