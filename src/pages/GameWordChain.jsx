import React, { useState, useEffect } from 'react';
import useSchoolJenjang from '@/hooks/useSchoolJenjang';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import PageHeader from '@/components/ui/PageHeader';
import StudentBackButton from '@/components/student/StudentBackButton';

const allWords = [
  // SD level - kata sederhana pendek (100 kata)
  { word: 'Apel', startsWith: 'a', endsWith: 'l', level: 'SD' },
  { word: 'Lima', startsWith: 'l', endsWith: 'a', level: 'SD' },
  { word: 'Anak', startsWith: 'a', endsWith: 'k', level: 'SD' },
  { word: 'Kupu', startsWith: 'k', endsWith: 'u', level: 'SD' },
  { word: 'Ular', startsWith: 'u', endsWith: 'r', level: 'SD' },
  { word: 'Rusa', startsWith: 'r', endsWith: 'a', level: 'SD' },
  { word: 'Awan', startsWith: 'a', endsWith: 'n', level: 'SD' },
  { word: 'Nasi', startsWith: 'n', endsWith: 'i', level: 'SD' },
  { word: 'Ikan', startsWith: 'i', endsWith: 'n', level: 'SD' },
  { word: 'Nama', startsWith: 'n', endsWith: 'a', level: 'SD' },
  { word: 'Adik', startsWith: 'a', endsWith: 'k', level: 'SD' },
  { word: 'Kuda', startsWith: 'k', endsWith: 'a', level: 'SD' },
  { word: 'Akar', startsWith: 'a', endsWith: 'r', level: 'SD' },
  { word: 'Roti', startsWith: 'r', endsWith: 'i', level: 'SD' },
  { word: 'Ibu', startsWith: 'i', endsWith: 'u', level: 'SD' },
  { word: 'Ubi', startsWith: 'u', endsWith: 'i', level: 'SD' },
  { word: 'Itik', startsWith: 'i', endsWith: 'k', level: 'SD' },
  { word: 'Kayu', startsWith: 'k', endsWith: 'u', level: 'SD' },
  { word: 'Ular', startsWith: 'u', endsWith: 'r', level: 'SD' },
  { word: 'Roda', startsWith: 'r', endsWith: 'a', level: 'SD' },
  { word: 'Ayah', startsWith: 'a', endsWith: 'h', level: 'SD' },
  { word: 'Hari', startsWith: 'h', endsWith: 'i', level: 'SD' },
  { word: 'Indo', startsWith: 'i', endsWith: 'o', level: 'SD' },
  { word: 'Obat', startsWith: 'o', endsWith: 't', level: 'SD' },
  { word: 'Topi', startsWith: 't', endsWith: 'i', level: 'SD' },
  { word: 'Ilmu', startsWith: 'i', endsWith: 'u', level: 'SD' },
  { word: 'Uang', startsWith: 'u', endsWith: 'g', level: 'SD' },
  { word: 'Gula', startsWith: 'g', endsWith: 'a', level: 'SD' },
  { word: 'Asap', startsWith: 'a', endsWith: 'p', level: 'SD' },
  { word: 'Padi', startsWith: 'p', endsWith: 'i', level: 'SD' },
  { word: 'Ikat', startsWith: 'i', endsWith: 't', level: 'SD' },
  { word: 'Tali', startsWith: 't', endsWith: 'i', level: 'SD' },
  { word: 'Iris', startsWith: 'i', endsWith: 's', level: 'SD' },
  { word: 'Sapi', startsWith: 's', endsWith: 'i', level: 'SD' },
  { word: 'Ikan', startsWith: 'i', endsWith: 'n', level: 'SD' },
  { word: 'Naga', startsWith: 'n', endsWith: 'a', level: 'SD' },
  { word: 'Abdi', startsWith: 'a', endsWith: 'i', level: 'SD' },
  { word: 'Ibu', startsWith: 'i', endsWith: 'u', level: 'SD' },
  { word: 'Udang', startsWith: 'u', endsWith: 'g', level: 'SD' },
  { word: 'Gajah', startsWith: 'g', endsWith: 'h', level: 'SD' },
  { word: 'Hati', startsWith: 'h', endsWith: 'i', level: 'SD' },
  { word: 'Inti', startsWith: 'i', endsWith: 'i', level: 'SD' },
  { word: 'Ikal', startsWith: 'i', endsWith: 'l', level: 'SD' },
  { word: 'Laci', startsWith: 'l', endsWith: 'i', level: 'SD' },
  { word: 'Ikan', startsWith: 'i', endsWith: 'n', level: 'SD' },
  { word: 'Nanas', startsWith: 'n', endsWith: 's', level: 'SD' },
  { word: 'Suka', startsWith: 's', endsWith: 'a', level: 'SD' },
  { word: 'Asam', startsWith: 'a', endsWith: 'm', level: 'SD' },
  { word: 'Madu', startsWith: 'm', endsWith: 'u', level: 'SD' },
  { word: 'Udara', startsWith: 'u', endsWith: 'a', level: 'SD' },
  { word: 'Api', startsWith: 'a', endsWith: 'i', level: 'SD' },
  { word: 'Ijuk', startsWith: 'i', endsWith: 'k', level: 'SD' },
  { word: 'Kaki', startsWith: 'k', endsWith: 'i', level: 'SD' },
  { word: 'Intan', startsWith: 'i', endsWith: 'n', level: 'SD' },
  { word: 'Naik', startsWith: 'n', endsWith: 'k', level: 'SD' },
  { word: 'Kipas', startsWith: 'k', endsWith: 's', level: 'SD' },
  { word: 'Sabun', startsWith: 's', endsWith: 'n', level: 'SD' },
  { word: 'Nawa', startsWith: 'n', endsWith: 'a', level: 'SD' },
  { word: 'Awas', startsWith: 'a', endsWith: 's', level: 'SD' },
  { word: 'Susu', startsWith: 's', endsWith: 'u', level: 'SD' },
  { word: 'Ungu', startsWith: 'u', endsWith: 'u', level: 'SD' },
  { word: 'Ubin', startsWith: 'u', endsWith: 'n', level: 'SD' },
  { word: 'Nadi', startsWith: 'n', endsWith: 'i', level: 'SD' },
  { word: 'Ikan', startsWith: 'i', endsWith: 'n', level: 'SD' },
  { word: 'Naik', startsWith: 'n', endsWith: 'k', level: 'SD' },
  { word: 'Kulit', startsWith: 'k', endsWith: 't', level: 'SD' },
  { word: 'Tiga', startsWith: 't', endsWith: 'a', level: 'SD' },
  { word: 'Abang', startsWith: 'a', endsWith: 'g', level: 'SD' },
  { word: 'Guru', startsWith: 'g', endsWith: 'u', level: 'SD' },
  { word: 'Umbi', startsWith: 'u', endsWith: 'i', level: 'SD' },
  { word: 'Iris', startsWith: 'i', endsWith: 's', level: 'SD' },
  { word: 'Satu', startsWith: 's', endsWith: 'u', level: 'SD' },
  { word: 'Umur', startsWith: 'u', endsWith: 'r', level: 'SD' },
  { word: 'Rami', startsWith: 'r', endsWith: 'i', level: 'SD' },
  { word: 'Isi', startsWith: 'i', endsWith: 'i', level: 'SD' },
  { word: 'Ikut', startsWith: 'i', endsWith: 't', level: 'SD' },
  { word: 'Tamu', startsWith: 't', endsWith: 'u', level: 'SD' },
  { word: 'Ubur', startsWith: 'u', endsWith: 'r', level: 'SD' },
  { word: 'Ratu', startsWith: 'r', endsWith: 'u', level: 'SD' },
  { word: 'Ular', startsWith: 'u', endsWith: 'r', level: 'SD' },
  { word: 'Rotan', startsWith: 'r', endsWith: 'n', level: 'SD' },
  { word: 'Nakal', startsWith: 'n', endsWith: 'l', level: 'SD' },
  { word: 'Lampu', startsWith: 'l', endsWith: 'u', level: 'SD' },
  { word: 'Ulang', startsWith: 'u', endsWith: 'g', level: 'SD' },
  { word: 'Gelas', startsWith: 'g', endsWith: 's', level: 'SD' },
  { word: 'Sapu', startsWith: 's', endsWith: 'u', level: 'SD' },
  { word: 'Ubi', startsWith: 'u', endsWith: 'i', level: 'SD' },
  { word: 'Inai', startsWith: 'i', endsWith: 'i', level: 'SD' },
  { word: 'Isi', startsWith: 'i', endsWith: 'i', level: 'SD' },
  { word: 'Ilal', startsWith: 'i', endsWith: 'l', level: 'SD' },
  { word: 'Lagu', startsWith: 'l', endsWith: 'u', level: 'SD' },
  { word: 'Usia', startsWith: 'u', endsWith: 'a', level: 'SD' },
  { word: 'Asuh', startsWith: 'a', endsWith: 'h', level: 'SD' },
  { word: 'Hulur', startsWith: 'h', endsWith: 'r', level: 'SD' },
  { word: 'Ramai', startsWith: 'r', endsWith: 'i', level: 'SD' },
  { word: 'Ikrar', startsWith: 'i', endsWith: 'r', level: 'SD' },

  // SMP level - kata 4-6 huruf (100 kata)
  { word: 'Rumah', startsWith: 'r', endsWith: 'h', level: 'SMP' },
  { word: 'Harimau', startsWith: 'h', endsWith: 'u', level: 'SMP' },
  { word: 'Ujian', startsWith: 'u', endsWith: 'n', level: 'SMP' },
  { word: 'Nelayan', startsWith: 'n', endsWith: 'n', level: 'SMP' },
  { word: 'Naik', startsWith: 'n', endsWith: 'k', level: 'SMP' },
  { word: 'Gajah', startsWith: 'g', endsWith: 'h', level: 'SMP' },
  { word: 'Helm', startsWith: 'h', endsWith: 'm', level: 'SMP' },
  { word: 'Macan', startsWith: 'm', endsWith: 'n', level: 'SMP' },
  { word: 'Nanas', startsWith: 'n', endsWith: 's', level: 'SMP' },
  { word: 'Singa', startsWith: 's', endsWith: 'a', level: 'SMP' },
  { word: 'Impian', startsWith: 'i', endsWith: 'n', level: 'SMP' },
  { word: 'Naga', startsWith: 'n', endsWith: 'a', level: 'SMP' },
  { word: 'Susu', startsWith: 's', endsWith: 'u', level: 'SMP' },
  { word: 'Usaha', startsWith: 'u', endsWith: 'a', level: 'SMP' },
  { word: 'Nadi', startsWith: 'n', endsWith: 'i', level: 'SMP' },
  { word: 'Ilmu', startsWith: 'i', endsWith: 'u', level: 'SMP' },
  { word: 'Udara', startsWith: 'u', endsWith: 'a', level: 'SMP' },
  { word: 'Amanah', startsWith: 'a', endsWith: 'h', level: 'SMP' },
  { word: 'Harapan', startsWith: 'h', endsWith: 'n', level: 'SMP' },
  { word: 'Negara', startsWith: 'n', endsWith: 'a', level: 'SMP' },
  { word: 'Abadi', startsWith: 'a', endsWith: 'i', level: 'SMP' },
  { word: 'Indah', startsWith: 'i', endsWith: 'h', level: 'SMP' },
  { word: 'Halaman', startsWith: 'h', endsWith: 'n', level: 'SMP' },
  { word: 'Nusantara', startsWith: 'n', endsWith: 'a', level: 'SMP' },
  { word: 'Alasan', startsWith: 'a', endsWith: 'n', level: 'SMP' },
  { word: 'Nomor', startsWith: 'n', endsWith: 'r', level: 'SMP' },
  { word: 'Rimba', startsWith: 'r', endsWith: 'a', level: 'SMP' },
  { word: 'Alam', startsWith: 'a', endsWith: 'm', level: 'SMP' },
  { word: 'Mimpi', startsWith: 'm', endsWith: 'i', level: 'SMP' },
  { word: 'Insan', startsWith: 'i', endsWith: 'n', level: 'SMP' },
  { word: 'Niat', startsWith: 'n', endsWith: 't', level: 'SMP' },
  { word: 'Tubuh', startsWith: 't', endsWith: 'h', level: 'SMP' },
  { word: 'Hidup', startsWith: 'h', endsWith: 'p', level: 'SMP' },
  { word: 'Pintu', startsWith: 'p', endsWith: 'u', level: 'SMP' },
  { word: 'Ulama', startsWith: 'u', endsWith: 'a', level: 'SMP' },
  { word: 'Asrama', startsWith: 'a', endsWith: 'a', level: 'SMP' },
  { word: 'Alamat', startsWith: 'a', endsWith: 't', level: 'SMP' },
  { word: 'Tanam', startsWith: 't', endsWith: 'm', level: 'SMP' },
  { word: 'Modal', startsWith: 'm', endsWith: 'l', level: 'SMP' },
  { word: 'Ladang', startsWith: 'l', endsWith: 'g', level: 'SMP' },
  { word: 'Global', startsWith: 'g', endsWith: 'l', level: 'SMP' },
  { word: 'Loyal', startsWith: 'l', endsWith: 'l', level: 'SMP' },
  { word: 'Lapan', startsWith: 'l', endsWith: 'n', level: 'SMP' },
  { word: 'Nilai', startsWith: 'n', endsWith: 'i', level: 'SMP' },
  { word: 'Iklim', startsWith: 'i', endsWith: 'm', level: 'SMP' },
  { word: 'Musim', startsWith: 'm', endsWith: 'm', level: 'SMP' },
  { word: 'Mesin', startsWith: 'm', endsWith: 'n', level: 'SMP' },
  { word: 'Niaga', startsWith: 'n', endsWith: 'a', level: 'SMP' },
  { word: 'Azali', startsWith: 'a', endsWith: 'i', level: 'SMP' },
  { word: 'Insap', startsWith: 'i', endsWith: 'p', level: 'SMP' },
  { word: 'Pasar', startsWith: 'p', endsWith: 'r', level: 'SMP' },
  { word: 'Rencana', startsWith: 'r', endsWith: 'a', level: 'SMP' },
  { word: 'Absen', startsWith: 'a', endsWith: 'n', level: 'SMP' },
  { word: 'Neraca', startsWith: 'n', endsWith: 'a', level: 'SMP' },
  { word: 'Agama', startsWith: 'a', endsWith: 'a', level: 'SMP' },
  { word: 'Aksara', startsWith: 'a', endsWith: 'a', level: 'SMP' },
  { word: 'Arena', startsWith: 'a', endsWith: 'a', level: 'SMP' },
  { word: 'Acara', startsWith: 'a', endsWith: 'a', level: 'SMP' },
  { word: 'Adat', startsWith: 'a', endsWith: 't', level: 'SMP' },
  { word: 'Tenaga', startsWith: 't', endsWith: 'a', level: 'SMP' },
  { word: 'Agung', startsWith: 'a', endsWith: 'g', level: 'SMP' },
  { word: 'Gapura', startsWith: 'g', endsWith: 'a', level: 'SMP' },
  { word: 'Angkasa', startsWith: 'a', endsWith: 'a', level: 'SMP' },
  { word: 'Ampuh', startsWith: 'a', endsWith: 'h', level: 'SMP' },
  { word: 'Hujan', startsWith: 'h', endsWith: 'n', level: 'SMP' },
  { word: 'Nisan', startsWith: 'n', endsWith: 'n', level: 'SMP' },
  { word: 'Nasehat', startsWith: 'n', endsWith: 't', level: 'SMP' },
  { word: 'Ternak', startsWith: 't', endsWith: 'k', level: 'SMP' },
  { word: 'Khabar', startsWith: 'k', endsWith: 'r', level: 'SMP' },
  { word: 'Ringan', startsWith: 'r', endsWith: 'n', level: 'SMP' },
  { word: 'Nurani', startsWith: 'n', endsWith: 'i', level: 'SMP' },
  { word: 'Istana', startsWith: 'i', endsWith: 'a', level: 'SMP' },
  { word: 'Agama', startsWith: 'a', endsWith: 'a', level: 'SMP' },
  { word: 'Ajaran', startsWith: 'a', endsWith: 'n', level: 'SMP' },
  { word: 'Nelayan', startsWith: 'n', endsWith: 'n', level: 'SMP' },
  { word: 'Nasihat', startsWith: 'n', endsWith: 't', level: 'SMP' },
  { word: 'Tumbuh', startsWith: 't', endsWith: 'h', level: 'SMP' },
  { word: 'Hadir', startsWith: 'h', endsWith: 'r', level: 'SMP' },
  { word: 'Resap', startsWith: 'r', endsWith: 'p', level: 'SMP' },
  { word: 'Polisi', startsWith: 'p', endsWith: 'i', level: 'SMP' },
  { word: 'Irama', startsWith: 'i', endsWith: 'a', level: 'SMP' },
  { word: 'Agama', startsWith: 'a', endsWith: 'a', level: 'SMP' },
  { word: 'Aroma', startsWith: 'a', endsWith: 'a', level: 'SMP' },
  { word: 'Asrama', startsWith: 'a', endsWith: 'a', level: 'SMP' },
  { word: 'Amalan', startsWith: 'a', endsWith: 'n', level: 'SMP' },
  { word: 'Nikmat', startsWith: 'n', endsWith: 't', level: 'SMP' },
  { word: 'Tegar', startsWith: 't', endsWith: 'r', level: 'SMP' },
  { word: 'Rukun', startsWith: 'r', endsWith: 'n', level: 'SMP' },
  { word: 'Nazar', startsWith: 'n', endsWith: 'r', level: 'SMP' },
  { word: 'Rizki', startsWith: 'r', endsWith: 'i', level: 'SMP' },
  { word: 'Ibrah', startsWith: 'i', endsWith: 'h', level: 'SMP' },
  { word: 'Hidayah', startsWith: 'h', endsWith: 'h', level: 'SMP' },
  { word: 'Haramain', startsWith: 'h', endsWith: 'n', level: 'SMP' },
  { word: 'Nyata', startsWith: 'n', endsWith: 'a', level: 'SMP' },
  { word: 'Abiah', startsWith: 'a', endsWith: 'h', level: 'SMP' },
  { word: 'Hikmah', startsWith: 'h', endsWith: 'h', level: 'SMP' },
  { word: 'Hadiah', startsWith: 'h', endsWith: 'h', level: 'SMP' },

  // SMA level - kata lebih kompleks (100 kata)
  { word: 'Lingkaran', startsWith: 'l', endsWith: 'n', level: 'SMA' },
  { word: 'Nusantara', startsWith: 'n', endsWith: 'a', level: 'SMA' },
  { word: 'Atmosfer', startsWith: 'a', endsWith: 'r', level: 'SMA' },
  { word: 'Republik', startsWith: 'r', endsWith: 'k', level: 'SMA' },
  { word: 'Kronologi', startsWith: 'k', endsWith: 'i', level: 'SMA' },
  { word: 'Ideologi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Industri', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Infrastruktur', startsWith: 'i', endsWith: 'r', level: 'SMA' },
  { word: 'Revolusi', startsWith: 'r', endsWith: 'i', level: 'SMA' },
  { word: 'Inovasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Ilmiah', startsWith: 'i', endsWith: 'h', level: 'SMA' },
  { word: 'Hipotesis', startsWith: 'h', endsWith: 's', level: 'SMA' },
  { word: 'Sumber', startsWith: 's', endsWith: 'r', level: 'SMA' },
  { word: 'Relevan', startsWith: 'r', endsWith: 'n', level: 'SMA' },
  { word: 'Narasi', startsWith: 'n', endsWith: 'i', level: 'SMA' },
  { word: 'Identitas', startsWith: 'i', endsWith: 's', level: 'SMA' },
  { word: 'Sistematis', startsWith: 's', endsWith: 's', level: 'SMA' },
  { word: 'Strategi', startsWith: 's', endsWith: 'i', level: 'SMA' },
  { word: 'Interpretasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Integritas', startsWith: 'i', endsWith: 's', level: 'SMA' },
  { word: 'Signifikan', startsWith: 's', endsWith: 'n', level: 'SMA' },
  { word: 'Nasionalisme', startsWith: 'n', endsWith: 'e', level: 'SMA' },
  { word: 'Eksponen', startsWith: 'e', endsWith: 'n', level: 'SMA' },
  { word: 'Neoliberal', startsWith: 'n', endsWith: 'l', level: 'SMA' },
  { word: 'Liberalisme', startsWith: 'l', endsWith: 'e', level: 'SMA' },
  { word: 'Eksistensi', startsWith: 'e', endsWith: 'i', level: 'SMA' },
  { word: 'Interdependensi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Investigasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Intelektual', startsWith: 'i', endsWith: 'l', level: 'SMA' },
  { word: 'Landasan', startsWith: 'l', endsWith: 'n', level: 'SMA' },
  { word: 'Navigasi', startsWith: 'n', endsWith: 'i', level: 'SMA' },
  { word: 'Imajinasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Isomorfik', startsWith: 'i', endsWith: 'k', level: 'SMA' },
  { word: 'Konfigurasi', startsWith: 'k', endsWith: 'i', level: 'SMA' },
  { word: 'Invensi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Investigator', startsWith: 'i', endsWith: 'r', level: 'SMA' },
  { word: 'Rasionalisasi', startsWith: 'r', endsWith: 'i', level: 'SMA' },
  { word: 'Implementasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Intervensi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Insubordinasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Sinkronisasi', startsWith: 's', endsWith: 'i', level: 'SMA' },
  { word: 'Intoleransi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Institusional', startsWith: 'i', endsWith: 'l', level: 'SMA' },
  { word: 'Legislatif', startsWith: 'l', endsWith: 'f', level: 'SMA' },
  { word: 'Fungsional', startsWith: 'f', endsWith: 'l', level: 'SMA' },
  { word: 'Liberasi', startsWith: 'l', endsWith: 'i', level: 'SMA' },
  { word: 'Inklusi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Inersia', startsWith: 'i', endsWith: 'a', level: 'SMA' },
  { word: 'Akselerasi', startsWith: 'a', endsWith: 'i', level: 'SMA' },
  { word: 'Intermediasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Institusi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Integrasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Iterasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Infeksi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Instruksi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Interaksi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Introspeksi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Interpretasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Inferensi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Inisiatif', startsWith: 'i', endsWith: 'f', level: 'SMA' },
  { word: 'Fraksi', startsWith: 'f', endsWith: 'i', level: 'SMA' },
  { word: 'Insiden', startsWith: 'i', endsWith: 'n', level: 'SMA' },
  { word: 'Narratif', startsWith: 'n', endsWith: 'f', level: 'SMA' },
  { word: 'Formalitas', startsWith: 'f', endsWith: 's', level: 'SMA' },
  { word: 'Sertifikasi', startsWith: 's', endsWith: 'i', level: 'SMA' },
  { word: 'Ilustrasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Isyarat', startsWith: 'i', endsWith: 't', level: 'SMA' },
  { word: 'Transformasi', startsWith: 't', endsWith: 'i', level: 'SMA' },
  { word: 'Instalasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Informasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Internalisasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Intenasional', startsWith: 'i', endsWith: 'l', level: 'SMA' },
  { word: 'Literasi', startsWith: 'l', endsWith: 'i', level: 'SMA' },
  { word: 'Indikasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Inikatif', startsWith: 'i', endsWith: 'f', level: 'SMA' },
  { word: 'Formulasi', startsWith: 'f', endsWith: 'i', level: 'SMA' },
  { word: 'Konsolidasi', startsWith: 'k', endsWith: 'i', level: 'SMA' },
  { word: 'Invasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Stagnasi', startsWith: 's', endsWith: 'i', level: 'SMA' },
  { word: 'Interpretif', startsWith: 'i', endsWith: 'f', level: 'SMA' },
  { word: 'Frugal', startsWith: 'f', endsWith: 'l', level: 'SMA' },
  { word: 'Luminasi', startsWith: 'l', endsWith: 'i', level: 'SMA' },
  { word: 'Invensi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Sedimentasi', startsWith: 's', endsWith: 'i', level: 'SMA' },
  { word: 'Imigrasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Sosialisasi', startsWith: 's', endsWith: 'i', level: 'SMA' },
  { word: 'Inteligensi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Sistematika', startsWith: 's', endsWith: 'a', level: 'SMA' },
  { word: 'Abstraksi', startsWith: 'a', endsWith: 'i', level: 'SMA' },
  { word: 'Industrialisasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Isometrik', startsWith: 'i', endsWith: 'k', level: 'SMA' },
  { word: 'Konfrontasi', startsWith: 'k', endsWith: 'i', level: 'SMA' },
  { word: 'Implikasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Standardisasi', startsWith: 's', endsWith: 'i', level: 'SMA' },
  { word: 'Islamisasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
  { word: 'Internasionalisasi', startsWith: 'i', endsWith: 'i', level: 'SMA' },
];

const filterByJenjang = (words, jenjang) => {
  const filtered = words.filter(w => w.level === jenjang);
  return filtered.length >= 10 ? filtered : words;
};

export default function GameWordChain() {
  const jenjang = useSchoolJenjang();
  const [score, setScore] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [answered, setAnswered] = useState(false);
  const [hint, setHint] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [words, setWords] = useState([]);

  const startGame = () => {
    const pool = filterByJenjang(allWords, jenjang);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    setWords(shuffled.slice(0, 10));
    setScore(0);
    setCurrentIndex(0);
    setAnswer('');
    setAnswered(false);
    setHint(false);
    setGameOver(false);
  };

  React.useEffect(() => {
    startGame();
  }, [jenjang]);

  const currentWord = words[currentIndex];
  const lastLetter = currentWord?.word?.charAt(currentWord.word.length - 1).toLowerCase() || '';

  const checkAnswer = () => {
    const userWord = answer.trim().toLowerCase();
    if (userWord.length > 0 && userWord.charAt(0) === lastLetter) {
      setScore(score + 10);
    } else if (userWord.length === 0) {
      // Skip
    }
    setAnswered(true);
  };

  const nextWord = () => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setAnswer('');
      setAnswered(false);
      setHint(false);
    } else {
      setGameOver(true);
    }
  };

  const reset = () => {
    startGame();
  };

  if (!words.length || !currentWord) {
    return (
      <div>
        <StudentBackButton />
        <PageHeader title="🔤 Rantai Kata" description="Permainan kata rantai interaktif" />
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">Memuat permainan...</p>
        </div>
      </div>
    );
  }

  if (gameOver) {
    return (
      <div>
        <StudentBackButton />
        <PageHeader title="🔤 Rantai Kata" description="Permainan kata rantai interaktif" />
        <Card className="max-w-2xl mx-auto">
          <CardContent className="p-8 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-3xl font-bold mb-4">Permainan Selesai!</h2>
            <p className="text-5xl font-bold text-blue-600 mb-2">{score}</p>
            <p className="text-gray-600 mb-6">poin dari 100 maksimal</p>
            <Button
              onClick={reset}
              className="bg-blue-600 hover:bg-blue-700 px-8 py-3"
            >
              Main Lagi
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <StudentBackButton />
      <PageHeader title="🔤 Rantai Kata" description="Permainan kata rantai interaktif" />
      
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-gray-600 text-sm">Kata {currentIndex + 1}/10</p>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${((currentIndex + 1) / 10) * 100}%` }}
              />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-gray-600 text-sm">Skor</p>
            <p className="text-3xl font-bold text-blue-600">{score}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <p className="text-gray-600 text-sm">Harus Dimulai Dengan</p>
            <p className="text-3xl font-bold text-purple-600">{lastLetter.toUpperCase()}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardContent className="p-8">
          <div className="mb-8">
            <p className="text-gray-600 mb-4 text-center">Kata sebelumnya:</p>
            <div className="text-4xl font-bold text-center text-blue-600 mb-4">
              {currentWord.word}
            </div>
            <p className="text-center text-lg font-semibold text-purple-600">
              Berakhir dengan: <span className="text-3xl">{lastLetter.toUpperCase()}</span>
            </p>
          </div>

          <div className="mb-6">
            <p className="text-gray-600 mb-3">Tuliskan kata yang dimulai dengan huruf {lastLetter.toUpperCase()}:</p>
            <input
              type="text"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !answered && checkAnswer()}
              placeholder="Ketik kata..."
              disabled={answered}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-600"
              autoFocus
            />
          </div>

          {!answered && (
            <div className="space-y-3">
              <Button
                onClick={checkAnswer}
                className="w-full bg-blue-600 hover:bg-blue-700 py-3"
              >
                Kirim Jawaban
              </Button>
              <Button
                onClick={() => setHint(!hint)}
                variant="outline"
                className="w-full"
              >
                {hint ? '❌ Sembunyikan Petunjuk' : '💡 Minta Petunjuk'}
              </Button>
            </div>
          )}

          {hint && !answered && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="font-semibold text-yellow-900 mb-2">Petunjuk:</p>
              <p className="text-yellow-800">Pikirkan kata-kata yang dimulai dengan huruf {lastLetter.toUpperCase()}</p>
            </div>
          )}

          {answered && (
            <Button
              onClick={nextWord}
              className="w-full bg-blue-600 hover:bg-blue-700 py-3"
            >
              {currentIndex === 9 ? 'Lihat Skor' : 'Kata Berikutnya'}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}