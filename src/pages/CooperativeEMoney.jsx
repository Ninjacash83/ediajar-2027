import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Search, Wallet, Minus, CreditCard, Users, GraduationCap } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function CooperativeEMoney() {
  const { canCreate, canEdit, canDelete } = usePageLock('cooperative_emoney');
  const { studentWord, teacherWord, classWord } = useSchoolTerminology();
  const [activeTab, setActiveTab] = useState('siswa');
  const [showTopUpDialog, setShowTopUpDialog] = useState(false);
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [selectedOwnerName, setSelectedOwnerName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [topUpAmount, setTopUpAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');

  const queryClient = useQueryClient();

  const { data: emoneyAccounts = [], isLoading } = useQuery({
    queryKey: ['studentEMoney'],
    queryFn: () => base44.entities.StudentEMoney.list('-created_date')
  });

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => base44.entities.Student.list()
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list()
  });

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list('nama')
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.StudentEMoney.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentEMoney'] })
  });

  const createTransactionMutation = useMutation({
    mutationFn: (data) => base44.entities.EMoneyTransaction.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['eMoneyTransactions'] })
  });

  const createEMoneyMutation = useMutation({
    mutationFn: (data) => base44.entities.StudentEMoney.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['studentEMoney'] })
  });

  // Realtime sync — pastikan saldo & transaksi e-money selalu fresh antar perangkat
  useEffect(() => {
    const unsub1 = base44.entities.StudentEMoney.subscribe(() => queryClient.invalidateQueries({ queryKey: ['studentEMoney'] }));
    const unsub2 = base44.entities.EMoneyTransaction.subscribe(() => queryClient.invalidateQueries({ queryKey: ['eMoneyTransactions'] }));
    return () => { unsub1?.(); unsub2?.(); };
  }, []);

  // Auto-create e-money accounts for students (guard isLoading agar tidak duplikat saat data belum ter-load)
  useEffect(() => {
    if (isLoading || students.length === 0) return;
    students.forEach(student => {
      const hasAccount = emoneyAccounts.find(acc => acc.siswa_id === student.id && (acc.tipe_pemilik === 'Siswa' || !acc.tipe_pemilik));
      if (!hasAccount) {
        createEMoneyMutation.mutate({
          siswa_id: student.id,
          tipe_pemilik: 'Siswa',
          nomor_kartu: `EM${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
          saldo: 0,
          status: 'Aktif'
        });
      }
    });
  }, [students.length, emoneyAccounts.length, isLoading]);

  // Auto-create e-money accounts for teachers (guard isLoading agar tidak duplikat saat data belum ter-load)
  useEffect(() => {
    if (isLoading || teachers.length === 0) return;
    teachers.filter(t => t.status_aktif !== false).forEach(teacher => {
      const hasAccount = emoneyAccounts.find(acc => acc.guru_id === teacher.id && acc.tipe_pemilik === 'Guru');
      if (!hasAccount) {
        createEMoneyMutation.mutate({
          guru_id: teacher.id,
          tipe_pemilik: 'Guru',
          nomor_kartu: `GME${Date.now()}${Math.random().toString(36).substr(2, 9)}`,
          saldo: 0,
          status: 'Aktif'
        });
      }
    });
  }, [teachers.length, emoneyAccounts.length, isLoading]);

  const doTopUp = async () => {
    if (!topUpAmount || isNaN(topUpAmount) || parseFloat(topUpAmount) <= 0) {
      toast.error('Masukkan nominal yang valid'); return;
    }
    const amount = parseFloat(topUpAmount);
    const newBalance = selectedAccount.saldo + amount;
    const now = new Date();
    await updateMutation.mutateAsync({ id: selectedAccount.id, data: { saldo: newBalance } });
    await createTransactionMutation.mutateAsync({
      siswa_id: selectedAccount.siswa_id || selectedAccount.guru_id,
      nomor_kartu: selectedAccount.nomor_kartu,
      tanggal: now.toISOString().split('T')[0],
      jam: now.toTimeString().split(' ')[0].substring(0, 5),
      jenis_transaksi: 'Top Up',
      nominal: amount,
      saldo_sebelum: selectedAccount.saldo,
      saldo_sesudah: newBalance,
      keterangan: `Top up saldo - ${selectedOwnerName}`,
      operator: 'Admin'
    });
    toast.success('Top up berhasil');
    setShowTopUpDialog(false); setTopUpAmount(''); setSelectedAccount(null);
  };

  const doWithdraw = async () => {
    if (!withdrawAmount || isNaN(withdrawAmount) || parseFloat(withdrawAmount) <= 0) {
      toast.error('Masukkan nominal yang valid'); return;
    }
    const amount = parseFloat(withdrawAmount);
    if (amount > selectedAccount.saldo) { toast.error('Saldo tidak mencukupi'); return; }
    const newBalance = selectedAccount.saldo - amount;
    const now = new Date();
    await updateMutation.mutateAsync({ id: selectedAccount.id, data: { saldo: newBalance } });
    await createTransactionMutation.mutateAsync({
      siswa_id: selectedAccount.siswa_id || selectedAccount.guru_id,
      nomor_kartu: selectedAccount.nomor_kartu,
      tanggal: now.toISOString().split('T')[0],
      jam: now.toTimeString().split(' ')[0].substring(0, 5),
      jenis_transaksi: 'Refund',
      nominal: amount,
      saldo_sebelum: selectedAccount.saldo,
      saldo_sesudah: newBalance,
      keterangan: `Tarik saldo - ${selectedOwnerName}`,
      operator: 'Admin'
    });
    toast.success('Penarikan berhasil');
    setShowWithdrawDialog(false); setWithdrawAmount(''); setSelectedAccount(null);
  };

  const openTopUp = (account, ownerName) => { setSelectedAccount(account); setSelectedOwnerName(ownerName); setShowTopUpDialog(true); };
  const openWithdraw = (account, ownerName) => { setSelectedAccount(account); setSelectedOwnerName(ownerName); setShowWithdrawDialog(true); };

  // Siswa data
  const studentsWithEMoney = students
    .filter(s => !s.tanggal_keluar && !s.alasan_keluar)
    .map(student => {
      const emoney = emoneyAccounts.find(acc => acc.siswa_id === student.id && (acc.tipe_pemilik === 'Siswa' || !acc.tipe_pemilik));
      const kelas = classes.find(c => c.id === student.kelas_id);
      return { ...student, emoney, className: kelas?.nama_kelas || '-' };
    });

  // Guru data
  const teachersWithEMoney = teachers
    .filter(t => t.status_aktif !== false)
    .map(teacher => {
      const emoney = emoneyAccounts.find(acc => acc.guru_id === teacher.id && acc.tipe_pemilik === 'Guru');
      return { ...teacher, emoney };
    });

  const totalSiswa = studentsWithEMoney.reduce((s, i) => s + (i.emoney?.saldo || 0), 0);
  const totalGuru = teachersWithEMoney.reduce((s, i) => s + (i.emoney?.saldo || 0), 0);

  const filteredStudents = studentsWithEMoney.filter(s =>
    s.nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.nis?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const filteredTeachers = teachersWithEMoney.filter(t =>
    t.nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.nip?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const EMoneyCard = ({ name, sub, emoney, onTopUp, onWithdraw }) => (
    <Card className="relative">
      <CardContent className="p-5">
        <Badge className={`absolute top-3 right-3 ${emoney?.saldo > 0 ? 'bg-gray-800 text-white' : 'border text-gray-500'}`}>
          Rp {(emoney?.saldo || 0).toLocaleString('id-ID')}
        </Badge>
        <h3 className="font-bold text-base text-gray-900 mb-0.5 pr-24">{name}</h3>
        <p className="text-sm text-gray-500 mb-4">{sub}</p>
        {canEdit && (
          <div className="flex gap-2">
            <Button size="sm" className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              onClick={() => emoney ? onTopUp(emoney) : toast.error('Akun e-money belum siap')}>
              <Plus className="w-4 h-4 mr-1" />Top Up
            </Button>
            <Button size="sm" className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              onClick={() => emoney ? onWithdraw(emoney) : toast.error('Akun e-money belum siap')}>
              <Minus className="w-4 h-4 mr-1" />Tarik
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">E-Money</h1>
          <p className="text-gray-500 mt-1">Kelola saldo e-money {studentWord.toLowerCase()} dan {teacherWord.toLowerCase()}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Saldo {studentWord}</p>
              <p className="text-2xl font-bold text-gray-900">Rp {totalSiswa.toLocaleString('id-ID')}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Saldo {teacherWord}</p>
              <p className="text-2xl font-bold text-gray-900">Rp {totalGuru.toLocaleString('id-ID')}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="mb-4">
        <CardContent className="pt-4 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <Input placeholder="Cari nama, NIS, NIP..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="siswa"><GraduationCap className="w-4 h-4 mr-1" />{studentWord} ({filteredStudents.length})</TabsTrigger>
          <TabsTrigger value="guru"><Users className="w-4 h-4 mr-1" />{teacherWord} ({filteredTeachers.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="siswa">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredStudents.map(student => (
              <EMoneyCard
                key={student.id}
                name={student.nama}
                sub={`${student.nis} • ${classWord} ${student.className}`}
                emoney={student.emoney}
                onTopUp={(acc) => openTopUp(acc, student.nama)}
                onWithdraw={(acc) => openWithdraw(acc, student.nama)}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="guru">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTeachers.map(teacher => (
              <EMoneyCard
                key={teacher.id}
                name={teacher.nama}
                sub={`${teacher.nip || 'Tanpa NIP'} • ${teacher.jabatan || '-'}`}
                emoney={teacher.emoney}
                onTopUp={(acc) => openTopUp(acc, teacher.nama)}
                onWithdraw={(acc) => openWithdraw(acc, teacher.nama)}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Top Up Dialog */}
      <Dialog open={showTopUpDialog} onOpenChange={(open) => { setShowTopUpDialog(open); if (!open) { setTopUpAmount(''); setSelectedAccount(null); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Top Up E-Money</DialogTitle></DialogHeader>
          {selectedAccount && (
            <div className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Pemilik</p>
                <p className="font-bold text-lg">{selectedOwnerName}</p>
                <p className="text-sm text-gray-500">Saldo Saat Ini: Rp {selectedAccount.saldo.toLocaleString('id-ID')}</p>
              </div>
              <div>
                <Label>Nominal Top Up</Label>
                <Input type="number" placeholder="Masukkan nominal" value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)} />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => { setShowTopUpDialog(false); setTopUpAmount(''); }}>Batal</Button>
                <Button className="bg-green-600" onClick={doTopUp}>Top Up</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Withdraw Dialog */}
      <Dialog open={showWithdrawDialog} onOpenChange={(open) => { setShowWithdrawDialog(open); if (!open) { setWithdrawAmount(''); setSelectedAccount(null); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Tarik Saldo E-Money</DialogTitle></DialogHeader>
          {selectedAccount && (
            <div className="space-y-4">
              <div className="bg-amber-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Pemilik</p>
                <p className="font-bold text-lg">{selectedOwnerName}</p>
                <p className="text-sm text-gray-500">Saldo Saat Ini: Rp {selectedAccount.saldo.toLocaleString('id-ID')}</p>
              </div>
              <div>
                <Label>Nominal Penarikan</Label>
                <Input type="number" placeholder="Masukkan nominal" value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)} />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={() => { setShowWithdrawDialog(false); setWithdrawAmount(''); }}>Batal</Button>
                <Button className="bg-amber-600" onClick={doWithdraw}>Tarik Saldo</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}