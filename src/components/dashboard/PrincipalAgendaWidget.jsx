import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Clock, CalendarDays, ArrowRight, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format, parseISO, startOfDay } from 'date-fns';
import { id } from 'date-fns/locale';

const toDateTime = (tanggal, jam) => (tanggal ? `${tanggal}T${jam || '00:00'}:00` : null);

export default function PrincipalAgendaWidget() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [googleConnected, setGoogleConnected] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [manualRes, googleRes] = await Promise.allSettled([
        base44.entities.PrincipalAgendaItem.list('-tanggal', 100),
        base44.functions.invoke('getPrincipalAgenda', { max_results: 20 }),
      ]);
      if (!mounted) return;

      const manualItems = manualRes.status === 'fulfilled' ? (manualRes.value || []) : [];
      const google = googleRes.status === 'fulfilled' ? (googleRes.value || {}) : {};
      setGoogleConnected(google.connected !== false);

      const manual = manualItems.map(item => ({
        id: `manual-${item.id}`,
        source: 'manual',
        title: item.judul,
        start: toDateTime(item.tanggal, item.jam_mulai),
        all_day: !item.jam_mulai,
        location: item.lokasi || '',
      }));

      const fromGoogle = (google.events || []).map(e => ({
        id: `google-${e.id}`,
        source: 'google_calendar',
        title: e.title,
        start: e.start,
        all_day: !!e.all_day,
        location: e.location || '',
      }));

      const today = startOfDay(new Date());
      const upcoming = [...manual, ...fromGoogle]
        .filter(e => {
          if (!e.start) return false;
          try { return new Date(e.start) >= today; } catch { return false; }
        })
        .sort((a, b) => new Date(a.start) - new Date(b.start))
        .slice(0, 4);

      setEvents(upcoming);
      setLoading(false);
    })();
    return () => { mounted = false; };
  }, []);

  return (
    <Card className="mb-8 border-teal-200 rounded-2xl">
      <CardContent className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center">
              <CalendarDays className="w-5 h-5 text-teal-600" />
            </div>
            <h2 className="text-lg font-bold text-gray-800">Ringkasan Agenda Kepala Sekolah</h2>
            <Badge className={googleConnected ? 'bg-blue-100 text-blue-700 text-xs' : 'bg-gray-100 text-gray-600 text-xs'}>
              <Globe className="w-3 h-3 mr-1" />
              {googleConnected ? 'Google Calendar aktif' : 'Google Calendar offline'}
            </Badge>
          </div>
          <Link
            to={createPageUrl('PrincipalAgenda')}
            className="text-sm text-teal-600 hover:text-teal-800 font-medium flex items-center gap-1"
          >
            Lihat Semua Agenda <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="w-6 h-6 border-3 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
          </div>
        )}

        {!loading && events.length === 0 && (
          <div className="text-center py-6 text-gray-400">
            <Calendar className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">Tidak ada agenda mendatang</p>
            <p className="text-xs mt-1">Tambahkan agenda manual atau sinkronkan Google Calendar</p>
          </div>
        )}

        {!loading && events.length > 0 && (
          <div className="space-y-3">
            {events.map((event, idx) => {
              const time = event.all_day ? null : (() => {
                try { return format(parseISO(event.start), 'HH:mm'); } catch { return null; }
              })();
              const isManual = event.source === 'manual';
              return (
                <div key={event.id || idx} className="flex items-start gap-3 p-3 bg-teal-50/50 rounded-lg border border-teal-100">
                  <div className="flex-shrink-0 w-12 h-12 bg-white rounded-lg flex flex-col items-center justify-center border border-teal-200">
                    <span className="text-[10px] text-teal-600 font-medium uppercase">
                      {(() => { try { return format(parseISO(event.start), 'EEE', { locale: id }); } catch { return ''; } })()}
                    </span>
                    <span className="text-base font-bold text-teal-700">
                      {(() => { try { return format(parseISO(event.start), 'dd'); } catch { return '-'; } })()}
                    </span>
                    <span className="text-[10px] text-teal-500">
                      {(() => { try { return format(parseISO(event.start), 'MMM', { locale: id }); } catch { return ''; } })()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm text-gray-800 truncate">{event.title}</h3>
                      <Badge className={isManual ? 'bg-emerald-100 text-emerald-700 text-[10px] px-1.5 py-0' : 'bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0'}>
                        {isManual ? 'Manual' : 'Google'}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mt-1">
                      {time && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{time}</span>}
                      {event.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{event.location}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}