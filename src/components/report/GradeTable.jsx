import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

// Hitung rata-rata dari nilai-nilai yang tidak null/undefined
function avg(vals) {
  const valid = vals.filter(v => v !== null && v !== undefined && v !== '');
  if (valid.length === 0) return '-';
  return (valid.reduce((a, b) => a + Number(b), 0) / valid.length).toFixed(1);
}

function GradeRow({ g, getSubjectName }) {
  const [expanded, setExpanded] = useState(false);

  const tugasVals = [g.tugas1, g.tugas2, g.tugas3, g.tugas4, g.tugas5, g.tugas6].filter(v => v != null && v !== '' && v > 0);
  const uhVals = [g.uh1, g.uh2, g.uh3, g.uh4, g.uh5, g.uh6].filter(v => v != null && v !== '' && v > 0);
  const praktekVals = [g.praktek1, g.praktek2, g.praktek3, g.praktek4, g.praktek5, g.praktek6].filter(v => v != null && v !== '' && v > 0);

  const avgTugas = avg(tugasVals);
  const avgUH = avg(uhVals);
  const avgPraktek = avg(praktekVals);

  return (
    <>
      <tr
        className="hover:bg-gray-50 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <td className="px-3 py-2 font-medium">
          <div className="flex items-center gap-1">
            {expanded ? <ChevronUp className="w-3 h-3 text-gray-400" /> : <ChevronDown className="w-3 h-3 text-gray-400" />}
            {getSubjectName(g.mapel_id)}
          </div>
        </td>
        <td className="px-3 py-2 text-center text-xs text-gray-500">{g.semester}</td>
        <td className="px-3 py-2 text-center">{avgTugas}</td>
        <td className="px-3 py-2 text-center">{avgUH}</td>
        <td className="px-3 py-2 text-center">{avgPraktek}</td>
        <td className="px-3 py-2 text-center">{g.nilai_asts > 0 ? g.nilai_asts : '-'}</td>
        <td className="px-3 py-2 text-center">{g.nilai_asas > 0 ? g.nilai_asas : '-'}</td>
        <td className="px-3 py-2 text-center">{g.nilai_asat > 0 ? g.nilai_asat : '-'}</td>
        <td className="px-3 py-2 text-center">{g.nilai_asaj > 0 ? g.nilai_asaj : '-'}</td>
        <td className="px-3 py-2 text-center text-xs text-gray-400">{g.tahun_ajaran}</td>
      </tr>
      {expanded && (
        <tr className="bg-indigo-50/60">
          <td colSpan={10} className="px-4 py-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {/* Tugas */}
              <div>
                <p className="font-semibold text-gray-600 mb-1">Tugas</p>
                <div className="flex flex-wrap gap-1">
                  {tugasVals.length > 0 ? tugasVals.map((v, i) => (
                    <span key={i} className="bg-white border border-indigo-200 rounded px-2 py-0.5 text-indigo-700 font-medium">T{i+1}: {v}</span>
                  )) : <span className="text-gray-400">-</span>}
                </div>
              </div>
              {/* UH */}
              <div>
                <p className="font-semibold text-gray-600 mb-1">Ulangan Harian</p>
                <div className="flex flex-wrap gap-1">
                  {uhVals.length > 0 ? uhVals.map((v, i) => (
                    <span key={i} className="bg-white border border-blue-200 rounded px-2 py-0.5 text-blue-700 font-medium">UH{i+1}: {v}</span>
                  )) : <span className="text-gray-400">-</span>}
                </div>
              </div>
              {/* Praktek */}
              <div>
                <p className="font-semibold text-gray-600 mb-1">Praktek</p>
                <div className="flex flex-wrap gap-1">
                  {praktekVals.length > 0 ? praktekVals.map((v, i) => (
                    <span key={i} className="bg-white border border-green-200 rounded px-2 py-0.5 text-green-700 font-medium">P{i+1}: {v}</span>
                  )) : <span className="text-gray-400">-</span>}
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default function GradeTable({ grades, getSubjectName }) {
  if (grades.length === 0) {
    return <p className="text-gray-400 text-sm text-center py-4">Belum ada data nilai</p>;
  }

  return (
    <div className="overflow-x-auto">
      <p className="text-xs text-gray-400 mb-2">Klik baris untuk melihat detail nilai tugas, UH, dan praktek</p>
      <table className="w-full text-sm min-w-[640px]">
        <thead>
          <tr className="bg-gray-50 text-gray-600 text-xs">
            <th className="text-left px-3 py-2 rounded-l">Mata Pelajaran</th>
            <th className="text-center px-3 py-2">Smt</th>
            <th className="text-center px-3 py-2 bg-indigo-50">Tugas</th>
            <th className="text-center px-3 py-2 bg-blue-50">UH</th>
            <th className="text-center px-3 py-2 bg-green-50">Praktek</th>
            <th className="text-center px-3 py-2 bg-yellow-50">ASTS</th>
            <th className="text-center px-3 py-2 bg-orange-50">ASAS</th>
            <th className="text-center px-3 py-2 bg-red-50">ASAT</th>
            <th className="text-center px-3 py-2 bg-purple-50">ASAJ</th>
            <th className="text-center px-3 py-2 rounded-r text-gray-400">Tahun</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {grades.map(g => (
            <GradeRow key={g.id} g={g} getSubjectName={getSubjectName} />
          ))}
        </tbody>
      </table>
    </div>
  );
}