import React from 'react';
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CheckCircle2, XCircle, Info } from 'lucide-react';

export default function KatrolDialog({ open, onOpenChange, simulatedGrades, katrolMaxScore, setKatrolMaxScore, onRecalculate, onApply, onRevert, getStudentName }) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl">Simulasi Katrol Nilai</AlertDialogTitle>
          <AlertDialogDescription>
            Sistem katrol nilai otomatis:<br />
            • Nilai di bawah KKM → Menjadi nilai KKM<br />
            • Nilai tertinggi di atas KKM → Menjadi nilai maksimal yang ditentukan<br />
            • Nilai lainnya di atas KKM → Disesuaikan secara proporsional
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg">
            <Label className="font-medium">Nilai Maksimal Katrol:</Label>
            <Input
              type="number" min="0" max="100" step="1"
              value={katrolMaxScore}
              onChange={(e) => setKatrolMaxScore(e.target.value)}
              className="w-24"
            />
            <span className="text-sm text-gray-600">Nilai tertinggi akan menjadi {katrolMaxScore}</span>
            <Button size="sm" onClick={onRecalculate} variant="outline">Hitung Ulang</Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2">
                  <th className="text-left p-2">Nama</th>
                  <th className="text-center p-2">Nilai Asli</th>
                  <th className="text-center p-2">Nilai Katrol</th>
                  <th className="text-center p-2">Selisih</th>
                  <th className="text-center p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {simulatedGrades.map((grade) => (
                  <tr key={grade.id} className="border-b">
                    <td className="p-2">{getStudentName(grade.siswa_id)}</td>
                    <td className="text-center p-2">
                      <Badge variant={grade.adjusted ? 'destructive' : 'outline'}>{grade.originalGrade}</Badge>
                    </td>
                    <td className="text-center p-2">
                      <Badge className={grade.adjusted ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>{grade.katrolGrade}</Badge>
                    </td>
                    <td className="text-center p-2">
                      {grade.adjusted ? (
                        <span className="text-green-600 font-semibold">+{(parseFloat(grade.katrolGrade) - parseFloat(grade.originalGrade)).toFixed(1)}</span>
                      ) : (
                        <span className="text-gray-500">-</span>
                      )}
                    </td>
                    <td className="text-center p-2">
                      {grade.adjusted ? (
                        <Badge className="bg-blue-100 text-blue-700">Disesuaikan</Badge>
                      ) : (
                        <Badge variant="outline">Tidak Berubah</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <h4 className="font-semibold mb-2 flex items-center gap-2"><Info className="w-4 h-4" />Aturan Katrol Nilai</h4>
            <ul className="text-sm space-y-1 text-gray-700">
              <li>✓ Nilai di bawah KKM otomatis menjadi nilai KKM</li>
              <li>✓ Nilai tertinggi di atas KKM akan menjadi nilai maksimal yang ditentukan guru</li>
              <li>✓ Nilai lainnya di atas KKM disesuaikan secara proporsional dari tertinggi ke terendah</li>
              <li>✓ Peringkat relatif siswa tetap dipertahankan (yang lebih tinggi tetap lebih tinggi)</li>
              <li>✓ Nilai asli tetap tersimpan dan dapat dilihat</li>
            </ul>
          </div>
        </div>

        <AlertDialogFooter className="flex-wrap gap-2">
          <AlertDialogCancel onClick={() => onOpenChange(false)}>Tutup</AlertDialogCancel>
          <Button onClick={onRevert} variant="outline" className="border-red-400 text-red-600 hover:bg-red-50">
            <XCircle className="w-4 h-4 mr-2" />
            Batalkan Katrol
          </Button>
          <Button onClick={onApply} className="bg-gradient-to-r from-green-600 to-emerald-600">
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Sahkan &amp; Kunci Katrol
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}