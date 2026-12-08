import React from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, Printer, X } from 'lucide-react';
import { format } from 'date-fns';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { toast } from 'sonner';

export default function MemberCardPrint({ member, memberName, schoolName, isOpen, onClose }) {
  const cardRef = React.useRef(null);
  const cardBackRef = React.useRef(null);

  const handleDownloadPNG = async () => {
    try {
      // Capture front
      const frontCanvas = await html2canvas(cardRef.current, {
        scale: 3,
        backgroundColor: null,
        logging: false
      });

      // Capture back
      const backCanvas = await html2canvas(cardBackRef.current, {
        scale: 3,
        backgroundColor: null,
        logging: false
      });

      // Download front
      const frontLink = document.createElement('a');
      frontLink.download = `kartu-anggota-${member.nomor_anggota}-depan.png`;
      frontLink.href = frontCanvas.toDataURL('image/png');
      frontLink.click();

      // Download back
      setTimeout(() => {
        const backLink = document.createElement('a');
        backLink.download = `kartu-anggota-${member.nomor_anggota}-belakang.png`;
        backLink.href = backCanvas.toDataURL('image/png');
        backLink.click();
      }, 500);

      toast.success('Kartu berhasil diunduh sebagai PNG');
    } catch (error) {
      toast.error('Gagal mengunduh kartu');
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: [85.6, 53.98]
      });

      // Capture front
      const frontCanvas = await html2canvas(cardRef.current, {
        scale: 3,
        backgroundColor: null,
        logging: false
      });
      const frontImgData = frontCanvas.toDataURL('image/png');
      pdf.addImage(frontImgData, 'PNG', 0, 0, 85.6, 53.98);

      // Add new page for back
      pdf.addPage();
      const backCanvas = await html2canvas(cardBackRef.current, {
        scale: 3,
        backgroundColor: null,
        logging: false
      });
      const backImgData = backCanvas.toDataURL('image/png');
      pdf.addImage(backImgData, 'PNG', 0, 0, 85.6, 53.98);

      pdf.save(`kartu-anggota-${member.nomor_anggota}.pdf`);
      toast.success('Kartu berhasil diunduh sebagai PDF');
    } catch (error) {
      toast.error('Gagal mengunduh PDF');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const berlakuHingga = new Date(member.tanggal_daftar);
  berlakuHingga.setFullYear(berlakuHingga.getFullYear() + 3);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Kartu Anggota Perpustakaan</h2>
          <div className="flex gap-2">
            <Button onClick={handleDownloadPNG} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              PNG
            </Button>
            <Button onClick={handleDownloadPDF} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              PDF
            </Button>
            <Button onClick={handlePrint} variant="outline" size="sm">
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* DEPAN KARTU */}
          <div>
            <h3 className="text-sm font-semibold text-gray-600 mb-3">Bagian Depan</h3>
            <div 
              ref={cardRef}
              className="relative"
              style={{ width: '324px', height: '204px' }}
            >
              <div className="w-full h-full rounded-xl overflow-hidden shadow-2xl relative">
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900">
                  <div className="absolute inset-0 opacity-10">
                    <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                      <pattern id="bookPattern" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                        <text x="5" y="30" fontSize="24" fill="white" opacity="0.3">📚</text>
                      </pattern>
                      <rect width="100%" height="100%" fill="url(#bookPattern)" />
                    </svg>
                  </div>
                  <div className="absolute top-0 right-0 w-48 h-48 bg-white opacity-5 rounded-full -mr-24 -mt-24"></div>
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-white opacity-5 rounded-full -ml-16 -mb-16"></div>
                </div>

                {/* Content */}
                <div className="relative z-10 h-full flex flex-col p-4">
                  {/* Header */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 bg-white rounded-lg shadow-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-2xl">📖</span>
                    </div>
                    <div className="flex-1">
                      <div className="text-white text-[10px] font-semibold tracking-wide uppercase opacity-90">
                        Kartu Anggota Perpustakaan
                      </div>
                      <div className="text-white text-sm font-bold tracking-wider mt-0.5">
                        {schoolName || 'SEKOLAH'}
                      </div>
                    </div>
                  </div>

                  {/* Main Content */}
                  <div className="flex-1 bg-white/95 backdrop-blur-sm rounded-lg p-3 shadow-lg">
                    <div className="flex gap-3 h-full">
                      {/* Photo */}
                      <div className="w-20 h-20 bg-gradient-to-br from-gray-200 to-gray-300 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
                        <span className="text-4xl">👤</span>
                      </div>

                      {/* Info */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="space-y-1">
                          <div>
                            <div className="text-[7px] text-gray-500 font-semibold uppercase">Nama</div>
                            <div className="text-[10px] font-bold text-gray-900 leading-tight">{memberName}</div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <div className="text-[7px] text-gray-500 font-semibold uppercase">No. Anggota</div>
                              <div className="text-[9px] font-bold text-blue-700">{member.nomor_anggota}</div>
                            </div>
                            <div>
                              <div className="text-[7px] text-gray-500 font-semibold uppercase">Tipe</div>
                              <div className="text-[9px] font-bold text-gray-900">{member.tipe_anggota}</div>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <div className="text-[7px] text-gray-500 font-semibold uppercase">Tgl Daftar</div>
                              <div className="text-[8px] font-semibold text-gray-700">{format(new Date(member.tanggal_daftar), 'dd/MM/yyyy')}</div>
                            </div>
                            <div>
                              <div className="text-[7px] text-gray-500 font-semibold uppercase">Berlaku Hingga</div>
                              <div className="text-[8px] font-semibold text-gray-700">{format(berlakuHingga, 'dd/MM/yyyy')}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Barcode */}
                  <div className="mt-2 bg-white rounded-lg p-2 shadow-md">
                    <div className="h-8 bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900 rounded" style={{
                      backgroundImage: 'repeating-linear-gradient(90deg, #000 0px, #000 2px, #fff 2px, #fff 4px)'
                    }}></div>
                    <div className="text-center text-[7px] text-gray-600 font-mono tracking-widest mt-1">
                      {member.nomor_anggota}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BELAKANG KARTU */}
          <div>
            <h3 className="text-sm font-semibold text-gray-600 mb-3">Bagian Belakang</h3>
            <div 
              ref={cardBackRef}
              className="relative"
              style={{ width: '324px', height: '204px' }}
            >
              <div className="w-full h-full rounded-xl overflow-hidden shadow-2xl relative bg-gradient-to-br from-blue-50 via-white to-blue-50">
                {/* Decorative Pattern */}
                <div className="absolute inset-0 opacity-5">
                  <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                    <pattern id="bookPatternBack" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
                      <text x="5" y="20" fontSize="18" fill="#2563eb">📚</text>
                    </pattern>
                    <rect width="100%" height="100%" fill="url(#bookPatternBack)" />
                  </svg>
                </div>

                <div className="relative z-10 h-full flex flex-col p-4">
                  {/* Title */}
                  <div className="text-center mb-3">
                    <div className="inline-block bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-1.5 rounded-full shadow-md">
                      <div className="text-[10px] font-bold tracking-wide uppercase">Peraturan Peminjaman</div>
                    </div>
                  </div>

                  {/* Rules */}
                  <div className="flex-1 bg-white/80 backdrop-blur-sm rounded-lg p-3 shadow-md border border-blue-100">
                    <ul className="space-y-1 text-[7px] text-gray-700 leading-relaxed">
                      <li className="flex gap-1.5">
                        <span className="text-blue-600 font-bold flex-shrink-0">✓</span>
                        <span>Kartu anggota wajib dibawa saat berkunjung</span>
                      </li>
                      <li className="flex gap-1.5">
                        <span className="text-blue-600 font-bold flex-shrink-0">✓</span>
                        <span>Peminjaman maksimal 3 buku sekaligus</span>
                      </li>
                      <li className="flex gap-1.5">
                        <span className="text-blue-600 font-bold flex-shrink-0">✓</span>
                        <span>Masa peminjaman 7 hari kerja</span>
                      </li>
                      <li className="flex gap-1.5">
                        <span className="text-blue-600 font-bold flex-shrink-0">✓</span>
                        <span>Perpanjangan 1x maksimal 7 hari</span>
                      </li>
                      <li className="flex gap-1.5">
                        <span className="text-blue-600 font-bold flex-shrink-0">✓</span>
                        <span>Denda Rp 1.000/hari/buku</span>
                      </li>
                      <li className="flex gap-1.5">
                        <span className="text-blue-600 font-bold flex-shrink-0">✓</span>
                        <span>Buku hilang/rusak wajib diganti</span>
                      </li>
                      <li className="flex gap-1.5">
                        <span className="text-blue-600 font-bold flex-shrink-0">✓</span>
                        <span>Jaga ketenangan dan kebersihan</span>
                      </li>
                      <li className="flex gap-1.5">
                        <span className="text-blue-600 font-bold flex-shrink-0">✓</span>
                        <span>Dilarang makan dan minum di perpustakaan</span>
                      </li>
                      <li className="flex gap-1.5">
                        <span className="text-blue-600 font-bold flex-shrink-0">✓</span>
                        <span>Kartu tidak dapat dipinjamkan</span>
                      </li>
                      <li className="flex gap-1.5">
                        <span className="text-blue-600 font-bold flex-shrink-0">✓</span>
                        <span>Anggota menunggak akan diblokir</span>
                      </li>
                    </ul>
                  </div>

                  {/* Footer */}
                  <div className="mt-3 text-center">
                    <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-3 py-1.5 rounded-full shadow-md">
                      <span className="text-lg">📚</span>
                      <div className="text-left">
                        <div className="text-[7px] font-semibold italic leading-tight">"Membaca Adalah Jendela Dunia"</div>
                        <div className="text-[6px] opacity-90 leading-tight">Perpustakaan {schoolName || 'Sekolah'}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Print Styles */}
        <style>{`
          @media print {
            body * {
              visibility: hidden;
            }
            ${cardRef.current ? `#print-card-front` : ''},
            ${cardRef.current ? `#print-card-front *` : ''},
            ${cardBackRef.current ? `#print-card-back` : ''},
            ${cardBackRef.current ? `#print-card-back *` : ''} {
              visibility: visible;
            }
          }
        `}</style>
      </DialogContent>
    </Dialog>
  );
}