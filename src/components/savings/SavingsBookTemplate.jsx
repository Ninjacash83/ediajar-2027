import React from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const SavingsBookTemplate = React.forwardRef(({ student, class: studentClass, savingsData, schoolName, academicYear }, ref) => {
  const totalBalance = savingsData.length > 0 ? savingsData[0].saldo : 0;
  const depositTransactions = savingsData.filter(s => s.jenis_transaksi === 'Setor').reverse();
  const withdrawTransactions = savingsData.filter(s => s.jenis_transaksi === 'Tarik').reverse();

  return (
    <div ref={ref} className="w-full bg-white print:bg-white" style={{ width: '21cm', margin: '0 auto', padding: '1cm' }}>
      {/* HALAMAN 1: HEADER */}
      <div style={{ 
        textAlign: 'center',
        borderBottom: '3px solid #1e40af',
        paddingBottom: '0.8cm',
        marginBottom: '1cm'
      }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#1e40af' }}>BUKU TABUNGAN SISWA</h1>
        <p style={{ fontSize: '12px', color: '#666', margin: '0.3cm 0 0 0' }}>{schoolName || 'SMP ADZ DZAKIRIN'}</p>
      </div>

      {/* INFO SISWA */}
      <div style={{ 
        border: '2px solid #1e40af',
        borderRadius: '8px',
        padding: '0.8cm',
        marginBottom: '1cm',
        backgroundColor: '#f8fafc'
      }}>
        <table style={{ width: '100%', fontSize: '11px', borderCollapse: 'collapse' }}>
          <tbody>
            <tr>
              <td style={{ padding: '0.2cm 0', fontWeight: 'bold', width: '30%' }}>Nama</td>
              <td style={{ padding: '0.2cm 0' }}>: {student?.nama || '-'}</td>
            </tr>
            <tr>
              <td style={{ padding: '0.2cm 0', fontWeight: 'bold' }}>NIS</td>
              <td style={{ padding: '0.2cm 0' }}>: {student?.nis || '-'}</td>
            </tr>
            <tr>
              <td style={{ padding: '0.2cm 0', fontWeight: 'bold' }}>Kelas</td>
              <td style={{ padding: '0.2cm 0' }}>: {studentClass || '-'}</td>
            </tr>
            <tr>
              <td style={{ padding: '0.2cm 0', fontWeight: 'bold' }}>Tahun Ajaran</td>
              <td style={{ padding: '0.2cm 0' }}>: {academicYear || `${new Date().getFullYear()}/${new Date().getFullYear() + 1}`}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* RIWAYAT TRANSAKSI */}
      <div style={{ marginBottom: '1cm' }}>
        <h3 style={{ fontSize: '14px', fontWeight: 'bold', margin: '0 0 0.5cm 0', color: '#1e40af' }}>
          Riwayat Transaksi
        </h3>
        <table style={{
          width: '100%',
          fontSize: '10px',
          borderCollapse: 'collapse',
          border: '1px solid #d1d5db'
        }}>
          <thead style={{ backgroundColor: '#f1f5f9' }}>
            <tr>
              <th style={{ padding: '0.3cm', textAlign: 'center', border: '1px solid #d1d5db', fontWeight: 'bold' }}>No</th>
              <th style={{ padding: '0.3cm', textAlign: 'center', border: '1px solid #d1d5db', fontWeight: 'bold' }}>Tanggal</th>
              <th style={{ padding: '0.3cm', textAlign: 'center', border: '1px solid #d1d5db', fontWeight: 'bold' }}>Jenis</th>
              <th style={{ padding: '0.3cm', textAlign: 'right', border: '1px solid #d1d5db', fontWeight: 'bold' }}>Nominal</th>
              <th style={{ padding: '0.3cm', textAlign: 'right', border: '1px solid #d1d5db', fontWeight: 'bold' }}>Saldo</th>
              <th style={{ padding: '0.3cm', textAlign: 'center', border: '1px solid #d1d5db', fontWeight: 'bold' }}>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {savingsData.slice(0, 20).reverse().map((transaction, i) => (
              <tr key={i}>
                <td style={{ padding: '0.25cm', textAlign: 'center', border: '1px solid #d1d5db' }}>{i + 1}</td>
                <td style={{ padding: '0.25cm', textAlign: 'center', border: '1px solid #d1d5db' }}>{transaction.tanggal}</td>
                <td style={{ padding: '0.25cm', textAlign: 'center', border: '1px solid #d1d5db', color: transaction.jenis_transaksi === 'Setor' ? '#16a34a' : '#dc2626', fontWeight: 'bold' }}>
                  {transaction.jenis_transaksi}
                </td>
                <td style={{ padding: '0.25cm', textAlign: 'right', border: '1px solid #d1d5db' }}>
                  Rp {transaction.nominal.toLocaleString('id-ID')}
                </td>
                <td style={{ padding: '0.25cm', textAlign: 'right', border: '1px solid #d1d5db', fontWeight: 'bold' }}>
                  Rp {transaction.saldo.toLocaleString('id-ID')}
                </td>
                <td style={{ padding: '0.25cm', border: '1px solid #d1d5db' }}>{transaction.keterangan || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* RINGKASAN */}
      <div style={{ 
        border: '2px solid #1e40af',
        borderRadius: '8px',
        padding: '0.8cm',
        marginBottom: '1cm',
        backgroundColor: '#f8fafc'
      }}>
        <h3 style={{ fontSize: '14px', fontWeight: 'bold', margin: '0 0 0.5cm 0', color: '#1e40af' }}>
          Ringkasan Saldo
        </h3>
        <table style={{ width: '100%', fontSize: '11px' }}>
          <tbody>
            <tr>
              <td style={{ padding: '0.2cm 0', fontWeight: 'bold', width: '40%' }}>Total Setoran</td>
              <td style={{ padding: '0.2cm 0', textAlign: 'right', color: '#16a34a' }}>
                Rp {depositTransactions.reduce((sum, s) => sum + s.nominal, 0).toLocaleString('id-ID')}
              </td>
            </tr>
            <tr>
              <td style={{ padding: '0.2cm 0', fontWeight: 'bold' }}>Total Penarikan</td>
              <td style={{ padding: '0.2cm 0', textAlign: 'right', color: '#dc2626' }}>
                Rp {withdrawTransactions.reduce((sum, s) => sum + s.nominal, 0).toLocaleString('id-ID')}
              </td>
            </tr>
            <tr style={{ borderTop: '2px solid #1e40af' }}>
              <td style={{ padding: '0.3cm 0 0 0', fontWeight: 'bold', fontSize: '13px', color: '#1e40af' }}>Saldo Akhir</td>
              <td style={{ padding: '0.3cm 0 0 0', textAlign: 'right', fontWeight: 'bold', fontSize: '13px', color: '#1e40af' }}>
                Rp {totalBalance.toLocaleString('id-ID')}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* TANDA TANGAN */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2cm', marginTop: '1.5cm' }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '11px', margin: '0 0 1.5cm 0' }}>Petugas</p>
          <div style={{ borderBottom: '1px solid #000', marginBottom: '0.3cm' }}></div>
          <p style={{ fontSize: '10px', margin: 0 }}>(_________________)</p>
        </div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '11px', margin: '0 0 1.5cm 0' }}>Siswa</p>
          <div style={{ borderBottom: '1px solid #000', marginBottom: '0.3cm' }}></div>
          <p style={{ fontSize: '10px', margin: 0 }}>(_________________)</p>
        </div>
      </div>
    </div>
  );
});

SavingsBookTemplate.displayName = 'SavingsBookTemplate';

export default SavingsBookTemplate;

export const printSavingsBook = async (studentData, classData, transactions, schoolName = 'SMP ADZ DZAKIRIN', academicYear = null) => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 10;
  
  // Header dengan border biru
  doc.setDrawColor(30, 64, 175);
  doc.setLineWidth(1);
  doc.line(margin, 18, pageWidth - margin, 18);
  
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 64, 175);
  doc.text('BUKU TABUNGAN SISWA', pageWidth / 2, 14, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(102, 102, 102);
  doc.text(schoolName, pageWidth / 2, 22, { align: 'center' });
  
  // Box Info Siswa dengan background
  const boxY = 28;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(30, 64, 175);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, boxY, pageWidth - 2 * margin, 28, 2, 2, 'FD');
  
  doc.setFontSize(9);
  doc.setTextColor(0, 0, 0);
  doc.setFont('helvetica', 'bold');
  doc.text('Nama', margin + 5, boxY + 6);
  doc.text('NIS', margin + 5, boxY + 12);
  doc.text('Kelas', margin + 5, boxY + 18);
  doc.text('Tahun Ajaran', margin + 5, boxY + 24);
  
  doc.setFont('helvetica', 'normal');
  doc.text(`: ${studentData?.nama || '-'}`, margin + 35, boxY + 6);
  doc.text(`: ${studentData?.nis || '-'}`, margin + 35, boxY + 12);
  doc.text(`: ${classData || '-'}`, margin + 35, boxY + 18);
  doc.text(`: ${academicYear || `${new Date().getFullYear()}/${new Date().getFullYear() + 1}`}`, margin + 35, boxY + 24);
  
  // Judul Riwayat Transaksi
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 64, 175);
  doc.text('Riwayat Transaksi', margin, 65);
  
  // Calculate totals
  const depositTransactions = transactions.filter(t => t.jenis_transaksi === 'Setor');
  const withdrawTransactions = transactions.filter(t => t.jenis_transaksi === 'Tarik');
  const totalDeposit = depositTransactions.reduce((sum, t) => sum + (t.nominal || 0), 0);
  const totalWithdraw = withdrawTransactions.reduce((sum, t) => sum + (t.nominal || 0), 0);
  const balance = transactions.length > 0 ? transactions[0].saldo : 0;
  
  // Transactions table
  const tableData = transactions.slice(0, 20).reverse().map((t, index) => [
    index + 1,
    t.tanggal || '-',
    t.jenis_transaksi,
    `Rp ${(t.nominal || 0).toLocaleString('id-ID')}`,
    `Rp ${(t.saldo || 0).toLocaleString('id-ID')}`,
    t.keterangan || '-'
  ]);
  
  doc.autoTable({
    startY: 70,
    head: [['No', 'Tanggal', 'Jenis', 'Nominal', 'Saldo', 'Keterangan']],
    body: tableData,
    styles: { 
      fontSize: 8,
      cellPadding: 2.5,
      lineColor: [209, 213, 219],
      lineWidth: 0.1
    },
    headStyles: { 
      fillColor: [241, 245, 249],
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      halign: 'center'
    },
    bodyStyles: {
      textColor: [0, 0, 0]
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 25, halign: 'center' },
      2: { cellWidth: 20, halign: 'center' },
      3: { cellWidth: 28, halign: 'right' },
      4: { cellWidth: 28, halign: 'right', fontStyle: 'bold' },
      5: { cellWidth: 'auto' }
    },
    didParseCell: function(data) {
      if (data.column.index === 2 && data.section === 'body') {
        if (data.cell.raw === 'Setor') {
          data.cell.styles.textColor = [22, 163, 74];
          data.cell.styles.fontStyle = 'bold';
        } else if (data.cell.raw === 'Tarik') {
          data.cell.styles.textColor = [220, 38, 38];
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
    margin: { left: margin, right: margin }
  });
  
  // Box Ringkasan dengan background
  const finalY = doc.lastAutoTable.finalY + 10;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(30, 64, 175);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, finalY, pageWidth - 2 * margin, 28, 2, 2, 'FD');
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 64, 175);
  doc.text('Ringkasan Saldo', margin + 5, finalY + 6);
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text('Total Setoran', margin + 5, finalY + 13);
  doc.text('Total Penarikan', margin + 5, finalY + 19);
  
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(22, 163, 74);
  doc.text(`Rp ${totalDeposit.toLocaleString('id-ID')}`, pageWidth - margin - 5, finalY + 13, { align: 'right' });
  
  doc.setTextColor(220, 38, 38);
  doc.text(`Rp ${totalWithdraw.toLocaleString('id-ID')}`, pageWidth - margin - 5, finalY + 19, { align: 'right' });
  
  // Separator line
  doc.setDrawColor(30, 64, 175);
  doc.setLineWidth(0.5);
  doc.line(margin + 5, finalY + 21, pageWidth - margin - 5, finalY + 21);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 64, 175);
  doc.text('Saldo Akhir', margin + 5, finalY + 26);
  doc.text(`Rp ${balance.toLocaleString('id-ID')}`, pageWidth - margin - 5, finalY + 26, { align: 'right' });
  
  // Signatures
  const signatureY = finalY + 45;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(0, 0, 0);
  
  const col1X = pageWidth / 4;
  const col2X = (pageWidth / 4) * 3;
  
  doc.text('Petugas', col1X, signatureY, { align: 'center' });
  doc.text('Siswa', col2X, signatureY, { align: 'center' });
  
  doc.setFontSize(8);
  doc.text('(_________________)', col1X, signatureY + 20, { align: 'center' });
  doc.text('(_________________)', col2X, signatureY + 20, { align: 'center' });
  
  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(102, 102, 102);
    doc.text(
      `Dicetak pada: ${new Date().toLocaleDateString('id-ID')} | Halaman ${i} dari ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }
  
  doc.save(`Buku_Tabungan_${studentData?.nama || 'Siswa'}_${new Date().toLocaleDateString('id-ID')}.pdf`);
};