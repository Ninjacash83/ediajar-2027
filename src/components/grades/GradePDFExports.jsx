import { toast } from 'sonner';
import { exportTableToPDF } from '@/components/utils/pdfExport';

export const usePDFExports = (
  filterSubject,
  filterClass,
  filterSemester,
  filteredGrades,
  getStudentName,
  getClassName,
  getSubjectName,
  schoolProfile,
  calculateAverage
) => {
  const printTugasToPDF = () => {
    if (!filterSubject || !filterClass || !filterSemester) {
      toast.error('Pilih kelas, mapel, dan semester terlebih dahulu');
      return;
    }

    const relevantGrades = filteredGrades.filter(g => 
      g.mapel_id === filterSubject && 
      g.kelas_id === filterClass && 
      g.semester === filterSemester
    );

    if (relevantGrades.length === 0) {
      toast.error('Tidak ada data nilai untuk dicetak');
      return;
    }

    const headers = ['No', 'Nama Siswa', ...Array.from({ length: 6 }).map((_, i) => `T${i + 1}`), 'Rata-rata'];
    const rows = relevantGrades.map((grade, idx) => {
      const avg = calculateAverage([grade.tugas1, grade.tugas2, grade.tugas3, grade.tugas4, grade.tugas5, grade.tugas6]);
      return [
        idx + 1,
        getStudentName(grade.siswa_id),
        grade.tugas1 || '-',
        grade.tugas2 || '-',
        grade.tugas3 || '-',
        grade.tugas4 || '-',
        grade.tugas5 || '-',
        grade.tugas6 || '-',
        avg
      ];
    });

    const title = `Nilai Tugas - ${getSubjectName(filterSubject)} - ${getClassName(filterClass)} - ${filterSemester}`;
    exportTableToPDF(title, headers, rows, '', '', schoolProfile);
  };

  const printUHToPDF = () => {
    if (!filterSubject || !filterClass || !filterSemester) {
      toast.error('Pilih kelas, mapel, dan semester terlebih dahulu');
      return;
    }

    const relevantGrades = filteredGrades.filter(g => 
      g.mapel_id === filterSubject && 
      g.kelas_id === filterClass && 
      g.semester === filterSemester
    );

    if (relevantGrades.length === 0) {
      toast.error('Tidak ada data nilai untuk dicetak');
      return;
    }

    const headers = ['No', 'Nama Siswa', ...Array.from({ length: 6 }).map((_, i) => `UH${i + 1}`), 'Rata-rata'];
    const rows = relevantGrades.map((grade, idx) => {
      const avg = calculateAverage([grade.uh1, grade.uh2, grade.uh3, grade.uh4, grade.uh5, grade.uh6]);
      return [
        idx + 1,
        getStudentName(grade.siswa_id),
        grade.uh1 || '-',
        grade.uh2 || '-',
        grade.uh3 || '-',
        grade.uh4 || '-',
        grade.uh5 || '-',
        grade.uh6 || '-',
        avg
      ];
    });

    const title = `Nilai Ulangan Harian - ${getSubjectName(filterSubject)} - ${getClassName(filterClass)} - ${filterSemester}`;
    exportTableToPDF(title, headers, rows, '', '', schoolProfile);
  };

  const printPraktekToPDF = () => {
    if (!filterSubject || !filterClass || !filterSemester) {
      toast.error('Pilih kelas, mapel, dan semester terlebih dahulu');
      return;
    }

    const relevantGrades = filteredGrades.filter(g => 
      g.mapel_id === filterSubject && 
      g.kelas_id === filterClass && 
      g.semester === filterSemester
    );

    if (relevantGrades.length === 0) {
      toast.error('Tidak ada data nilai untuk dicetak');
      return;
    }

    const headers = ['No', 'Nama Siswa', ...Array.from({ length: 6 }).map((_, i) => `P${i + 1}`), 'Rata-rata'];
    const rows = relevantGrades.map((grade, idx) => {
      const avg = calculateAverage([grade.praktek1, grade.praktek2, grade.praktek3, grade.praktek4, grade.praktek5, grade.praktek6]);
      return [
        idx + 1,
        getStudentName(grade.siswa_id),
        grade.praktek1 || '-',
        grade.praktek2 || '-',
        grade.praktek3 || '-',
        grade.praktek4 || '-',
        grade.praktek5 || '-',
        grade.praktek6 || '-',
        avg
      ];
    });

    const title = `Nilai Praktek - ${getSubjectName(filterSubject)} - ${getClassName(filterClass)} - ${filterSemester}`;
    exportTableToPDF(title, headers, rows, '', '', schoolProfile);
  };

  const printUjianToPDF = () => {
    if (!filterSubject || !filterClass || !filterSemester) {
      toast.error('Pilih kelas, mapel, dan semester terlebih dahulu');
      return;
    }

    const relevantGrades = filteredGrades.filter(g => 
      g.mapel_id === filterSubject && 
      g.kelas_id === filterClass && 
      g.semester === filterSemester
    );

    if (relevantGrades.length === 0) {
      toast.error('Tidak ada data nilai untuk dicetak');
      return;
    }

    const headers = ['No', 'Nama Siswa', 'ASTS', 'ASAS', 'ASAT', 'ASAJ'];
    const rows = relevantGrades.map((grade, idx) => [
      idx + 1,
      getStudentName(grade.siswa_id),
      grade.nilai_asts || '-',
      grade.nilai_asas || '-',
      grade.nilai_asat || '-',
      grade.nilai_asaj || '-'
    ]);

    const title = `Nilai Ujian - ${getSubjectName(filterSubject)} - ${getClassName(filterClass)} - ${filterSemester}`;
    exportTableToPDF(title, headers, rows, '', '', schoolProfile);
  };

  return { printTugasToPDF, printUHToPDF, printPraktekToPDF, printUjianToPDF };
};