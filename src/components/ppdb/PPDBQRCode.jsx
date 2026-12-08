import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import QRCode from 'qrcode.react';
import { QrCode, Copy, ExternalLink, Check, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function PPDBQRCode({ onClose }) {
  const [copied, setCopied] = useState(false);
  const qrRef = useRef();
  
  const ppdbUrl = `${window.location.origin}${window.location.pathname.replace(/\/[^\/]*$/, '')}/PublicPPDB`;

  const handleCopy = () => {
    navigator.clipboard.writeText(ppdbUrl);
    setCopied(true);
    toast.success('Link berhasil disalin!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenLink = () => {
    window.open(ppdbUrl, '_blank');
  };

  const handleDownloadQR = () => {
    if (qrRef.current) {
      const link = document.createElement('a');
      link.href = qrRef.current.toDataURL('image/png');
      link.download = 'PPDB-QRCode.png';
      link.click();
      toast.success('QR Code berhasil diunduh');
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-blue-600" />
            Link & QR Code SPMB Online
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* QR Code */}
          <div className="bg-white border-2 border-gray-200 rounded-xl p-6 text-center">
            <p className="text-sm text-gray-600 mb-4">Scan QR Code untuk akses langsung</p>
            <div className="flex justify-center mb-4 p-4 bg-gray-50 rounded-lg">
              <QRCode
                ref={qrRef}
                value={ppdbUrl}
                size={256}
                level="H"
                includeMargin={true}
                className="border-4 border-blue-100 rounded-lg shadow-lg"
              />
            </div>
            <Button
              variant="outline"
              className="text-blue-600 border-blue-600 hover:bg-blue-50"
              onClick={handleDownloadQR}
            >
              <Download className="w-4 h-4 mr-2" />
              Download QR Code
            </Button>
          </div>

          {/* Link */}
          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700">Link SPMB Online:</p>
            <div className="flex gap-2">
              <Input 
                value={ppdbUrl}
                readOnly
                className="font-mono text-sm"
              />
              <Button
                onClick={handleCopy}
                variant="outline"
                className="shrink-0"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
            <Button
              onClick={handleOpenLink}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Buka Halaman SPMB
            </Button>
          </div>

          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <strong>Cara menggunakan:</strong>
            </p>
            <ul className="text-sm text-gray-600 mt-2 space-y-1 ml-4 list-disc">
              <li>Share QR code atau link kepada calon siswa/orang tua</li>
              <li>Mereka dapat mendaftar langsung tanpa login</li>
              <li>Data akan masuk ke sistem untuk diverifikasi admin</li>
              <li>Calon siswa dapat melacak status dengan nomor pendaftaran</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}