import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { eachDayOfInterval, parseISO, format } from 'date-fns';

/**
 * Returns a Set of holiday date strings (yyyy-MM-dd) for a given month (yyyy-MM)
 * based on:
 * 1. Selected weekly off-days (e.g. ['Minggu', 'Sabtu'])
 * 2. AcademicCalendar events with kategori 'Libur' or 'Hari Besar'
 */
const DAY_MAP = {
  'Minggu': 0,
  'Senin': 1,
  'Selasa': 2,
  'Rabu': 3,
  'Kamis': 4,
  'Jumat': 5,
  'Sabtu': 6,
};

export default function useHolidayDates(selectedMonth, offDays = []) {
  const { data: calendarEvents = [] } = useQuery({
    queryKey: ['academicCalendar'],
    queryFn: () => base44.entities.AcademicCalendar.list(),
  });

  if (!selectedMonth) return new Set();

  const monthStart = parseISO(selectedMonth + '-01');
  const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const holidays = new Set();

  // 1. Weekly off-days
  const offDayNumbers = offDays.map(d => DAY_MAP[d]).filter(n => n !== undefined);
  days.forEach(day => {
    if (offDayNumbers.includes(day.getDay())) {
      holidays.add(format(day, 'yyyy-MM-dd'));
    }
  });

  // 2. Academic calendar: Libur & Hari Besar
  calendarEvents
    .filter(e => e.kategori === 'Libur' || e.kategori === 'Hari Besar')
    .forEach(event => {
      if (!event.tanggal_mulai) return;
      const start = parseISO(event.tanggal_mulai);
      const end = event.tanggal_selesai ? parseISO(event.tanggal_selesai) : start;
      try {
        eachDayOfInterval({ start, end }).forEach(day => {
          const str = format(day, 'yyyy-MM-dd');
          // only mark days within current month
          if (str >= format(monthStart, 'yyyy-MM-dd') && str <= format(monthEnd, 'yyyy-MM-dd')) {
            holidays.add(str);
          }
        });
      } catch {}
    });

  return holidays;
}