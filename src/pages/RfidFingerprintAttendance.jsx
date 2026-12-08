import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '@/components/ui/PageHeader';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import RFIDTerminal from '@/components/rfid/RFIDTerminal';
import RFIDDeviceStatus from '@/components/rfid/RFIDDeviceStatus';
import RFIDRegistration from '@/components/rfid/RFIDRegistration';
import FingerprintEnrollment from '@/components/rfid/FingerprintEnrollment';
import RFIDActivityLog from '@/components/rfid/RFIDActivityLog';
import RfidSetupGuide from '@/components/rfid/RfidSetupGuide';

export default function RfidFingerprintAttendance() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tab') || 'terminal');

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && t !== tab) setTab(t);
  }, [searchParams]);

  const handleTabChange = (v) => {
    setTab(v);
    setSearchParams({ tab: v });
  };

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="PRESENSI RFID + FINGERPRINT"
        description="Sistem Presensi Terintegrasi E-DIAJAR — SMK KIMIA DHARMA BHAKTI BANDUNG"
      />

      <Tabs value={tab} onValueChange={handleTabChange} className="mt-6">
        <TabsList className="grid grid-cols-2 md:grid-cols-5 w-full">
          <TabsTrigger value="terminal">Terminal</TabsTrigger>
          <TabsTrigger value="registrasi">Registrasi RFID</TabsTrigger>
          <TabsTrigger value="fingerprint">Fingerprint</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
          <TabsTrigger value="aktivitas">Aktivitas</TabsTrigger>
          <TabsTrigger value="panduan">Panduan Setup</TabsTrigger>
        </TabsList>

        <TabsContent value="terminal" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2"><RFIDTerminal /></div>
            <div><RFIDDeviceStatus /></div>
          </div>
        </TabsContent>

        <TabsContent value="registrasi" className="mt-4">
          <RFIDRegistration />
        </TabsContent>

        <TabsContent value="fingerprint" className="mt-4">
          <FingerprintEnrollment />
        </TabsContent>

        <TabsContent value="monitoring" className="mt-4">
          <RFIDDeviceStatus />
        </TabsContent>

        <TabsContent value="aktivitas" className="mt-4">
          <RFIDActivityLog />
        </TabsContent>

        <TabsContent value="panduan" className="mt-4">
          <RfidSetupGuide />
        </TabsContent>
      </Tabs>
    </div>
  );
}