import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DATA_DIR = path.resolve(process.cwd(), 'local-data');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function sanitizeEntityName(name) {
  return String(name || '').replace(/[^a-zA-Z0-9_-]/g, '');
}

function getEntityFile(entityName) {
  ensureDataDir();
  return path.join(DATA_DIR, `${sanitizeEntityName(entityName)}.json`);
}

function readEntityRecords(entityName) {
  const file = getEntityFile(entityName);
  if (!fs.existsSync(file)) return [];
  try {
    const raw = fs.readFileSync(file, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeEntityRecords(entityName, records) {
  const file = getEntityFile(entityName);
  fs.writeFileSync(file, JSON.stringify(records, null, 2), 'utf8');
}

function matchesQuery(record, query) {
  if (!query || typeof query !== 'object' || Object.keys(query).length === 0) {
    return true;
  }
  for (const [key, condition] of Object.entries(query)) {
    if (key === '$or' && Array.isArray(condition)) {
      if (!condition.some((sub) => matchesQuery(record, sub))) return false;
      continue;
    }
    if (key === '$and' && Array.isArray(condition)) {
      if (!condition.every((sub) => matchesQuery(record, sub))) return false;
      continue;
    }
    const val = record?.[key];
    if (condition !== null && typeof condition === 'object' && !Array.isArray(condition)) {
      for (const [op, target] of Object.entries(condition)) {
        if (op === '$eq' && val !== target) return false;
        if (op === '$ne' && val === target) return false;
        if (op === '$in' && (!Array.isArray(target) || !target.includes(val))) return false;
        if (op === '$nin' && Array.isArray(target) && target.includes(val)) return false;
        if (op === '$gt' && !(val > target)) return false;
        if (op === '$gte' && !(val >= target)) return false;
        if (op === '$lt' && !(val < target)) return false;
        if (op === '$lte' && !(val <= target)) return false;
        if (op === '$exists') {
          const exists = val !== undefined && val !== null;
          if (Boolean(target) !== exists) return false;
        }
        if (op === '$regex') {
          const re = new RegExp(target, condition.$options || 'i');
          if (!re.test(String(val ?? ''))) return false;
        }
      }
    } else if (val !== condition) {
      return false;
    }
  }
  return true;
}

function applySort(records, sortParam) {
  if (!sortParam) return records;
  const desc = sortParam.startsWith('-');
  const field = desc ? sortParam.slice(1) : sortParam;
  return [...records].sort((a, b) => {
    const va = a?.[field] ?? '';
    const vb = b?.[field] ?? '';
    if (va < vb) return desc ? 1 : -1;
    if (va > vb) return desc ? -1 : 1;
    return 0;
  });
}

function applyFields(records, fieldsParam) {
  if (!fieldsParam) return records;
  const fields = fieldsParam.split(',').map((f) => f.trim()).filter(Boolean);
  if (fields.length === 0) return records;
  return records.map((rec) => {
    const out = { id: rec.id };
    for (const f of fields) {
      if (f in rec) out[f] = rec[f];
    }
    return out;
  });
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) return resolve(null);
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function newRecord(data) {
  const now = new Date().toISOString();
  const base = data && typeof data === 'object' ? data : {};
  return {
    ...base,
    id: base.id || crypto.randomUUID(),
    created_date: base.created_date || now,
    updated_date: now,
  };
}

function sanitizeEditorialHtml(rawHtml) {
  let html = String(rawHtml || '');
  // Strip dangerous tags and their inner contents
  html = html.replace(/<\s*(script|style|iframe|object|embed|form|input|button|textarea|select|meta|link)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  html = html.replace(/<\s*(script|style|iframe|object|embed|input|meta|link)[^>]*\/?>/gi, '');
  // Strip inline event handlers (onclick, onerror, onload, etc.)
  html = html.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  // Neutralize javascript: and data: URLs in href/src
  html = html.replace(/(href|src)\s*=\s*(['"])\s*(?:javascript|vbscript|data):[^'"]*\2/gi, '$1=$2#$2');
  // Strip inline style attributes from pasted Word/Excel tables
  html = html.replace(/<(table|thead|tbody|tr|th|td)\b[^>]*>/gi, (match, tag) => {
    const t = tag.toLowerCase();
    if (t === 'table') return '<table class="w-full border-collapse border border-slate-200 text-sm my-3">';
    if (t === 'th') return '<th class="border border-slate-200 bg-slate-50 px-3 py-2 text-left font-semibold">';
    if (t === 'td') return '<td class="border border-slate-200 px-3 py-2">';
    return `<${t}>`;
  });
  return html.trim();
}

export default function localBase44ApiPlugin() {
  return {
    name: 'local-base44-api',
    configureServer(server) {
      // Only activate local JSON backend if no external Base44 backend URL is configured
      if (process.env.VITE_BASE44_APP_BASE_URL) {
        return;
      }

      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) {
          return next();
        }

        try {
          const url = new URL(req.url, 'http://localhost');
          const pathname = url.pathname;
          const method = (req.method || 'GET').toUpperCase();

          // 1. Public app settings endpoint used by AuthContext
          const publicSettingsMatch = pathname.match(/^\/api\/apps\/public\/prod\/public-settings\/by-id\/([^/]+)$/);
          if (publicSettingsMatch && method === 'GET') {
            return sendJson(res, 200, {
              id: decodeURIComponent(publicSettingsMatch[1]),
              public_settings: {},
            });
          }

          // 2. App logs / analytics no-op endpoints
          if (/^\/api\/apps\/[^/]+\/(logs|analytics)/.test(pathname)) {
            return sendJson(res, 200, { ok: true });
          }

          // 2.5 Server-side HTML sanitizer for e-Humas Editorial Workflow
          if (pathname === '/api/ehumas/sanitize-html' && method === 'POST') {
            const body = await readJsonBody(req);
            const sanitizedHtml = sanitizeEditorialHtml(body?.html || '');
            return sendJson(res, 200, {
              sanitizedHtml,
              sanitizedByServer: true,
              timestamp: new Date().toISOString(),
            });
          }

          // 3. Entity endpoints: /api/apps/:appId/entities/:entityName[/...]
          const entityMatch = pathname.match(/^\/api\/apps\/[^/]+\/entities\/([^/]+)(?:\/(.*))?$/);
          if (!entityMatch) {
            return next();
          }

          const entityName = sanitizeEntityName(decodeURIComponent(entityMatch[1]));
          const subPath = entityMatch[2] ? decodeURIComponent(entityMatch[2]) : '';

          if (!entityName) {
            return sendJson(res, 400, { message: 'Invalid entity name' });
          }

          // GET /entities/:entity/count
          if (method === 'GET' && subPath === 'count') {
            let records = readEntityRecords(entityName);
            const qParam = url.searchParams.get('q');
            if (qParam) {
              const query = JSON.parse(qParam);
              records = records.filter((r) => matchesQuery(r, query));
            }
            return sendJson(res, 200, { count: records.length });
          }

          // GET /entities/:entity/v2/list
          if (method === 'GET' && subPath === 'v2/list') {
            let records = readEntityRecords(entityName);
            const qParam = url.searchParams.get('q');
            if (qParam) {
              const query = JSON.parse(qParam);
              records = records.filter((r) => matchesQuery(r, query));
            }
            const distinct = url.searchParams.get('distinct');
            if (distinct) {
              const values = [...new Set(records.map((r) => r?.[distinct]).filter((v) => v !== undefined))];
              return sendJson(res, 200, { items: values, next_cursor: null });
            }
            records = applySort(records, url.searchParams.get('sort'));
            const limit = parseInt(url.searchParams.get('limit') || '100', 10);
            const sliced = records.slice(0, Number.isFinite(limit) ? limit : 100);
            const projected = applyFields(sliced, url.searchParams.get('fields'));
            return sendJson(res, 200, { items: projected, next_cursor: null });
          }

          // GET /entities/:entity (list / filter)
          if (method === 'GET' && !subPath) {
            let records = readEntityRecords(entityName);
            const qParam = url.searchParams.get('q');
            if (qParam) {
              const query = JSON.parse(qParam);
              records = records.filter((r) => matchesQuery(r, query));
            }
            records = applySort(records, url.searchParams.get('sort'));
            const skip = parseInt(url.searchParams.get('skip') || '0', 10);
            const limitParam = url.searchParams.get('limit');
            if (Number.isFinite(skip) && skip > 0) {
              records = records.slice(skip);
            }
            if (limitParam !== null) {
              const limit = parseInt(limitParam, 10);
              if (Number.isFinite(limit)) records = records.slice(0, limit);
            }
            records = applyFields(records, url.searchParams.get('fields'));
            return sendJson(res, 200, records);
          }

          // GET /entities/:entity/:id
          if (method === 'GET' && subPath) {
            const records = readEntityRecords(entityName);
            const found = records.find((r) => String(r.id) === String(subPath));
            if (!found) return sendJson(res, 404, { message: 'Record not found' });
            return sendJson(res, 200, found);
          }

          // POST /entities/:entity/bulk
          if (method === 'POST' && subPath === 'bulk') {
            const body = await readJsonBody(req);
            const items = Array.isArray(body) ? body : [];
            const records = readEntityRecords(entityName);
            const created = items.map((item) => newRecord(item));
            records.push(...created);
            writeEntityRecords(entityName, records);
            return sendJson(res, 201, created);
          }

          // POST /entities/:entity/upsert
          if (method === 'POST' && subPath === 'upsert') {
            const body = await readJsonBody(req);
            const items = Array.isArray(body?.records) ? body.records : [];
            const keyField = body?.key;
            const records = readEntityRecords(entityName);
            const now = new Date().toISOString();
            const result = [];
            for (const item of items) {
              const idx = keyField ? records.findIndex((r) => r?.[keyField] === item?.[keyField]) : -1;
              if (idx >= 0) {
                records[idx] = { ...records[idx], ...item, id: records[idx].id, updated_date: now };
                result.push(records[idx]);
              } else {
                const rec = newRecord(item);
                records.push(rec);
                result.push(rec);
              }
            }
            writeEntityRecords(entityName, records);
            return sendJson(res, 200, result);
          }

          // POST /entities/:entity (create)
          if (method === 'POST' && !subPath) {
            const body = await readJsonBody(req);
            const records = readEntityRecords(entityName);
            const created = newRecord(body);
            records.push(created);
            writeEntityRecords(entityName, records);
            return sendJson(res, 201, created);
          }

          // PUT /entities/:entity/bulk
          if (method === 'PUT' && subPath === 'bulk') {
            const body = await readJsonBody(req);
            const items = Array.isArray(body) ? body : [];
            const records = readEntityRecords(entityName);
            const now = new Date().toISOString();
            const updated = [];
            for (const item of items) {
              const idx = records.findIndex((r) => String(r.id) === String(item?.id));
              if (idx >= 0) {
                records[idx] = { ...records[idx], ...item, id: records[idx].id, updated_date: now };
                updated.push(records[idx]);
              }
            }
            writeEntityRecords(entityName, records);
            return sendJson(res, 200, updated);
          }

          // PUT /entities/:entity/:id (update)
          if (method === 'PUT' && subPath) {
            const body = await readJsonBody(req);
            const records = readEntityRecords(entityName);
            const idx = records.findIndex((r) => String(r.id) === String(subPath));
            if (idx < 0) return sendJson(res, 404, { message: 'Record not found' });
            records[idx] = {
              ...records[idx],
              ...(body && typeof body === 'object' ? body : {}),
              id: records[idx].id,
              updated_date: new Date().toISOString(),
            };
            writeEntityRecords(entityName, records);
            return sendJson(res, 200, records[idx]);
          }

          // PATCH /entities/:entity/update-many
          if (method === 'PATCH' && subPath === 'update-many') {
            const body = await readJsonBody(req);
            const query = body?.query || {};
            const updatePayload = body?.data?.$set || body?.data || {};
            const records = readEntityRecords(entityName);
            const now = new Date().toISOString();
            let modifiedCount = 0;
            for (let i = 0; i < records.length; i++) {
              if (matchesQuery(records[i], query)) {
                records[i] = { ...records[i], ...updatePayload, id: records[i].id, updated_date: now };
                modifiedCount++;
              }
            }
            writeEntityRecords(entityName, records);
            return sendJson(res, 200, { modified_count: modifiedCount });
          }

          // DELETE /entities/:entity (deleteMany)
          if (method === 'DELETE' && !subPath) {
            const query = await readJsonBody(req);
            const records = readEntityRecords(entityName);
            const remaining = records.filter((r) => !matchesQuery(r, query || {}));
            const deletedCount = records.length - remaining.length;
            writeEntityRecords(entityName, remaining);
            return sendJson(res, 200, { deleted_count: deletedCount, has_more: false });
          }

          // DELETE /entities/:entity/:id
          if (method === 'DELETE' && subPath) {
            const records = readEntityRecords(entityName);
            const remaining = records.filter((r) => String(r.id) !== String(subPath));
            if (remaining.length === records.length) {
              return sendJson(res, 404, { message: 'Record not found' });
            }
            writeEntityRecords(entityName, remaining);
            return sendJson(res, 200, { deleted: true, id: subPath });
          }

          return next();
        } catch (err) {
          console.error('[local-base44-api] Error:', err);
          return sendJson(res, 500, { message: err?.message || 'Internal local API error' });
        }
      });
    },
  };
}
