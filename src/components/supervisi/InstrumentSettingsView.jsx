import React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Card, CardContent } from '@/components/ui/card';
import { INSTRUMENTS } from '@/lib/supervisi/instruments';

function InstrumentInfo({ cfg }) {
  const total = cfg.sections.reduce((a, s) => a + s.indicators.length, 0);
  return (
    <div className="space-y-4">
      <Card className="rounded-2xl">
        <CardContent className="p-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div><p className="text-xs text-gray-500">Versi</p><b>{cfg.version}</b></div>
          <div><p className="text-xs text-gray-500">Total Indikator</p><b>{total}</b></div>
          <div><p className="text-xs text-gray-500">Skor Maksimal</p><b>{cfg.maxScore}</b></div>
          <div><p className="text-xs text-gray-500">Rumus</p><b>{cfg.formulaText}</b></div>
        </CardContent>
      </Card>
      {cfg.predicates && (
        <Card className="rounded-2xl"><CardContent className="p-4 text-sm space-y-1">
          <p className="font-semibold">Predikat</p>
          {cfg.predicates.map((p) => <p key={p.label}>{p.range} = {p.label}</p>)}
        </CardContent></Card>
      )}
      <Accordion type="multiple" className="bg-white rounded-2xl border px-4">
        {cfg.sections.map((s) => (
          <AccordionItem key={s.id} value={s.id}>
            <AccordionTrigger className="text-sm">{s.title} <span className="ml-2 text-xs text-gray-500 font-normal">({s.indicators.length} indikator · maks {s.indicators.length * 4})</span></AccordionTrigger>
            <AccordionContent>
              <ol className="list-decimal pl-5 space-y-1 text-sm text-gray-700">{s.indicators.map((t, i) => <li key={i}>{t}</li>)}</ol>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}

export default function InstrumentSettingsView() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600 bg-blue-50 border border-blue-200 rounded-lg p-3">
        Teks indikator, urutan, bagian, dan rumus dikunci mengikuti dokumen sumber instrumen TP 2026/2027 agar hasil penilaian tetap konsisten dan dapat dibandingkan.
      </p>
      <Tabs defaultValue="supervision">
        <TabsList>
          <TabsTrigger value="supervision">Supervisi Guru</TabsTrigger>
          <TabsTrigger value="peer">Observasi Sejawat</TabsTrigger>
        </TabsList>
        <TabsContent value="supervision"><InstrumentInfo cfg={INSTRUMENTS.supervision} /></TabsContent>
        <TabsContent value="peer"><InstrumentInfo cfg={INSTRUMENTS.peer} /></TabsContent>
      </Tabs>
    </div>
  );
}