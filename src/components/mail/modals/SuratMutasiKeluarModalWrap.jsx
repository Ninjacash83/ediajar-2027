import React from 'react';
import SuratMutasiKeluarTemplate from '@/components/student/SuratMutasiKeluarTemplate';

// Wrapper agar SuratMutasiKeluarTemplate bisa dipanggil dari TemplateSuratDropdown
export default function SuratMutasiKeluarModalWrap({ open, onClose, schoolProfile, teachers, students, classes }) {
  return (
    <SuratMutasiKeluarTemplate
      open={open}
      onClose={onClose}
      schoolProfile={schoolProfile}
      teachers={teachers}
      students={students}
      classes={classes}
    />
  );
}