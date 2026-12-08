import React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import ResultsTable from './ResultsTable';

export default function ResultsTabs({ mode }) {
  return (
    <Tabs defaultValue="supervision">
      <TabsList>
        <TabsTrigger value="supervision">Supervisi Guru</TabsTrigger>
        <TabsTrigger value="peer">Observasi Sejawat</TabsTrigger>
      </TabsList>
      <TabsContent value="supervision"><ResultsTable type="supervision" mode={mode} /></TabsContent>
      <TabsContent value="peer"><ResultsTable type="peer" mode={mode} /></TabsContent>
    </Tabs>
  );
}