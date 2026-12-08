import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { format, isSameDay, parseISO, eachDayOfInterval } from 'date-fns';
import { id } from 'date-fns/locale';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

function CalendarDialog({ showCalendar, setShowCalendar, calendarDate, prevMonth, nextMonth, getDaysInMonth, getEventsForDate, selectedDate, setSelectedDate, selectedEvents, eventMap }) {
  return (
    <Dialog open={showCalendar} onOpenChange={setShowCalendar}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-emerald-600" />
            Kalender Pendidikan
          </DialogTitle>
        </DialogHeader>
        <div className="flex items-center justify-between mb-3">
          <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="font-semibold text-gray-800 capitalize">
            {format(calendarDate, 'MMMM yyyy', { locale: id })}
          </span>
          <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
        <div className="grid grid-cols-7 mb-1">
          {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map(day => (
            <div key={day} className="text-center text-xs font-semibold text-gray-500 py-1">{day}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-0.5">
          {getDaysInMonth().map((day, idx) => {
            if (!day) return <div key={`empty-${idx}`} />;
            const events = getEventsForDate(day);
            const isToday = isSameDay(day, new Date());
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isSunday = day.getDay() === 0;
            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelectedDate(isSelected ? null : day)}
                className={`relative flex flex-col items-center justify-start p-1 rounded-lg min-h-[42px] transition-all
                  ${isToday ? 'bg-blue-600 text-white font-bold' : ''}
                  ${isSelected && !isToday ? 'bg-blue-100 text-blue-800 font-semibold' : ''}
                  ${!isToday && !isSelected ? 'hover:bg-gray-100' : ''}
                  ${isSunday && !isToday ? 'text-red-500' : ''}
                `}
              >
                <span className="text-xs">{day.getDate()}</span>
                {events.length > 0 && (
                  <div className="flex gap-0.5 mt-0.5 flex-wrap justify-center">
                    {[...new Set(events.map(e => e.kategori))].slice(0, 3).map(kategori => (
                      <span key={kategori} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: categoryColors[kategori]?.dot || '#6b7280' }} />
                    ))}
                  </div>
                )}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t">
          {Object.entries(categoryColors).map(([label, color]) => (
            <div key={label} className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color.dot }} />
              <span className="text-xs text-gray-600">{label}</span>
            </div>
          ))}
        </div>
        {selectedDate && (
          <div className="mt-3 pt-3 border-t">
            <p className="text-sm font-semibold text-gray-700 mb-2 capitalize">
              {format(selectedDate, 'EEEE, dd MMMM yyyy', { locale: id })}
            </p>
            {selectedEvents.length === 0 ? (
              <p className="text-sm text-gray-500">Tidak ada kegiatan</p>
            ) : (
              <div className="space-y-2">
                {selectedEvents.map(event => {
                  const color = categoryColors[event.kategori] || categoryColors['Lainnya'];
                  return (
                    <div key={event.id} className={`rounded-lg p-2 ${color.light} border ${color.border}`}>
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-medium ${color.text}`}>{event.judul_kegiatan}</span>
                        <Badge className={`text-xs ${color.bg} text-white border-0`}>{event.kategori}</Badge>
                      </div>
                      {event.keterangan && <p className="text-xs text-gray-600 mt-1">{event.keterangan}</p>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

const categoryColors = {
  'Libur': { bg: 'bg-red-500', light: 'bg-red-100', text: 'text-red-700', border: 'border-red-300', dot: '#ef4444' },
  'Ujian': { bg: 'bg-blue-500', light: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300', dot: '#3b82f6' },
  'Kegiatan Sekolah': { bg: 'bg-green-500', light: 'bg-green-100', text: 'text-green-700', border: 'border-green-300', dot: '#22c55e' },
  'Hari Besar': { bg: 'bg-amber-500', light: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-300', dot: '#f59e0b' },
  'Lainnya': { bg: 'bg-purple-500', light: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-300', dot: '#a855f7' },
};

export default function DigitalClockCalendar({ compact = false }) {
  const [time, setTime] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { data: academicEvents = [] } = useQuery({
    queryKey: ['academicCalendar'],
    queryFn: () => base44.entities.AcademicCalendar.list(),
  });

  // Get all dates that have events
  const getEventDatesInMonth = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const eventMap = {};

    academicEvents.forEach(event => {
      const start = parseISO(event.tanggal_mulai);
      const end = parseISO(event.tanggal_selesai);
      const days = eachDayOfInterval({ start, end });
      days.forEach(day => {
        if (day.getFullYear() === year && day.getMonth() === month) {
          const key = format(day, 'yyyy-MM-dd');
          if (!eventMap[key]) eventMap[key] = [];
          eventMap[key].push(event);
        }
      });
    });

    return eventMap;
  };

  const eventMap = getEventDatesInMonth();

  const getEventsForDate = (date) => {
    const key = format(date, 'yyyy-MM-dd');
    return eventMap[key] || [];
  };

  const getDaysInMonth = () => {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
    return days;
  };

  const prevMonth = () => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1));
  const nextMonth = () => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1));

  const hours = format(time, 'HH');
  const minutes = format(time, 'mm');
  const seconds = format(time, 'ss');
  const dateStr = format(time, 'EEEE, dd MMM yyyy', { locale: id });

  const selectedEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  if (compact) {
    return (
      <>
        {/* Compact inline: clock + calendar icon button */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 font-mono px-3 rounded-lg bg-slate-100 border border-slate-200 h-12 lg:h-14">
            <span className="text-2xl lg:text-3xl font-bold tabular-nums text-gray-800">{hours}</span>
            <span className="text-xl lg:text-2xl font-bold text-gray-400">:</span>
            <span className="text-2xl lg:text-3xl font-bold tabular-nums text-gray-800">{minutes}</span>
            <span className="text-xl lg:text-2xl font-bold text-gray-400">:</span>
            <span className="text-lg lg:text-2xl font-semibold tabular-nums text-gray-500">{seconds}</span>
          </div>
          <button
            onClick={() => setShowCalendar(true)}
            className="flex items-center justify-center px-3 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 transition-colors h-12 lg:h-14"
            title="Buka Kalender Pendidikan"
          >
            <CalendarDays className="w-6 h-6 lg:w-7 lg:h-7" />
          </button>
        </div>

        {/* Calendar Dialog (shared) */}
        <CalendarDialog
          showCalendar={showCalendar}
          setShowCalendar={setShowCalendar}
          calendarDate={calendarDate}
          prevMonth={prevMonth}
          nextMonth={nextMonth}
          getDaysInMonth={getDaysInMonth}
          getEventsForDate={getEventsForDate}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          selectedEvents={selectedEvents}
          eventMap={eventMap}
        />
      </>
    );
  }

  return (
    <>
      {/* Widget Row */}
      <div className="flex flex-col sm:flex-row gap-3 w-full">
        {/* Digital Clock */}
        <div className="flex-1 bg-gradient-to-br from-slate-800 to-blue-900 rounded-2xl p-4 text-white shadow-lg flex flex-col items-center justify-center">
          <div className="flex items-baseline gap-1 font-mono">
            <span className="text-4xl font-bold tabular-nums tracking-widest">{hours}</span>
            <span className="text-3xl font-bold text-blue-300 animate-pulse">:</span>
            <span className="text-4xl font-bold tabular-nums tracking-widest">{minutes}</span>
            <span className="text-2xl font-bold text-blue-300 animate-pulse">:</span>
            <span className="text-2xl font-semibold tabular-nums text-blue-300">{seconds}</span>
          </div>
          <p className="text-xs text-blue-200 mt-1 capitalize text-center">{dateStr}</p>
        </div>

        {/* Calendar Card (clickable) */}
        <div
          className="flex-1 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-4 text-white shadow-lg cursor-pointer hover:from-emerald-600 hover:to-teal-700 transition-all duration-200 flex flex-col items-center justify-center group"
          onClick={() => setShowCalendar(true)}
        >
          <CalendarDays className="w-8 h-8 mb-2 group-hover:scale-110 transition-transform" />
          <p className="text-2xl font-bold">{format(time, 'dd')}</p>
          <p className="text-sm font-medium opacity-90">{format(time, 'MMMM yyyy', { locale: id })}</p>
          <p className="text-xs opacity-75 mt-1">Klik untuk buka kalender</p>
        </div>
      </div>

      <CalendarDialog
        showCalendar={showCalendar}
        setShowCalendar={setShowCalendar}
        calendarDate={calendarDate}
        prevMonth={prevMonth}
        nextMonth={nextMonth}
        getDaysInMonth={getDaysInMonth}
        getEventsForDate={getEventsForDate}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        selectedEvents={selectedEvents}
        eventMap={eventMap}
      />
    </>
  );
}