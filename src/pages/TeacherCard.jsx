import React, { useState, useRef, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PageHeader from '@/components/ui/PageHeader';
import { CreditCard, Download, Image as ImageIcon, Loader2, FileArchive } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import moment from 'moment';
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react';
import UploadSizeHint from '@/components/ui/UploadSizeHint';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import JSZip from 'jszip';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { getCorsProxyUrl } from '@/lib/imageToBase64';

export default function TeacherCard() {
  const { canCreate } = usePageLock('teacher_card');
  const { teacherWord } = useSchoolTerminology();
  const [selectedTeachers, setSelectedTeachers] = useState([]);
  const [activeTab, setActiveTab] = useState('single');
  const [template, setTemplate] = useState('modern');
  const [orientation, setOrientation] = useState('horizontal');
  const [colorScheme, setColorScheme] = useState('blue');
  const [generating, setGenerating] = useState(false);
  const [bulkProgress, setBulkProgress] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [customLogoUrl, setCustomLogoUrl] = useState('');
  const [teacherPhotos, setTeacherPhotos] = useState({});
  const [zipBlobUrl, setZipBlobUrl] = useState(null);
  const cardRef = useRef(null);

  const { data: teachers = [] } = useQuery({
    queryKey: ['teachers'],
    queryFn: async () => {
      const data = await base44.entities.Teacher.list();
      return data.filter(t => t.status_aktif !== false).sort((a, b) => a.nama.localeCompare(b.nama));
    }
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    }
  });

  const primaryLogoUrl = schoolProfile?.logo_utama === 'kanan' ? schoolProfile?.logo_kanan_url : schoolProfile?.logo_url;
  const logoUrl = customLogoUrl || primaryLogoUrl || '';

  const colorSchemes = {
    blue: { primary: 'from-blue-600 to-blue-800', accent: 'bg-blue-100', text: 'text-blue-800' },
    green: { primary: 'from-green-600 to-green-800', accent: 'bg-green-100', text: 'text-green-800' },
    purple: { primary: 'from-purple-600 to-purple-800', accent: 'bg-purple-100', text: 'text-purple-800' },
    red: { primary: 'from-red-600 to-red-800', accent: 'bg-red-100', text: 'text-red-800' },
    gray: { primary: 'from-gray-700 to-gray-900', accent: 'bg-gray-100', text: 'text-gray-800' }
  };

  const colors = colorSchemes[colorScheme];

  const handleDownloadPNG = async (teacher, isFront = true) => {
    const targetRef = isFront ? cardRef.current : document.getElementById(`card-back-${teacher.id}`);
    if (!targetRef) return;

    setGenerating(true);
    try {
      const canvas = await html2canvas(targetRef, {
        scale: 3,
        backgroundColor: null,
        logging: false,
        useCORS: true,
        allowTaint: false
      });

      const link = document.createElement('a');
      link.download = `kartu_guru_${isFront ? 'depan' : 'belakang'}_${teacher.nip || teacher.nik}_${teacher.nama}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      toast.success(`Kartu ${isFront ? 'depan' : 'belakang'} berhasil diunduh sebagai PNG`);
    } catch (error) {
      toast.error('Gagal mengunduh kartu');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadPDF = async (teacher) => {
    const frontRef = cardRef.current;
    const backRef = document.getElementById(`card-back-${teacher.id}`);
    if (!frontRef || !backRef) return;

    setGenerating(true);
    try {
      const frontCanvas = await html2canvas(frontRef, {
        scale: 3,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true,
        allowTaint: false
      });

      const backCanvas = await html2canvas(backRef, {
        scale: 3,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true,
        allowTaint: false
      });

      const pdf = new jsPDF({
        orientation: orientation === 'horizontal' ? 'landscape' : 'portrait',
        unit: 'mm',
        format: orientation === 'horizontal' ? [85.6, 53.98] : [53.98, 85.6]
      });

      const width = orientation === 'horizontal' ? 85.6 : 53.98;
      const height = orientation === 'horizontal' ? 53.98 : 85.6;

      const frontImgData = frontCanvas.toDataURL('image/png');
      pdf.addImage(frontImgData, 'PNG', 0, 0, width, height);

      pdf.addPage();
      const backImgData = backCanvas.toDataURL('image/png');
      pdf.addImage(backImgData, 'PNG', 0, 0, width, height);

      pdf.save(`kartu_guru_${teacher.nip || teacher.nik}_${teacher.nama}.pdf`);

      toast.success('Kartu berhasil diunduh sebagai PDF');
    } catch (error) {
      console.error(error);
      toast.error('Gagal mengunduh kartu');
    } finally {
      setGenerating(false);
    }
  };

  const generateBulkPNG = async (side = 'both') => {
    if (selectedTeachers.length === 0) {
      toast.error(`Pilih minimal satu ${teacherWord.toLowerCase()}`);
      return;
    }

    setGenerating(true);
    setBulkProgress({ current: 0, total: selectedTeachers.length, phase: 'render', percent: 0 });
    const zip = new JSZip();
    let added = 0;
    const wantFront = side === 'both' || side === 'front';
    const wantBack = side === 'both' || side === 'back';
    const zipName = side === 'back' ? `kartu_${teacherWord.toLowerCase()}_belakang_massal.zip`
      : side === 'front' ? `kartu_${teacherWord.toLowerCase()}_depan_massal.zip`
      : `kartu_${teacherWord.toLowerCase()}_massal.zip`;
    try {
      const failReasons = [];
      for (let i = 0; i < selectedTeachers.length; i++) {
        const teacher = selectedTeachers[i];
        setBulkProgress({ current: i, total: selectedTeachers.length, phase: 'render', percent: Math.round((i / selectedTeachers.length) * 90) });

        const frontRef = document.getElementById(`pdf-bulk-card-front-${teacher.id}`);
        const backRef = document.getElementById(`pdf-bulk-card-back-${teacher.id}`);
        if ((wantFront && !frontRef) || (wantBack && !backRef)) {
          failReasons.push(`${teacher.nama || 'guru'}: elemen tidak ditemukan`);
          continue;
        }

        const safeName = (teacher.nama || `guru${i + 1}`).replace(/[^\w\-]+/g, '_');
        const tag = teacher.nip || teacher.nik || teacher.id || i + 1;

        if (wantFront) {
          try {
            const frontCanvas = await html2canvas(frontRef, {
              scale: 3,
              backgroundColor: '#ffffff',
              logging: false,
              useCORS: true,
              allowTaint: false
            });
            zip.file(`${tag}_${safeName}_depan.png`, frontCanvas.toDataURL('image/png').split(',')[1], { base64: true });
            added++;
          } catch (e) {
            failReasons.push(`${teacher.nama || 'guru'} depan: ${e?.message || e}`);
          }
        }

        if (wantBack) {
          try {
            const backCanvas = await html2canvas(backRef, {
              scale: 3,
              backgroundColor: '#ffffff',
              logging: false,
              useCORS: true,
              allowTaint: false
            });
            zip.file(`${tag}_${safeName}_belakang.png`, backCanvas.toDataURL('image/png').split(',')[1], { base64: true });
            added++;
          } catch (e) {
            failReasons.push(`${teacher.nama || 'guru'} belakang: ${e?.message || e}`);
          }
        }
      }

      if (added === 0) {
        const msg = failReasons[0] || 'Tidak ada kartu yang dapat diproses';
        setBulkProgress({ current: 0, total: selectedTeachers.length, phase: 'error', percent: 0, message: msg });
        return;
      }

      const blob = await zip.generateAsync(
        { type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } },
        (metadata) => {
          setBulkProgress({ current: selectedTeachers.length, total: selectedTeachers.length, phase: 'zip', percent: 90 + Math.round((metadata.percent / 100) * 10) });
        }
      );
      const url = URL.createObjectURL(blob);
      if (zipBlobUrl) URL.revokeObjectURL(zipBlobUrl);
      setZipBlobUrl(url);

      setBulkProgress({ current: selectedTeachers.length, total: selectedTeachers.length, phase: 'done', percent: 100 });

      try {
        const link = document.createElement('a');
        link.download = zipName;
        link.href = url;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (e) {
        console.error('Auto download failed:', e);
      }

      if (failReasons.length > 0 && added > 0) {
        toast.warning(`${added} sisi kartu berhasil, ${failReasons.length} gagal`);
      } else {
        toast.success(`${added} sisi kartu siap diunduh (ZIP)`);
      }
    } catch (error) {
      console.error('Bulk PNG error:', error);
      const msg = (error && (error.message || error.toString())) || 'error tidak diketahui';
      setBulkProgress({ current: 0, total: selectedTeachers.length, phase: 'error', percent: 0, message: msg });
      toast.error('Gagal memproses kartu massal');
    }
  };

  const closeBulkProgress = () => {
    if (zipBlobUrl) URL.revokeObjectURL(zipBlobUrl);
    setZipBlobUrl(null);
    setGenerating(false);
    setBulkProgress(null);
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar');
      return;
    }

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setCustomLogoUrl(file_url);
      toast.success('Logo berhasil diupload');
    } catch (error) {
      toast.error('Gagal upload logo');
    } finally {
      setUploading(false);
    }
  };

  const handleTeacherPhotoUpload = async (e, teacherId) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar');
      return;
    }

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setTeacherPhotos(prev => ({ ...prev, [teacherId]: file_url }));
      toast.success('Foto berhasil diupload');
    } catch (error) {
      toast.error('Gagal upload foto');
    } finally {
      setUploading(false);
    }
  };

  // Render QR sebagai <img> (data URL same-origin) agar html2canvas dapat menangkapnya
  // dengan andal — bitmap <canvas> tidak ikut ter-clone oleh html2canvas.
  const QRImage = ({ value, size = 120, level = 'H' }) => {
    const [src, setSrc] = useState(null);
    const wrapRef = useRef(null);
    const renderScale = 3;
    useEffect(() => {
      const canvas = wrapRef.current?.querySelector('canvas');
      if (canvas) {
        try { setSrc(canvas.toDataURL('image/png')); } catch (e) { /* abaikan */ }
      }
    }, [value, size, level]);
    return (
      <>
        <div ref={wrapRef} style={{ position: 'absolute', left: '-9999px', top: 0 }} aria-hidden="true">
          <QRCodeCanvas value={value} size={size * renderScale} level={level} />
        </div>
        {src && <img src={src} width={size} height={size} alt="QR" style={{ display: 'block', imageRendering: 'crisp-edges' }} />}
      </>
    );
  };

  const CardBack = ({ teacher, idPrefix = 'card-back' }) => {
    const isHorizontal = orientation === 'horizontal';

    if (!isHorizontal) {
      return (
        <div
          id={`${idPrefix}-${teacher.id}`}
          className={`bg-gradient-to-br ${colors.primary} rounded-lg overflow-hidden shadow-xl relative w-[53.98mm] h-[85.6mm]`}
        >
          <div className="relative h-full flex flex-col items-center justify-between text-white" style={{ padding: '5mm' }}>
            <div className="flex flex-col items-center gap-1 w-full">
              <h3 className="font-bold text-sm tracking-widest">KARTU {teacherWord.toUpperCase()}</h3>
              <p className="font-semibold text-[9px] text-center leading-tight opacity-90">{schoolProfile?.nama_sekolah || 'NAMA SEKOLAH'}</p>
              {logoUrl && (
                <img
                  src={getCorsProxyUrl(logoUrl)}
                  alt="Logo"
                  className="w-12 h-12 object-contain mt-1"
                  crossOrigin="anonymous"
                />
              )}
            </div>
            <div className="bg-white rounded-lg" style={{ padding: '4px' }}>
              <QRImage
                value={`GURU-${teacher.id}`}
                size={130}
                level="H"
              />
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <p className="font-semibold text-[10px] text-center leading-tight">{teacher.nama}</p>
              <p className="text-[8px] opacity-70 text-center">Scan untuk verifikasi</p>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        id={`${idPrefix}-${teacher.id}`}
        className={`bg-gradient-to-br ${colors.primary} rounded-lg overflow-hidden shadow-xl relative w-[85.6mm] h-[53.98mm]`}
      >
        <div className="relative h-full p-4 text-white flex items-center">
          <div className="flex-1 flex flex-col justify-center items-start">
            <h3 className="font-bold text-base mb-0.5">KARTU {teacherWord.toUpperCase()}</h3>
            <p className="font-bold text-sm mb-2">{schoolProfile?.nama_sekolah || 'NAMA SEKOLAH'}</p>
            {logoUrl && (
              <img
                src={getCorsProxyUrl(logoUrl)}
                alt="Logo"
                className="w-16 h-16 mb-1 object-contain"
                crossOrigin="anonymous"
              />
            )}
            <p className="font-semibold text-[11px]">{teacher.nama}</p>
          </div>
          <div className="flex items-center justify-center">
            <div className="bg-white p-2 rounded-lg">
              <QRImage
                value={`GURU-${teacher.id}`}
                size={120}
                level="H"
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  const TeacherCardFront = ({ teacher, id }) => {
    const isHorizontal = orientation === 'horizontal';

    return (
      <div
        id={id}
        ref={id ? undefined : cardRef}
        className={`bg-gradient-to-br ${colors.primary} rounded-lg overflow-hidden shadow-xl relative ${
          isHorizontal ? 'w-[85.6mm] h-[53.98mm]' : 'w-[53.98mm] h-[85.6mm]'
        }`}
      >
        {template === 'modern' && (
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full -mr-16 -mt-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full -ml-12 -mb-12"></div>
          </div>
        )}

        <div className={`relative h-full p-3 text-white ${isHorizontal ? '' : 'flex flex-col'}`}>
          <div className={`flex items-start gap-2 ${isHorizontal ? 'mb-2' : 'mb-3'}`}>
            {logoUrl ? (
              <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
                <img
                  src={getCorsProxyUrl(logoUrl)}
                  alt="Logo"
                  className="w-10 h-10 object-contain"
                  crossOrigin="anonymous"
                />
              </div>
            ) : (
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
            )}
            <div className="flex-1">
              <div className="text-white text-xs font-bold tracking-wider opacity-90">
                KARTU {teacherWord.toUpperCase()}
              </div>
              <div className="text-white text-xs font-bold tracking-wider">
                {schoolProfile?.nama_sekolah || 'NAMA SEKOLAH'}
              </div>
            </div>
          </div>

          <div className="flex-1 bg-gray-100/95 backdrop-blur-sm rounded-lg p-2.5 shadow-lg">
            <div className={`flex gap-2.5 h-full items-center ${isHorizontal ? '' : 'flex-col'}`}>
              <div className={`bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden shadow-md ${
                isHorizontal ? 'w-16 h-20' : 'w-20 h-24'
              }`}>
                <img
                  src={getCorsProxyUrl(teacherPhotos[teacher.id] || teacher.foto_url)}
                  alt={teacher.nama}
                  crossOrigin="anonymous"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextElementSibling.style.display = 'flex';
                  }}
                  style={{ display: (teacherPhotos[teacher.id] || teacher.foto_url) ? 'block' : 'none' }}
                />
                <div className="text-center text-gray-400 text-xs flex-col items-center justify-center w-full h-full" style={{ display: (teacherPhotos[teacher.id] || teacher.foto_url) ? 'none' : 'flex' }}>
                  <ImageIcon className="w-8 h-8 mx-auto mb-1" />
                  <span className="text-[7px]">FOTO</span>
                </div>
              </div>

              <div className={`flex-1 space-y-0.5 text-[9px] flex flex-col justify-center ${isHorizontal ? '' : 'text-center w-full'}`}>
                {template === 'minimalis' ? (
                  <>
                    <div className="font-bold text-[11px] text-gray-900">{teacher.nama}</div>
                    <div className="text-gray-700">{teacher.nip || teacher.nik}</div>
                    <div className="text-gray-700">{teacher.jabatan}</div>
                  </>
                ) : (
                  <>
                    <div>
                      <div className="text-gray-500 text-[7px] font-semibold uppercase">NAMA</div>
                      <div className="font-bold text-gray-900">{teacher.nama}</div>
                    </div>
                    <div className={isHorizontal ? 'grid grid-cols-2 gap-2' : ''}>
                      <div>
                        <div className="text-gray-500 text-[7px] font-semibold uppercase">NIP</div>
                        <div className="font-bold text-gray-900">{teacher.nip || '-'}</div>
                      </div>
                      <div>
                        <div className="text-gray-500 text-[7px] font-semibold uppercase">NUPTK</div>
                        <div className="font-bold text-gray-900">{teacher.nuptk || '-'}</div>
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-[7px] font-semibold uppercase">JABATAN</div>
                      <div className="font-bold text-gray-900">{teacher.jabatan || '-'}</div>
                    </div>
                    <div>
                      <div className="text-gray-500 text-[7px] font-semibold uppercase">TTL</div>
                      <div className="font-semibold text-[8px] text-gray-700">
                        {teacher.tempat_lahir ? `${teacher.tempat_lahir}, ${teacher.tanggal_lahir ? moment(teacher.tanggal_lahir).format('DD/MM/YYYY') : '-'}` : '-'}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className={`absolute ${isHorizontal ? 'bottom-2 left-3 right-3' : 'bottom-2 left-2 right-2'} flex justify-between items-center text-[7px]`}>
            <div className="text-white/80">
              Berlaku selama menjadi {teacherWord.toLowerCase()}
            </div>
            {template !== 'minimalis' && (
              <div className="text-white/60">
                {schoolProfile?.kabupaten || ''}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const TeacherCardPreview = ({ teacher, showActions = true }) => {
    return (
      <div className="relative space-y-4">
        <div>
          <p className="text-xs font-semibold text-gray-600 mb-2">Sisi Depan</p>
          <TeacherCardFront teacher={teacher} id={null} />
        </div>

        <div>
          <p className="text-xs font-semibold text-gray-600 mb-2">Sisi Belakang</p>
          <CardBack teacher={teacher} idPrefix="card-back" />
        </div>

        {showActions && (
          <div className="flex gap-2 justify-center flex-wrap">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleDownloadPNG(teacher, true)}
              disabled={generating}
            >
              {generating ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Download className="w-4 h-4 mr-1" />}
              PNG Depan
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleDownloadPNG(teacher, false)}
              disabled={generating}
            >
              {generating ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Download className="w-4 h-4 mr-1" />}
              PNG Belakang
            </Button>
            <Button
              size="sm"
              onClick={() => handleDownloadPDF(teacher)}
              disabled={generating}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {generating ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Download className="w-4 h-4 mr-1" />}
              PDF Lengkap
            </Button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Generator Kartu ${teacherWord}`}
        description={`Buat kartu ${teacherWord.toLowerCase()} digital dengan QR code dan template profesional`}
        actions={
          canCreate && activeTab === 'bulk' && selectedTeachers.length > 0 && (
            <div className="flex gap-2">
              <Button onClick={() => generateBulkPNG()} disabled={generating} className="bg-blue-600 hover:bg-blue-700">
                {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                {generating && bulkProgress ? `(${bulkProgress.current}/${bulkProgress.total}) ` : ''}Unduh ZIP Depan
              </Button>
              <Button onClick={() => generateBulkPNG('back')} disabled={generating} variant="outline" className="border-blue-600 text-blue-700 hover:bg-blue-50">
                {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                Unduh ZIP Belakang
              </Button>
            </div>
          )
        }
      />

      {bulkProgress && (
        <div className="bg-white border border-blue-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-800">
              {bulkProgress.phase === 'render' && <Loader2 className="w-4 h-4 animate-spin" />}
              {bulkProgress.phase === 'zip' && <FileArchive className="w-4 h-4 animate-pulse" />}
              {bulkProgress.phase === 'done' && <FileArchive className="w-4 h-4 text-green-600" />}
              {bulkProgress.phase === 'error' && <span className="text-red-600">⚠</span>}
              {bulkProgress.phase === 'render' && `Memproses kartu ${bulkProgress.current}/${bulkProgress.total}`}
              {bulkProgress.phase === 'zip' && 'Mengompres ke ZIP...'}
              {bulkProgress.phase === 'done' && `Selesai — ${Math.floor((bulkProgress.current || 0))} kartu siap`}
              {bulkProgress.phase === 'error' && <span className="break-words">{bulkProgress.message || 'Terjadi kesalahan'}</span>}
            </div>
            {bulkProgress.phase !== 'error' && (
              <span className="text-sm font-bold text-blue-700">{bulkProgress.percent}%</span>
            )}
          </div>
          {bulkProgress.phase !== 'error' && bulkProgress.phase !== 'done' && (
            <Progress value={bulkProgress.percent} className="h-2.5" />
          )}
          {bulkProgress.phase === 'done' && (
            <div className="flex flex-wrap items-center gap-2 mt-1">
              {zipBlobUrl ? (
                <a
                  href={zipBlobUrl}
                  download={`kartu_${teacherWord.toLowerCase()}_massal.zip`}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg"
                >
                  <Download className="w-4 h-4" /> Unduh ZIP
                </a>
              ) : null}
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); generateBulkPNG('back'); }}
                className="inline-flex items-center gap-2 bg-white border border-blue-600 text-blue-700 hover:bg-blue-50 text-sm font-semibold px-4 py-2 rounded-lg"
              >
                <Download className="w-4 h-4" /> Unduh ZIP Belakang
              </a>
              <span className="text-xs text-gray-500">
                Jika unduh otomatis terblokir, klik tombol di atas.
              </span>
              <button
                onClick={closeBulkProgress}
                className="ml-auto text-sm text-gray-500 hover:text-gray-700"
              >
                Tutup
              </button>
            </div>
          )}
          {bulkProgress.phase === 'error' && (
            <div className="flex justify-end mt-1">
              <button onClick={closeBulkProgress} className="text-sm text-gray-500 hover:text-gray-700">Tutup</button>
            </div>
          )}
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="print:hidden">
          <TabsTrigger value="single">Kartu Tunggal</TabsTrigger>
          <TabsTrigger value="bulk">Cetak Massal</TabsTrigger>
        </TabsList>

        <TabsContent value="single" className="space-y-6">
          <Card className="print:hidden">
            <CardHeader>
              <CardTitle>Pengaturan Desain</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Logo Sekolah</Label>
                    <div className="flex gap-2">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        disabled={uploading}
                        className="flex-1"
                      />
                      {logoUrl && (
                        <img src={logoUrl} alt="Logo" className="w-10 h-10 object-contain border rounded" />
                      )}
                    </div>
                  </div>
                  <div>
                    <Label>Foto {teacherWord}</Label>
                    <div className="flex gap-2">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={(e) => selectedTeachers[0] && handleTeacherPhotoUpload(e, selectedTeachers[0].id)}
                        disabled={uploading || !selectedTeachers[0]}
                        className="flex-1"
                      />
                      {selectedTeachers[0] && teacherPhotos[selectedTeachers[0].id] && (
                        <img src={teacherPhotos[selectedTeachers[0].id]} alt="Foto" className="w-10 h-10 object-cover border rounded" />
                      )}
                    </div>
                  </div>
                </div>

                <UploadSizeHint text="Logo: PNG 512×512 px, maks 500 KB · Foto: JPG/PNG 480×640 px (3:4), maks 1 MB" />

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <Label>Pilih {teacherWord}</Label>
                    <Select
                      value={selectedTeachers[0]?.id || ''}
                      onValueChange={(value) => {
                        const teacher = teachers.find(t => t.id === value);
                        setSelectedTeachers(teacher ? [teacher] : []);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={`Pilih ${teacherWord.toLowerCase()}...`} />
                      </SelectTrigger>
                      <SelectContent>
                        {teachers.map(teacher => (
                          <SelectItem key={teacher.id} value={teacher.id}>
                            {teacher.nama} - {teacher.nip || teacher.nik}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Template</Label>
                    <Select value={template} onValueChange={setTemplate}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="minimalis">Minimalis</SelectItem>
                        <SelectItem value="modern">Modern</SelectItem>
                        <SelectItem value="formal">Formal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Orientasi</Label>
                    <Select value={orientation} onValueChange={setOrientation}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="horizontal">Horizontal</SelectItem>
                        <SelectItem value="vertical">Vertikal</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Warna</Label>
                    <Select value={colorScheme} onValueChange={setColorScheme}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="blue">Biru</SelectItem>
                        <SelectItem value="green">Hijau</SelectItem>
                        <SelectItem value="purple">Ungu</SelectItem>
                        <SelectItem value="red">Merah</SelectItem>
                        <SelectItem value="gray">Abu-abu</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {selectedTeachers[0] && (
            <div className="flex justify-center">
              <div className="space-y-4">
                <div className="bg-white p-6 rounded-lg shadow-lg">
                  <h3 className="text-sm font-semibold text-gray-700 mb-4 print:hidden">Preview Kartu Digital</h3>
                  <TeacherCardPreview teacher={selectedTeachers[0]} />
                </div>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="bulk" className="space-y-6">
          <Card className="print:hidden">
            <CardHeader>
              <CardTitle>Cetak Massal Kartu {teacherWord}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="mb-4">
                <Label>Logo Sekolah</Label>
                <div className="flex gap-2">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    disabled={uploading}
                    className="flex-1"
                  />
                  {logoUrl && (
                    <img src={logoUrl} alt="Logo" className="w-10 h-10 object-contain border rounded" />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Template</Label>
                  <Select value={template} onValueChange={setTemplate}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="minimalis">Minimalis</SelectItem>
                      <SelectItem value="modern">Modern</SelectItem>
                      <SelectItem value="formal">Formal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Orientasi</Label>
                  <Select value={orientation} onValueChange={setOrientation}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="horizontal">Horizontal</SelectItem>
                      <SelectItem value="vertical">Vertikal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Warna</Label>
                  <Select value={colorScheme} onValueChange={setColorScheme}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="blue">Biru</SelectItem>
                      <SelectItem value="green">Hijau</SelectItem>
                      <SelectItem value="purple">Ungu</SelectItem>
                      <SelectItem value="red">Merah</SelectItem>
                      <SelectItem value="gray">Abu-abu</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Pilih Jabatan</Label>
                <Select
                  onValueChange={(jabatan) => {
                    const teachersInRole = teachers.filter(t => t.jabatan === jabatan);
                    setSelectedTeachers(teachersInRole);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jabatan untuk cetak massal..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Kepala Sekolah">Kepala Sekolah</SelectItem>
                    <SelectItem value="Guru">{teacherWord}</SelectItem>
                    <SelectItem value="Tenaga Kependidikan">Tenaga Kependidikan</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Button
                  onClick={() => setSelectedTeachers(teachers)}
                  variant="outline"
                  className="w-full"
                >
                  Pilih Semua {teacherWord}
                </Button>
              </div>

              {selectedTeachers.length > 0 && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm font-medium text-blue-800">
                    {selectedTeachers.length} kartu siap dicetak
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {selectedTeachers.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {selectedTeachers.map((teacher) => (
                <div key={teacher.id} className="space-y-4">
                  <TeacherCardFront teacher={teacher} id={`bulk-card-front-${teacher.id}`} />
                  <div className="mx-auto w-fit">
                    <CardBack teacher={teacher} idPrefix="bulk-card-back" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Hidden render area - always mounted for ZIP generation */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0, pointerEvents: 'none' }} aria-hidden="true">
        {selectedTeachers.map((teacher) => (
          <div key={teacher.id} className="space-y-4">
            <TeacherCardFront teacher={teacher} id={`pdf-bulk-card-front-${teacher.id}`} />
            <CardBack teacher={teacher} idPrefix="pdf-bulk-card-back" />
          </div>
        ))}
      </div>
    </div>
  );
}