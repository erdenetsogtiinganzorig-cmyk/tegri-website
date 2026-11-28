/**
 * TEGRI MOTORS — Тэгри блог (Blog.gs)
 * CRM-ийн "Блог" табаас мэдээ нэмж засна. Вэбсайт ?api=site холбоосоор (posts) уншина.
 * "Блог" хуудас анх мэдээ хадгалахад автоматаар үүснэ.
 */

const SHEET_POSTS = 'Блог';
const POST_FIELDS = ['id', 'date', 'title', 'body', 'cover', 'gallery', 'visible', 'updated', 'updatedBy'];
const POST_HEADERS = ['ID', 'Огноо', 'Гарчиг', 'Нийтлэл', 'Нүүр зураг', 'Нэмэлт зураг (JSON)', 'Сайтад харуулах', 'Шинэчилсэн', 'Шинэчилсэн хүн'];

/* ---------- CRM-ээс дуудагдах функцууд ---------- */
function apiSavePost(obj) {
  const me = currentUser_();
  const p = cleanPost_(obj || {});
  if (!p.title) throw new Error('Гарчгийг бичнэ үү.');
  if (!p.body) throw new Error('Нийтлэлийн текстийг бичнэ үү.');
  if (!p.id) p.id = Utilities.formatDate(new Date(), tz_(), 'yyMMdd') + '-' + (slug_(p.title).slice(0, 40) || 'medee');
  p.updated = new Date(); p.updatedBy = me.name;
  postsSheet_();
  upsert_(SHEET_POSTS, POST_FIELDS, p, postToRow_(p));
  clearSiteCache_();
  return readPosts_();
}
function apiDeletePost(id) {
  currentUser_();
  postsSheet_();
  removeRow_(SHEET_POSTS, id);
  clearSiteCache_();
  return readPosts_();
}

/* ---------- Туслах функцууд ---------- */
function postsSheet_() {
  const ss = ss_();
  const sh = ss.getSheetByName(SHEET_POSTS);
  if (sh) return sh;
  const n = ensureSheet_(ss, SHEET_POSTS, POST_HEADERS);
  n.getRange(2, 2, 1000, 1).setNumberFormat('@'); // огноог текстээр (ОООО-СС-ӨӨ)
  n.setColumnWidth(4, 420);
  return n;
}
function readPosts_() {
  if (!ss_().getSheetByName(SHEET_POSTS)) return [];
  return readRows_(SHEET_POSTS, POST_FIELDS).map(r => ({
    id: String(r.id),
    date: r.date instanceof Date ? Utilities.formatDate(r.date, tz_(), 'yyyy-MM-dd') : String(r.date || ''),
    title: String(r.title || ''), body: String(r.body || ''), cover: String(r.cover || ''),
    gallery: parseJson_(r.gallery, []),
    visible: r.visible === true || r.visible === 'TRUE',
    updated: fmt_(r.updated, 'yyyy-MM-dd HH:mm'), updatedBy: String(r.updatedBy || '')
  })).sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.updated).localeCompare(String(a.updated)));
}
function cleanPost_(o) {
  const url = v => { const s = String(v || '').trim(); return /^(https:\/\/|assets\/)/.test(s) ? s.slice(0, 500) : ''; };
  const d = String(o.date || '').trim();
  // Мөр шилжилтийг хадгална; Sheet томьёо болж хувирахаас сэргийлнэ
  let body = String(o.body || '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 20000);
  if (/^[=+\-@]/.test(body)) body = "'" + body;
  return {
    id: slug_(o.id || ''),
    date: /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : Utilities.formatDate(new Date(), tz_(), 'yyyy-MM-dd'),
    title: safe_(o.title, 160), body: body, cover: url(o.cover),
    gallery: (Array.isArray(o.gallery) ? o.gallery : []).slice(0, 20)
      .map(g => ({ label: safe_(g && g.label, 120), url: url(g && g.url) })).filter(g => g.url),
    visible: o.visible !== false, updated: o.updated || '', updatedBy: o.updatedBy || ''
  };
}
function postToRow_(p) {
  return POST_FIELDS.map(f => f === 'gallery' ? JSON.stringify(p.gallery || []) : (p[f] === undefined || p[f] === null ? '' : p[f]));
}
