import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageHeader from '@/components/ui/PageHeader';
import KIBTab from '@/components/kib/KIBTab.jsx';
import { ClipboardList } from 'lucide-react';
import usePageLock from '@/components/utils/usePageLock';

const KIB_TABS = [
  { key: 'A', label: 'KIB A', subtitle: 'Tanah' },
  { key: 'B', label: 'KIB B', subtitle: 'Peralatan & Mesin' },
  { key: 'C', label: 'KIB C', subtitle: 'Gedung & Bangunan' },
  { key: 'D', label: 'KIB D', subtitle: 'Jalan/Irigasi/Jaringan' },
  { key: 'E', label: 'KIB E', subtitle: 'Aset Tetap Lainnya' },
  { key: 'F', label: 'KIB F', subtitle: 'Konstruksi dlm Pengerjaan' },
];

export default function KartuInventarisBarang() {
  const [activeTab, setActiveTab] = useState('A');
  const { canCreate, canEdit, canDelete } = usePageLock('kartu_inventaris_barang');

  const { data: facilities = [] } = useQuery({
    queryKey: ['facilities'],
    queryFn: () => base44.entities.Facility.list(),
  });

  const { data: inventoryItems = [] } = useQuery({
    queryKey: ['inventoryItems'],
    queryFn: () => base44.entities.InventoryItem.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const res = await base44.entities.SchoolProfile.list();
      return res[0] || null;
    },
  });

  return (
    <div>
      <PageHeader
        title="Kartu Inventaris Barang (KIB)"
        description="Pengelolaan aset sekolah berdasarkan kategori KIB A sampai KIB F sesuai standar pengelolaan barang milik negara/daerah"
        actions={
          <div className="flex items-center gap-2 text-xs text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200">
            <ClipboardList className="w-4 h-4" />
            <span>Gunakan tombol <strong>Import Data</strong> untuk menarik data dari Sarana Prasarana & Inventaris Barang</span>
          </div>
        }
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-2">
        <TabsList className="grid grid-cols-6 w-full h-auto bg-gray-100 p-1 rounded-xl mb-4">
          {KIB_TABS.map(tab => (
            <TabsTrigger
              key={tab.key}
              value={tab.key}
              className="flex flex-col items-center py-2 px-1 data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg"
            >
              <span className="font-bold text-sm">{tab.label}</span>
              <span className="text-[10px] text-gray-500 leading-tight text-center hidden sm:block">{tab.subtitle}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {KIB_TABS.map(tab => (
          <TabsContent key={tab.key} value={tab.key}>
            <KIBTab
              kibType={tab.key}
              facilities={facilities}
              inventoryItems={inventoryItems}
              schoolProfile={schoolProfile}
              canCreate={canCreate}
              canEdit={canEdit}
              canDelete={canDelete}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}