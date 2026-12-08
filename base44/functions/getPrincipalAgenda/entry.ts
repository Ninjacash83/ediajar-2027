import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    let accessToken;
    try {
      const conn = await base44.asServiceRole.connectors.getConnection('googlecalendar');
      accessToken = conn.accessToken;
    } catch {
      return Response.json({
        connected: false,
        events: [],
        message: 'Google Calendar belum terhubung. Hubungi admin untuk menghubungkan kalender.'
      });
    }

    const body = await req.json().catch(() => ({}));
    const maxResults = body.max_results || 50;

    const now = new Date();
    const timeMin = now.toISOString();
    const timeMax = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000).toISOString();

    const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${timeMin}&timeMax=${timeMax}&maxResults=${maxResults}&singleEvents=true&orderBy=startTime`;

    const response = await fetch(url, {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });

    if (!response.ok) {
      return Response.json({
        connected: true,
        events: [],
        error: `Google API error: ${response.status}`
      }, { status: 500 });
    }

    const data = await response.json();
    const events = (data.items || []).map(item => ({
      id: item.id,
      title: item.summary || '(Tanpa Judul)',
      start: item.start?.dateTime || item.start?.date,
      end: item.end?.dateTime || item.end?.date,
      location: item.location || '',
      description: item.description || '',
      all_day: !item.start?.dateTime
    }));

    return Response.json({ connected: true, events });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}