import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trophy, Award, Medal, AlertCircle } from 'lucide-react';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

export default function TopStudents({ classes, topStudents, topAbsentStudents, selectedSemester, setSelectedSemester }) {
  const { studentWord, classWord } = useSchoolTerminology();
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between mb-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Trophy className="w-5 h-5 text-yellow-600" />
              {`Peringkat ${studentWord} per ${classWord}`}
            </CardTitle>
            <Select value={selectedSemester} onValueChange={setSelectedSemester}>
              <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Ganjil">Sem. Ganjil</SelectItem>
                <SelectItem value="Genap">Sem. Genap</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {classes.map(cls => {
              const top3 = topStudents[cls.id] || [];
              if (top3.length === 0) return null;
              return (
                <div key={cls.id} className="border-b pb-3 last:border-b-0">
                  <h4 className="font-semibold text-sm text-gray-700 mb-2">{classWord} {cls.nama_kelas}</h4>
                  <div className="space-y-2">
                    {top3.map((item, idx) => (
                      <div key={item.student.id} className="flex items-center gap-3 bg-gray-50 rounded-lg p-2">
                        {idx === 0 && <Trophy className="w-5 h-5 text-yellow-500" />}
                        {idx === 1 && <Award className="w-5 h-5 text-gray-400" />}
                        {idx === 2 && <Medal className="w-5 h-5 text-orange-600" />}
                        <span className="text-sm flex-1">{item.student.nama}</span>
                        <span className="text-sm font-bold text-blue-600">{item.average.toFixed(1)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            {Object.values(topStudents).every(arr => arr.length === 0) && (
              <p className="text-center text-gray-500 py-4">Belum ada data nilai</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <AlertCircle className="w-5 h-5 text-red-600" />
            {`${studentWord} dengan Alpa Terbanyak`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {classes.map(cls => {
              const top3 = topAbsentStudents[cls.id] || [];
              if (top3.length === 0) return null;
              return (
                <div key={cls.id} className="border-b pb-3 last:border-b-0">
                  <h4 className="font-semibold text-sm text-gray-700 mb-2">{classWord} {cls.nama_kelas}</h4>
                  <div className="space-y-2">
                    {top3.map((item, idx) => (
                      <div key={item.student.id} className="flex items-center gap-3 bg-red-50 rounded-lg p-2">
                        <span className="text-sm font-bold text-red-600 w-6">{idx + 1}.</span>
                        <span className="text-sm flex-1">{item.student.nama}</span>
                        <span className="text-sm font-bold text-red-600">{item.alpaCount}x</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            {Object.values(topAbsentStudents).every(arr => arr.length === 0) && (
              <p className="text-center text-gray-500 py-4">{`Tidak ada ${studentWord.toLowerCase()} bolos`}</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}