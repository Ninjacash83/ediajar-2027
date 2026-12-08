import React, { useState } from 'react';
import { Brain, FileQuestion, BarChart3 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TestList from '@/components/psychology/TestList';
import QuestionBank from '@/components/psychology/QuestionBank';
import ResultList from '@/components/psychology/ResultList';
import ResultDetail from '@/components/psychology/ResultDetail';
import PageHeader from '@/components/ui/PageHeader';

export default function PsychologyTestAdmin() {
  const [selectedResultId, setSelectedResultId] = useState(null);

  return (
    <div className="space-y-6">
      <PageHeader title="Tes Psikologi" description="Kelola tes psikologi, bank soal, dan analisis hasil tes siswa" />

      {selectedResultId ? (
        <ResultDetail resultId={selectedResultId} onBack={() => setSelectedResultId(null)} />
      ) : (
        <Tabs defaultValue="tests">
          <TabsList>
            <TabsTrigger value="tests" className="gap-2"><Brain className="w-4 h-4" /> Manajemen Tes</TabsTrigger>
            <TabsTrigger value="questions" className="gap-2"><FileQuestion className="w-4 h-4" /> Bank Soal</TabsTrigger>
            <TabsTrigger value="results" className="gap-2"><BarChart3 className="w-4 h-4" /> Hasil Tes</TabsTrigger>
          </TabsList>
          <TabsContent value="tests" className="mt-4"><TestList /></TabsContent>
          <TabsContent value="questions" className="mt-4"><QuestionBank /></TabsContent>
          <TabsContent value="results" className="mt-4"><ResultList onViewResult={setSelectedResultId} /></TabsContent>
        </Tabs>
      )}
    </div>
  );
}