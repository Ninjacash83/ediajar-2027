import React from 'react';
import SuratTerimaMutasi from '@/components/student/SuratTerimaMutasi';

// Wrapper agar SuratTerimaMutasi (komponen lama) bisa dipanggil dari TemplateSuratDropdown
export default function SuratTerimaMutasiModalWrap({ open, onClose, schoolProfile, teachers }) {
  return (
    <SuratTerimaMutasi
      open={open}
      onClose={onClose}
      schoolProfile={schoolProfile}
      teachers={teachers}
    />
  );
}