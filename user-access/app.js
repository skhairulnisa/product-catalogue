/* ReplyBox client user-access form
   Utopia Group (Malaysia)

   WhatsApp number that receives the summary, and the name shown on the review screen.
   Digits only, country code first, no + and no spaces.
   Malaysia: drop the leading 0.  012-345 6789  →  60123456789

   Documented in user-access/README.md
*/
const UTOPIA_WHATSAPP = '60162335366';
const UTOPIA_WHATSAPP_LABEL = 'Alya Husna (Utopia)';

const STORAGE_KEY = 'utopia-replybox-user-access-v2';

const ROLES = [
  { value: 'Agent', ms: 'Ejen' },
  { value: 'Manager', ms: 'Pengurus' },
  { value: 'Admin', ms: 'Admin' },
  { value: 'Viewer', ms: 'Pemerhati' },
];

const SHARED_LOCAL = /^(marketing|admin|info|sales|support|hello|contact|enquiry|enquiries|office|reception|hr|accounts|billing)([._+-].*)?$/i;

const EXAMPLE = {
  company: 'Contoh Sdn Bhd',
  lines: [
    { brand: 'Kedai Bunga Mawar', purpose: 'FLOWER SHOP', phone: '012-000 0001' },
    { brand: 'Mawar Catering', purpose: 'EVENT CATERING', phone: '012-000 0002' },
    { brand: 'Mawar Gifts', purpose: 'GIFT HAMPERS', phone: '012-000 0003' },
    { brand: 'CRM (New Leads)', purpose: 'NEW ENQUIRIES', phone: '012-000 0004' },
    { brand: 'Mawar Events', purpose: 'WEDDINGS AND EVENTS', phone: '012-000 0005' },
    { brand: 'Mawar Delivery', purpose: 'SAME-DAY DELIVERY', phone: '012-000 0006' },
  ],
  users: [
    { name: 'Ali Ahmad', email: 'ali.ahmad@example.com', role: 'Admin', lines: [0, 1, 2, 3, 4, 5] },
    { name: 'Siti Aminah', email: 'siti.aminah@example.com', role: 'Agent', lines: [0, 3] },
    { name: 'Raj Kumar', email: 'raj.kumar@example.com', role: 'Agent', lines: [2, 3] },
    { name: 'Mei Ling', email: 'mei.ling@example.com', role: 'Agent', lines: [1, 3] },
    { name: 'Farah Ismail', email: 'farah.ismail@example.com', role: 'Agent', lines: [3, 4] },
    { name: 'Hafiz Osman', email: 'hafiz.osman@example.com', role: 'Viewer', lines: [3] },
    { name: 'Marketing', email: 'marketing@example.com', role: 'Manager', lines: [0, 1, 2, 3, 4, 5] },
    { name: 'Wei Jian', email: 'wei.jian@example.com', role: 'Manager', lines: [0, 1, 2, 3, 4, 5] },
  ],
};

const MATRIX = [
  ['Conversations', 'Perbualan', [
    ['View assigned chats', 'Lihat chat yang ditugaskan', 'Y', 'Y', 'Y', 'Y'],
    ['View all chats in assigned lines', 'Lihat semua chat pada talian ditetapkan', 'L', 'L', 'Y', 'L'],
    ['Reply to customers', 'Balas pelanggan', 'L', 'L', 'Y', 'N'],
    ['Assign / reassign chats', 'Agih / agih semula chat', 'N', 'L', 'Y', 'N'],
    ['Close / resolve chats', 'Tutup / selesaikan chat', 'L', 'L', 'Y', 'N'],
    ['Add notes / tags', 'Tambah nota / tag', 'L', 'L', 'Y', 'N'],
  ]],
  ['Contacts', 'Kenalan', [
    ['View contacts', 'Lihat kenalan', 'L', 'L', 'Y', 'L'],
    ['Edit contacts', 'Edit kenalan', 'L', 'L', 'Y', 'N'],
    ['Export contacts', 'Eksport kenalan', 'N', 'L', 'Y', 'N'],
    ['Delete contacts', 'Padam kenalan', 'N', 'N', 'Y', 'N'],
  ]],
  ['Broadcasts', 'Siaran', [
    ['Create broadcasts', 'Cipta siaran', 'N', 'L', 'Y', 'N'],
    ['Send / approve broadcasts', 'Hantar / luluskan siaran', 'N', 'L', 'Y', 'N'],
  ]],
  ['Automation', 'Automasi', [
    ['Keyword auto-replies', 'Balasan automatik kata kunci', 'N', 'L', 'Y', 'N'],
    ['Message flows / chatbot', 'Aliran mesej / chatbot', 'N', 'N', 'Y', 'N'],
    ['Away / office-hours message', 'Mesej di luar waktu pejabat', 'N', 'L', 'Y', 'N'],
  ]],
  ['Reports', 'Laporan', [
    ['View own performance', 'Lihat prestasi sendiri', 'Y', 'Y', 'Y', 'Y'],
    ['View team / all reports', 'Lihat laporan pasukan / semua', 'N', 'L', 'Y', 'L'],
    ['Export reports', 'Eksport laporan', 'N', 'L', 'Y', 'N'],
  ]],
  ['Administration', 'Pentadbiran', [
    ['Manage users & roles', 'Urus pengguna & peranan', 'N', 'N', 'Y', 'N'],
    ['Manage WhatsApp lines', 'Urus talian WhatsApp', 'N', 'N', 'Y', 'N'],
    ['Billing / subscription', 'Bil / langganan', 'N', 'N', 'Y', 'N'],
    ['Integrations / settings', 'Integrasi / tetapan', 'N', 'N', 'Y', 'N'],
  ]],
];

const state = {
  company: '',
  contact: '',
  date: '',
  lines: [],
  users: [],
  showingExample: false,
  triedSubmit: false,
};

let seq = 0;
let saveTimer = 0;
let dirty = false;

function uid(prefix) {
  seq += 1;
  return prefix + seq;
}

function todayISO() {
  const d = new Date();
  const z = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

function blankLine() {
  return { id: uid('l'), brand: '', purpose: '', phone: '' };
}

function blankUser() {
  return { id: uid('u'), name: '', email: '', phone: '', department: '', role: '', access: {} };
}

function userIsBlank(u) {
  const filled = [u.name, u.email, u.phone, u.department, u.role].some((v) => String(v || '').trim());
  return !filled && !Object.values(u.access).some(Boolean);
}

function formHasContent() {
  if (state.company.trim() || state.contact.trim()) return true;
  if (state.lines.some((l) => [l.brand, l.purpose, l.phone].some((v) => String(v || '').trim()))) return true;
  if (state.users.some((u) => !userIsBlank(u))) return true;
  return false;
}

function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isSharedInbox(email) {
  const local = String(email || '').trim().split('@')[0] || '';
  return SHARED_LOCAL.test(local);
}

function formatDate(iso) {
  if (!iso) return '—';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[Number(parts[1]) - 1];
  if (!month) return iso;
  return `${Number(parts[2])} ${month} ${parts[0]}`;
}

function lineLabelText(line, index) {
  const parts = [line.brand, line.purpose, line.phone].map((s) => String(s || '').trim()).filter(Boolean);
  if (!parts.length) return `Line ${index + 1} · Talian ${index + 1}`;
  return parts.join(' · ');
}

function activeModel() {
  const people = state.users.filter((u) => !userIsBlank(u));
  const lines = state.lines.filter((l) => {
    const filled = [l.brand, l.purpose, l.phone].some((v) => String(v || '').trim());
    const ticked = people.some((u) => u.access[l.id]);
    return filled || ticked;
  });
  return { lines, people };
}

function validate() {
  const errors = [];
  const warnings = [];
  if (!state.company.trim()) {
    errors.push({
      field: 'company',
      text: 'Company name is required. / Nama syarikat diperlukan.',
    });
  }

  state.users.forEach((u, index) => {
    if (userIsBlank(u)) return;
    const who = u.name.trim() || `User ${index + 1}`;
    if (!u.name.trim()) {
      errors.push({
        userId: u.id,
        field: 'name',
        text: 'Name is required. / Nama diperlukan.',
        summary: `${who}: Name is required. / Nama diperlukan.`,
      });
    }
    if (!u.email.trim()) {
      errors.push({
        userId: u.id,
        field: 'email',
        text: 'Email is required. / Emel diperlukan.',
        summary: `${who}: Email is required. / Emel diperlukan.`,
      });
    } else if (!validEmail(u.email)) {
      errors.push({
        userId: u.id,
        field: 'email',
        text: 'Enter a valid email. / Masukkan emel yang sah.',
        summary: `${who}: Enter a valid email. / Masukkan emel yang sah.`,
      });
    }
    if (!u.role) {
      errors.push({
        userId: u.id,
        field: 'role',
        text: 'Role is required. / Peranan diperlukan.',
        summary: `${who}: Role is required. / Peranan diperlukan.`,
      });
    }
  });

  const people = state.users.filter((u) => !userIsBlank(u));
  const admins = people.filter((u) => u.role === 'Admin');
  if (admins.length < 1) {
    errors.push({
      field: 'admins',
      text: 'At least 1 Admin is required. / Sekurang-kurangnya 1 Admin diperlukan.',
    });
  }
  if (admins.length > 2) {
    warnings.push({
      field: 'admins',
      text: 'More than 2 Admins is not recommended (maximum 2). / Lebih daripada 2 Admin tidak disyorkan (maksimum 2).',
      brief: 'More than 2 Admins (maximum 2 recommended).',
    });
  }

  const shared = people.filter((u) => u.email.trim() && isSharedInbox(u.email));
  if (shared.length) {
    const list = shared.map((u) => u.email.trim()).join(', ');
    warnings.push({
      field: 'shared',
      text: `Shared inbox email is not recommended: ${list}. Use a personal work email. / Emel kongsi tidak disyorkan: ${list}. Gunakan emel kerja peribadi.`,
      brief: `Shared email: ${list}.`,
    });
  }

  const { lines } = activeModel();
  if (people.length && !lines.length) {
    warnings.push({
      field: 'lines',
      text: 'No WhatsApp lines listed, so nobody has line access yet. / Tiada talian WhatsApp, jadi belum ada akses talian.',
      brief: 'No WhatsApp lines listed.',
    });
  } else {
    people.forEach((u, index) => {
      const ticked = lines.some((l) => u.access[l.id]);
      if (!ticked) {
        const who = u.name.trim() || `User ${index + 1}`;
        warnings.push({
          userId: u.id,
          field: 'access',
          text: `${who}: no WhatsApp line selected. / ${who}: tiada talian WhatsApp dipilih.`,
          brief: `No line selected: ${who}.`,
        });
      }
    });
  }

  return { errors, warnings };
}

function setStatus(text) {
  document.getElementById('saveStatus').textContent = text;
}

function payload() {
  return {
    v: 1,
    company: state.company,
    contact: state.contact,
    date: state.date,
    showingExample: state.showingExample,
    lines: state.lines.map((l) => ({ id: l.id, brand: l.brand, purpose: l.purpose, phone: l.phone })),
    users: state.users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      department: u.department,
      role: u.role,
      access: Object.keys(u.access).filter((k) => u.access[k]),
    })),
  };
}

function writeDraft() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload()));
    dirty = false;
    return true;
  } catch (err) {
    return false;
  }
}

function scheduleSave() {
  dirty = true;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (writeDraft()) setStatus('Draft saved · Draf disimpan');
    else setStatus('Could not save the draft in this browser. · Draf tidak dapat disimpan dalam pelayar ini.');
  }, 300);
}

function readDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.lines) || !Array.isArray(data.users)) return null;
    return data;
  } catch (err) {
    return null;
  }
}

function bumpSeq() {
  [...state.lines, ...state.users].forEach((item) => {
    const n = parseInt(String(item.id).replace(/\D/g, ''), 10);
    if (!Number.isNaN(n) && n > seq) seq = n;
  });
}

function hydrate(data) {
  state.company = String(data.company || '');
  state.contact = String(data.contact || '');
  state.date = String(data.date || '');
  state.showingExample = !!data.showingExample;
  state.triedSubmit = false;
  state.lines = data.lines.map((l) => ({
    id: String(l.id || uid('l')),
    brand: String(l.brand || ''),
    purpose: String(l.purpose || ''),
    phone: String(l.phone || ''),
  }));
  const lineIds = new Set(state.lines.map((l) => l.id));
  state.users = data.users.map((u) => {
    const access = {};
    const keys = Array.isArray(u.access) ? u.access : Object.keys(u.access || {});
    keys.forEach((id) => {
      if (lineIds.has(String(id))) access[String(id)] = true;
    });
    const role = ROLES.some((r) => r.value === u.role) ? u.role : '';
    return {
      id: String(u.id || uid('u')),
      name: String(u.name || ''),
      email: String(u.email || ''),
      phone: String(u.phone || ''),
      department: String(u.department || ''),
      role,
      access,
    };
  });
  bumpSeq();
}

function resetBlank() {
  state.company = '';
  state.contact = '';
  state.date = todayISO();
  state.lines = [blankLine()];
  state.users = [blankUser()];
  state.showingExample = false;
  state.triedSubmit = false;
}

function trimAll() {
  state.company = state.company.trim();
  state.contact = state.contact.trim();
  state.date = state.date.trim();
  state.lines.forEach((l) => {
    l.brand = l.brand.trim();
    l.purpose = l.purpose.trim();
    l.phone = l.phone.trim();
  });
  state.users.forEach((u) => {
    u.name = u.name.trim();
    u.email = u.email.trim();
    u.phone = u.phone.trim();
    u.department = u.department.trim();
  });
}

function clearExampleFlag() {
  if (!state.showingExample) return;
  state.showingExample = false;
  document.getElementById('exampleBanner').hidden = true;
}

function showForm() {
  document.getElementById('formView').hidden = false;
  document.getElementById('reviewView').hidden = true;
}

function showReview() {
  document.getElementById('formView').hidden = true;
  document.getElementById('reviewView').hidden = false;
  window.scrollTo(0, 0);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function fieldErrorNode() {
  const p = el('p', 'field-error');
  p.hidden = true;
  return p;
}

function fieldWrap(labelEn, labelMs, input, opts = {}) {
  const wrap = el('div', 'field');
  const id = input.id || `${input.dataset.field || 'f'}-${uid('f')}`;
  input.id = id;
  const label = document.createElement('label');
  label.htmlFor = id;
  label.append(document.createTextNode(labelEn + ' '));
  if (opts.required) {
    const star = el('span', 'req', '*');
    star.setAttribute('aria-hidden', 'true');
    label.append(star, document.createTextNode(' '));
    input.setAttribute('aria-required', 'true');
  }
  const ms = el('small', null, labelMs);
  ms.lang = 'ms';
  label.append(ms);
  wrap.append(label, input, fieldErrorNode());
  if (opts.warn) {
    const w = el('p', 'field-warn');
    w.hidden = true;
    wrap.append(w);
  }
  return wrap;
}

function textInput(field, value, type) {
  const input = document.createElement('input');
  input.type = type || 'text';
  input.dataset.field = field;
  input.value = value || '';
  input.autocomplete = 'off';
  return input;
}

function emptyNote(text) {
  return el('p', 'empty', text);
}

function lineCard(line, index) {
  const card = el('article', 'line');
  card.dataset.id = line.id;

  const head = el('div', 'item-head');
  const title = document.createElement('h3');
  title.append(el('span', 'item-no', String(index + 1)));
  title.append(document.createTextNode(' Line · '));
  const ms = el('span', 'quiet', 'Talian');
  ms.lang = 'ms';
  title.append(ms);

  const count = el('p', 'count', '');
  count.dataset.count = 'line';

  const remove = el('button', 'text-btn', 'Remove · Buang');
  remove.type = 'button';
  remove.dataset.action = 'remove-line';
  remove.setAttribute('aria-label', `Remove line ${index + 1}`);

  head.append(title, count, remove);

  const brand = textInput('brand', line.brand);
  brand.autocapitalize = 'words';
  const purpose = textInput('purpose', line.purpose);
  const phone = textInput('phone', line.phone);
  phone.placeholder = '012-000 0000 or TBD';
  phone.setAttribute('aria-describedby', '');

  const grid = el('div', 'line-fields');
  grid.append(
    fieldWrap('Brand name', 'Nama jenama', brand),
    fieldWrap('Line purpose', 'Tujuan talian', purpose),
    fieldWrap('Phone number', 'Nombor telefon', phone),
  );
  card.append(head, grid);
  return card;
}

function roleSelect(user) {
  const select = document.createElement('select');
  select.dataset.field = 'role';
  const placeholder = el('option', null, 'Select role · Pilih peranan');
  placeholder.value = '';
  select.append(placeholder);
  ROLES.forEach((role) => {
    const opt = el('option', null, `${role.value} · ${role.ms}`);
    opt.value = role.value;
    if (user.role === role.value) opt.selected = true;
    select.append(opt);
  });
  return select;
}

function userCard(user, index) {
  const card = el('article', 'user');
  card.dataset.id = user.id;

  const head = el('div', 'item-head');
  const title = document.createElement('h3');
  title.append(el('span', 'item-no', String(index + 1)));
  title.append(document.createTextNode(' User · '));
  const ms = el('span', 'quiet', 'Pengguna');
  ms.lang = 'ms';
  title.append(ms);

  const count = el('p', 'count', '');
  count.dataset.count = 'user';

  const remove = el('button', 'text-btn', 'Remove · Buang');
  remove.type = 'button';
  remove.dataset.action = 'remove-user';
  remove.setAttribute('aria-label', `Remove user ${index + 1}`);
  head.append(title, count, remove);

  const name = textInput('name', user.name);
  name.autocapitalize = 'words';
  const email = textInput('email', user.email, 'email');
  email.spellcheck = false;
  email.autocapitalize = 'none';
  const phone = textInput('phone', user.phone, 'tel');
  const department = textInput('department', user.department);
  department.autocapitalize = 'words';

  const grid = el('div', 'user-fields');
  grid.append(
    fieldWrap('Name', 'Nama', name, { required: true }),
    fieldWrap('Email', 'Emel', email, { required: true, warn: true }),
    fieldWrap('Phone (optional)', 'Telefon (pilihan)', phone),
    fieldWrap('Department (optional)', 'Jabatan (pilihan)', department),
    fieldWrap('Role', 'Peranan', roleSelect(user), { required: true }),
  );

  const block = el('div', 'access-block');
  const heading = document.createElement('h4');
  heading.append(document.createTextNode('WhatsApp access '));
  const hms = el('small', null, 'Akses WhatsApp');
  hms.lang = 'ms';
  heading.append(hms);
  const help = el('p', 'hint', 'Tick each line this person should use. · Tanda talian yang orang ini boleh guna.');
  const list = el('div', 'access-list');
  const adminHint = el('p', 'hint admin-hint', 'In ReplyBox, an Admin can see every line. Tick the lines here so they are on this list. · Dalam ReplyBox, Admin boleh lihat semua talian. Tanda talian di sini supaya ada dalam senarai ini.');
  adminHint.hidden = user.role !== 'Admin';
  block.append(heading, help, list, adminHint);

  card.append(head, grid, block);
  return card;
}

function accessRow(user, line, index) {
  const label = el('label', 'access');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.className = 'access-check';
  input.dataset.lineId = line.id;
  input.checked = !!user.access[line.id];
  const text = el('span', null, lineLabelText(line, index));
  label.append(input, text);
  return label;
}

function mountLines() {
  const list = document.getElementById('lineList');
  list.replaceChildren();
  if (!state.lines.length) {
    list.append(emptyNote('No WhatsApp lines yet. · Tiada talian WhatsApp lagi.'));
    return;
  }
  state.lines.forEach((line, index) => list.append(lineCard(line, index)));
}

function mountUsers() {
  const list = document.getElementById('userList');
  list.replaceChildren();
  if (!state.users.length) {
    list.append(emptyNote('No users yet. · Tiada pengguna lagi.'));
    return;
  }
  state.users.forEach((user, index) => list.append(userCard(user, index)));
}

function syncAllAccessLists() {
  document.querySelectorAll('.user').forEach((card) => {
    const user = state.users.find((u) => u.id === card.dataset.id);
    const list = card.querySelector('.access-list');
    if (!user || !list) return;
    list.replaceChildren();
    if (!state.lines.length) {
      list.append(emptyNote('Add a WhatsApp line above first. · Tambah talian WhatsApp di atas dahulu.'));
      return;
    }
    state.lines.forEach((line, index) => list.append(accessRow(user, line, index)));
  });
}

function updateCounts() {
  document.querySelectorAll('.line').forEach((card) => {
    const n = state.users.filter((u) => u.access[card.dataset.id]).length;
    const node = card.querySelector('[data-count="line"]');
    if (node) node.textContent = n === 1 ? '1 user · 1 pengguna' : `${n} users · ${n} pengguna`;
    card.dataset.users = String(n);
  });

  document.querySelectorAll('.user').forEach((card) => {
    const user = state.users.find((u) => u.id === card.dataset.id);
    const n = user ? state.lines.filter((l) => user.access[l.id]).length : 0;
    const node = card.querySelector('[data-count="user"]');
    if (node) node.textContent = n === 1 ? '1 line · 1 talian' : `${n} lines · ${n} talian`;
    card.dataset.lines = String(n);
  });

  const chips = document.getElementById('lineChips');
  chips.replaceChildren();
  document.getElementById('lineSummary').hidden = state.lines.length === 0;
  state.lines.forEach((line, index) => {
    const n = state.users.filter((u) => u.access[line.id]).length;
    const chip = el('span', 'chip');
    const brand = line.brand.trim() || `Line ${index + 1}`;
    chip.dataset.brand = brand;
    chip.dataset.count = String(n);
    chip.append(el('span', null, brand), el('strong', null, String(n)));
    chips.append(chip);
  });

  const people = state.users.filter((u) => !userIsBlank(u)).length;
  const admins = state.users.filter((u) => u.role === 'Admin').length;
  const tally = document.getElementById('userTally');
  const userLabel = people === 1 ? '1 user' : `${people} users`;
  const adminLabel = admins === 1 ? '1 Admin' : `${admins} Admins`;
  tally.textContent = `${userLabel} · ${adminLabel}`;
  tally.classList.toggle('warn', admins > 2);
  tally.classList.toggle('bad', state.triedSubmit && admins < 1);
}

function showLiveWarnings(warnings) {
  const box = document.getElementById('liveWarnings');
  const live = warnings.filter((w) => w.field === 'shared' || w.field === 'admins');
  box.replaceChildren();
  box.hidden = live.length === 0;
  live.forEach((w) => box.append(el('p', null, w.text)));
}

function markSharedEmails() {
  document.querySelectorAll('.user').forEach((card) => {
    const user = state.users.find((u) => u.id === card.dataset.id);
    const warn = card.querySelector('.field-warn');
    if (!warn || !user) return;
    const email = user.email.trim();
    if (email && isSharedInbox(email)) {
      warn.hidden = false;
      warn.textContent = 'Shared inbox · Emel kongsi';
    } else {
      warn.hidden = true;
      warn.textContent = '';
    }
    const hint = card.querySelector('.admin-hint');
    if (hint) hint.hidden = user.role !== 'Admin';
  });
}

function clearFieldErrors() {
  document.querySelectorAll('.field-error').forEach((p) => {
    p.hidden = true;
    p.textContent = '';
  });
  document.querySelectorAll('[aria-invalid="true"]').forEach((node) => {
    node.removeAttribute('aria-invalid');
  });
}

function showFieldError(fieldEl, text) {
  if (!fieldEl) return;
  const p = fieldEl.querySelector('.field-error');
  const input = fieldEl.querySelector('input, select');
  if (p) {
    p.hidden = false;
    p.textContent = text;
  }
  if (input) input.setAttribute('aria-invalid', 'true');
}

function applyErrors(errors) {
  clearFieldErrors();
  errors.forEach((err) => {
    if (err.field === 'company') {
      showFieldError(document.getElementById('company').closest('.field'), err.text);
      return;
    }
    if (!err.userId) return;
    const card = document.querySelector(`.user[data-id="${err.userId}"]`);
    const input = card?.querySelector(`[data-field="${err.field}"]`);
    if (input) showFieldError(input.closest('.field'), err.text);
  });
}

function fillFormAlert(errors) {
  const alert = document.getElementById('formAlert');
  alert.replaceChildren();
  if (!errors.length) {
    alert.hidden = true;
    return;
  }
  alert.hidden = false;
  errors.forEach((err) => alert.append(el('p', null, err.summary || err.text)));
}

function refreshDerived() {
  syncAllAccessLists();
  updateCounts();
  const result = validate();
  showLiveWarnings(result.warnings);
  markSharedEmails();
  if (state.triedSubmit) {
    applyErrors(result.errors);
    fillFormAlert(result.errors);
  }
}

function renderAll() {
  document.getElementById('company').value = state.company;
  document.getElementById('contact').value = state.contact;
  document.getElementById('date').value = state.date;
  document.getElementById('exampleBanner').hidden = !state.showingExample;
  mountLines();
  mountUsers();
  if (!state.triedSubmit) {
    clearFieldErrors();
    document.getElementById('formAlert').hidden = true;
  }
  refreshDerived();
}

function afterEdit() {
  clearExampleFlag();
  refreshDerived();
  scheduleSave();
}

function headerBrands(lines) {
  const names = lines.map((l, i) => l.brand.trim() || `Line ${i + 1}`);
  const total = {};
  names.forEach((n) => { total[n] = (total[n] || 0) + 1; });
  const seen = {};
  return names.map((n, i) => {
    if (total[n] < 2) return n;
    seen[n] = (seen[n] || 0) + 1;
    return lines[i].phone.trim() ? `${n} (${lines[i].phone.trim()})` : `${n} (${seen[n]})`;
  });
}

function buildAoA(lines, people) {
  const brands = headerBrands(lines);
  const rows = [
    ['ReplyBox – User Access List'],
    ['Company / Syarikat:', '', state.company, '', 'Date / Tarikh:', state.date],
    ['Contact / Orang hubungan:', '', state.contact],
    [],
    ['NO', 'NAME', 'EMAIL', 'PHONE (optional)', 'DEPARTMENT (optional)', 'ROLE', ...brands, 'LINES / USER'],
    ['', '', '', '', '', '', ...lines.map((l) => l.purpose), ''],
    ['', '', '', '', '', '', ...lines.map((l) => l.phone), ''],
  ];
  people.forEach((u, i) => {
    const ticks = lines.map((l) => (u.access[l.id] ? '✓' : ''));
    rows.push([
      i + 1,
      u.name,
      u.email,
      u.phone,
      u.department,
      u.role,
      ...ticks,
      ticks.filter(Boolean).length,
    ]);
  });
  const totals = lines.map((l) => people.filter((u) => u.access[l.id]).length);
  rows.push(['USERS / LINE (total)', '', '', '', '', '', ...totals, people.length]);
  rows.push(['Bottom-right cell = number of users listed. Tick = access. Blank = no access.']);
  return rows;
}

function buildSummaryText(lines, people, warnings) {
  const out = [];
  out.push('ReplyBox user access');
  out.push('Utopia Group (Malaysia)');
  out.push('');
  out.push(`Company: ${state.company || '—'}`);
  out.push(`Contact: ${state.contact || '—'}`);
  out.push(`Date: ${formatDate(state.date)}`);
  out.push('');
  out.push('WhatsApp lines');
  if (!lines.length) out.push('—');
  lines.forEach((l, i) => {
    const n = people.filter((u) => u.access[l.id]).length;
    out.push(`${i + 1}. ${l.brand.trim() || `Line ${i + 1}`}`);
    if (l.purpose.trim()) out.push(`   ${l.purpose.trim()}`);
    out.push(`   ${l.phone.trim() || '—'}`);
    out.push(`   Users: ${n}`);
  });
  out.push('');
  out.push('Team');
  people.forEach((u, i) => {
    const names = lines.filter((l) => u.access[l.id]).map((l) => l.brand.trim() || 'Line');
    out.push(`${i + 1}. ${u.name} — ${u.role}`);
    out.push(`   ${u.email}`);
    const extra = [u.phone, u.department].map((v) => v.trim()).filter(Boolean).join(' · ');
    if (extra) out.push(`   ${extra}`);
    out.push(`   Lines (${names.length}): ${names.join(', ') || '—'}`);
  });
  out.push('');
  out.push('Users per line');
  if (!lines.length) out.push('—');
  lines.forEach((l, i) => {
    const n = people.filter((u) => u.access[l.id]).length;
    out.push(`- ${l.brand.trim() || `Line ${i + 1}`}: ${n}`);
  });
  if (warnings.length) {
    out.push('');
    out.push('Notes');
    warnings.forEach((w) => out.push(`- ${w.brief || w.text}`));
  }
  return out.join('\n');
}

function metaItem(en, ms, value) {
  const row = el('div', 'meta-item');
  const dt = document.createElement('dt');
  dt.append(document.createTextNode(en + ' '));
  const small = el('small', null, ms);
  small.lang = 'ms';
  dt.append(small);
  row.append(dt, el('dd', null, value || '—'));
  return row;
}

function renderReview(warnings) {
  const { lines, people } = activeModel();
  const meta = document.getElementById('reviewMeta');
  meta.replaceChildren(
    metaItem('Company', 'Syarikat', state.company),
    metaItem('Contact', 'Orang untuk dihubungi', state.contact),
    metaItem('Date', 'Tarikh', state.date ? formatDate(state.date) : '—'),
  );

  const warnBox = document.getElementById('reviewWarnings');
  warnBox.replaceChildren();
  warnBox.hidden = warnings.length === 0;
  warnings.forEach((w) => warnBox.append(el('p', null, w.text)));

  const lineList = document.getElementById('reviewLines');
  lineList.replaceChildren();
  if (!lines.length) {
    lineList.append(el('li', null, 'No lines listed. / Tiada talian.'));
  } else {
    lines.forEach((l, i) => {
      const li = document.createElement('li');
      const n = people.filter((u) => u.access[l.id]).length;
      li.append(el('strong', null, l.brand.trim() || `Line ${i + 1}`));
      const bits = [l.purpose.trim(), l.phone.trim()].filter(Boolean).join(' · ');
      if (bits) li.append(document.createElement('br'), el('span', null, bits));
      li.append(el('div', 'quiet', `${n} ${n === 1 ? 'user' : 'users'} · ${n} pengguna`));
      lineList.append(li);
    });
  }

  const peopleList = document.getElementById('reviewPeople');
  peopleList.replaceChildren();
  people.forEach((u) => {
    const li = document.createElement('li');
    li.append(el('strong', null, `${u.name} — ${u.role}`));
    li.append(el('div', null, u.email));
    const extra = [u.phone, u.department].map((v) => v.trim()).filter(Boolean).join(' · ');
    if (extra) li.append(el('div', null, extra));
    const names = lines.filter((l) => u.access[l.id]).map((l, i) => l.brand.trim() || `Line ${lines.indexOf(l) + 1}`);
    li.append(el('div', null, `Lines · Talian (${names.length}): ${names.join(', ') || '—'}`));
    peopleList.append(li);
  });

  renderMatrixTable(lines, people);

  const text = buildSummaryText(lines, people, warnings);
  document.getElementById('summarySource').value = text;
  document.getElementById('messagePreview').textContent = text;

  const number = String(UTOPIA_WHATSAPP).replace(/\D/g, '');
  const link = document.getElementById('sendWa');
  link.href = `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
  const note = document.getElementById('waNote');
  const placeholder = /x/i.test(UTOPIA_WHATSAPP) || number.length < 8;
  note.textContent = placeholder
    ? 'WhatsApp number is still the placeholder. Set UTOPIA_WHATSAPP at the top of user-access/app.js (see the README in that folder) before sending this link to a client. / Nombor WhatsApp masih contoh. Tetapkan UTOPIA_WHATSAPP di atas fail user-access/app.js.'
    : `This summary is sent to ${UTOPIA_WHATSAPP_LABEL}. / Ringkasan ini dihantar kepada ${UTOPIA_WHATSAPP_LABEL}.`;
}

function renderMatrixTable(lines, people) {
  const host = document.getElementById('reviewTable');
  host.replaceChildren();
  const brands = headerBrands(lines);
  const table = el('table', 'matrix');
  const caption = document.createElement('caption');
  caption.append(document.createTextNode('Access matrix '));
  const capMs = el('small', null, 'Matriks akses');
  capMs.lang = 'ms';
  caption.append(capMs);
  table.append(caption);

  const thead = document.createElement('thead');
  const head = document.createElement('tr');
  ['NO', 'NAME', 'EMAIL', 'PHONE (optional)', 'DEPARTMENT (optional)', 'ROLE'].forEach((text) => {
    head.append(el('th', null, text));
  });
  lines.forEach((line, index) => {
    const th = document.createElement('th');
    const label = el('div', 'brand-label');
    label.append(document.createTextNode(brands[index]));
    if (line.purpose.trim()) {
      const purpose = el('small', null, line.purpose.trim());
      label.append(purpose);
    }
    if (line.phone.trim()) {
      const phone = el('small', null, line.phone.trim());
      label.append(phone);
    }
    th.append(label);
    head.append(th);
  });
  head.append(el('th', null, 'LINES / USER'));
  thead.append(head);

  const tbody = document.createElement('tbody');
  people.forEach((u, index) => {
    const tr = document.createElement('tr');
    [index + 1, u.name, u.email, u.phone, u.department, u.role].forEach((value) => {
      tr.append(el('td', null, String(value || '')));
    });
    let n = 0;
    lines.forEach((l) => {
      const on = !!u.access[l.id];
      if (on) n += 1;
      tr.append(el('td', 'tick', on ? '✓' : ''));
    });
    tr.append(el('td', 'tick', String(n)));
    tbody.append(tr);
  });

  const tfoot = document.createElement('tfoot');
  const total = document.createElement('tr');
  total.append(el('th', null, 'USERS / LINE (total)'));
  for (let i = 0; i < 5; i += 1) total.append(el('th', null, ''));
  lines.forEach((l) => {
    const n = people.filter((u) => u.access[l.id]).length;
    total.append(el('td', 'tick', String(n)));
  });
  total.append(el('td', 'tick', String(people.length)));
  tfoot.append(total);

  table.append(thead, tbody, tfoot);
  host.append(table);
}

function csvCell(value) {
  let s = String(value ?? '');
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function fileSlug(name) {
  const base = String(name || 'client').trim().replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '') || 'client';
  return `ReplyBox-User-Access-${base}`;
}

function xlsxFilename() {
  const company = String(state.company || 'client').trim()
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'client';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(state.date) ? state.date : todayISO();
  return `User-Access-${company}-${date}.xlsx`;
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function downloadCsv() {
  const { lines, people } = activeModel();
  const rows = buildAoA(lines, people);
  const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
  saveBlob(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }), `${fileSlug(state.company)}.csv`);
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(src));
    document.head.append(s);
  });
}

async function loadExcelJS() {
  if (window.ExcelJS) return window.ExcelJS;
  await loadScript('vendor/exceljs.min.js');
  if (!window.ExcelJS) throw new Error('ExcelJS missing');
  return window.ExcelJS;
}

const XLSX_BORDER = {
  top: { style: 'thin', color: { argb: 'FFD0D7D7' } },
  left: { style: 'thin', color: { argb: 'FFD0D7D7' } },
  bottom: { style: 'thin', color: { argb: 'FFD0D7D7' } },
  right: { style: 'thin', color: { argb: 'FFD0D7D7' } },
};

function paintHeader(cell, align) {
  cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11, name: 'Calibri' };
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1B5E4B' } };
  cell.alignment = { vertical: 'middle', horizontal: align || 'left', wrapText: true };
  cell.border = XLSX_BORDER;
}

function paintBody(cell, align) {
  cell.font = { size: 11, name: 'Calibri', color: { argb: 'FF1C2B33' } };
  cell.alignment = { vertical: 'middle', horizontal: align || 'left', wrapText: true };
  cell.border = XLSX_BORDER;
}

function buildWorkbook(ExcelJS, lines, people) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'ReplyBox user access';
  workbook.created = new Date();

  const summary = workbook.addWorksheet('Summary', { views: [{ showGridLines: false }] });
  summary.pageSetup = { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 1, paperSize: 9 };
  [
    ['Company / Syarikat', state.company || '—'],
    ['Contact / Orang untuk dihubungi', state.contact || '—'],
    ['Date / Tarikh', state.date ? formatDate(state.date) : '—'],
  ].forEach((pair, index) => {
    const row = summary.getRow(index + 1);
    row.height = 22;
    const label = row.getCell(1);
    const value = row.getCell(2);
    label.value = pair[0];
    value.value = pair[1];
    label.font = { bold: true, size: 11, name: 'Calibri', color: { argb: 'FF1C2B33' } };
    value.font = { size: 11, name: 'Calibri', color: { argb: 'FF1C2B33' } };
    label.alignment = { vertical: 'middle', wrapText: true };
    value.alignment = { vertical: 'middle', wrapText: true };
  });
  summary.getColumn(1).width = 36;
  summary.getColumn(2).width = 42;

  const brands = headerBrands(lines);
  const matrix = workbook.addWorksheet('Access Matrix', {
    views: [{ state: 'frozen', xSplit: 1, ySplit: 1, topLeftCell: 'B2', activeCell: 'B2' }],
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 1, paperSize: 9 },
  });
  const headers = ['Name', 'Email', 'Phone', 'Role', ...brands];
  const headerRow = matrix.getRow(1);
  headerRow.height = 36;
  headers.forEach((text, index) => {
    const cell = headerRow.getCell(index + 1);
    cell.value = text;
    paintHeader(cell, index >= 4 ? 'center' : 'left');
  });
  matrix.getColumn(1).width = 22;
  matrix.getColumn(2).width = 32;
  matrix.getColumn(3).width = 18;
  matrix.getColumn(4).width = 14;
  brands.forEach((_, index) => {
    matrix.getColumn(5 + index).width = 20;
  });

  people.forEach((user, rowIndex) => {
    const row = matrix.getRow(rowIndex + 2);
    row.height = 22;
    const values = [user.name, user.email, user.phone, user.role];
    values.forEach((value, index) => {
      const cell = row.getCell(index + 1);
      cell.value = value || '';
      paintBody(cell, 'left');
    });
    lines.forEach((line, index) => {
      const cell = row.getCell(5 + index);
      cell.value = user.access[line.id] ? '✓' : '';
      paintBody(cell, 'center');
      if (user.access[line.id]) cell.font = { size: 14, name: 'Calibri', color: { argb: 'FF1B5E4B' }, bold: true };
    });
  });

  const totalRow = matrix.getRow(people.length + 2);
  totalRow.height = 22;
  const totalLabel = totalRow.getCell(1);
  totalLabel.value = 'Users per line';
  paintBody(totalLabel, 'left');
  totalLabel.font = { bold: true, size: 11, name: 'Calibri', color: { argb: 'FF1C2B33' } };
  totalLabel.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0FAF4' } };
  [2, 3, 4].forEach((col) => {
    const cell = totalRow.getCell(col);
    cell.value = '';
    paintBody(cell, 'left');
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0FAF4' } };
  });
  lines.forEach((line, index) => {
    const cell = totalRow.getCell(5 + index);
    cell.value = people.filter((user) => user.access[line.id]).length;
    paintBody(cell, 'center');
    cell.font = { bold: true, size: 11, name: 'Calibri', color: { argb: 'FF1B5E4B' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0FAF4' } };
  });

  const lineSheet = workbook.addWorksheet('WhatsApp Lines', {
    views: [{ state: 'frozen', ySplit: 1, topLeftCell: 'A2', activeCell: 'A2' }],
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 1, paperSize: 9 },
  });
  ['Line', 'Purpose', 'Phone', 'Users'].forEach((text, index) => {
    const cell = lineSheet.getRow(1).getCell(index + 1);
    cell.value = text;
    paintHeader(cell, index === 3 ? 'center' : 'left');
  });
  lineSheet.getRow(1).height = 24;
  lineSheet.getColumn(1).width = 28;
  lineSheet.getColumn(2).width = 28;
  lineSheet.getColumn(3).width = 18;
  lineSheet.getColumn(4).width = 12;
  lines.forEach((line, index) => {
    const row = lineSheet.getRow(index + 2);
    row.height = 22;
    const users = people.filter((user) => user.access[line.id]).length;
    [brands[index], line.purpose || '', line.phone || '', users].forEach((value, col) => {
      const cell = row.getCell(col + 1);
      cell.value = value;
      paintBody(cell, col === 3 ? 'center' : 'left');
    });
  });

  return workbook;
}

async function downloadXlsx() {
  const btn = document.getElementById('downloadXlsx');
  const old = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Preparing…';
  try {
    const ExcelJS = await loadExcelJS();
    const { lines, people } = activeModel();
    const workbook = buildWorkbook(ExcelJS, lines, people);
    const buffer = await workbook.xlsx.writeBuffer();
    saveBlob(new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }), xlsxFilename());
  } catch (err) {
    setStatus('Excel file could not be created. Try again, or use Download CSV. · Fail Excel tidak dapat dibuat. Cuba lagi, atau muat turun CSV.');
  } finally {
    btn.disabled = false;
    btn.textContent = old;
  }
}

async function copySummary() {
  const text = document.getElementById('summarySource').value;
  const btn = document.getElementById('copySummary');
  const old = btn.textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    const area = document.getElementById('summarySource');
    area.classList.remove('clip-source');
    area.focus();
    area.select();
    document.execCommand('copy');
    area.classList.add('clip-source');
  }
  btn.textContent = 'Copied · Disalin';
  setTimeout(() => { btn.textContent = old; }, 2000);
}

function permCell(code) {
  if (code === 'Y') {
    const td = el('td', 'yes', '✓');
    td.setAttribute('aria-label', 'Allowed');
    return td;
  }
  if (code === 'N') {
    const td = el('td', 'no', '✗');
    td.setAttribute('aria-label', 'Not allowed');
    return td;
  }
  const td = el('td', 'lim');
  td.append(document.createTextNode('Assigned lines only'));
  const small = el('small', null, 'Talian ditetapkan sahaja');
  small.lang = 'ms';
  td.append(small);
  return td;
}

function renderRoleTable() {
  const table = document.getElementById('roleMatrix');
  const thead = document.createElement('thead');
  const hr = document.createElement('tr');
  [
    ['Area', 'Bidang'],
    ['Permission', 'Kebenaran'],
    ['Agent', 'Ejen'],
    ['Manager', 'Pengurus'],
    ['Admin', 'Admin'],
    ['Viewer', 'Pemerhati'],
  ].forEach(([en, ms]) => {
    const th = el('th');
    th.append(document.createTextNode(en));
    const small = el('small', null, ms);
    small.lang = 'ms';
    th.append(small);
    hr.append(th);
  });
  thead.append(hr);

  const tbody = document.createElement('tbody');
  MATRIX.forEach((group) => {
    group[2].forEach((row, index) => {
      const tr = document.createElement('tr');
      if (index === 0) {
        const area = el('td', 'area');
        area.rowSpan = group[2].length;
        area.append(document.createTextNode(group[0]));
        const small = el('small', null, group[1]);
        small.lang = 'ms';
        area.append(small);
        tr.append(area);
      }
      const perm = el('td', 'perm');
      perm.append(document.createTextNode(row[0]));
      const small = el('small', null, row[1]);
      small.lang = 'ms';
      perm.append(small);
      tr.append(perm, permCell(row[2]), permCell(row[3]), permCell(row[4]), permCell(row[5]));
      tbody.append(tr);
    });
  });
  table.replaceChildren(thead, tbody);
}

function applyExample() {
  clearTimeout(saveTimer);
  const lines = EXAMPLE.lines.map((l) => ({
    id: uid('l'),
    brand: l.brand,
    purpose: l.purpose,
    phone: l.phone,
  }));
  const users = EXAMPLE.users.map((u) => ({
    id: uid('u'),
    name: u.name,
    email: u.email,
    phone: '',
    department: '',
    role: u.role,
    access: Object.fromEntries(u.lines.map((i) => [lines[i].id, true])),
  }));
  state.company = EXAMPLE.company;
  state.contact = '';
  state.date = '';
  state.lines = lines;
  state.users = users;
  state.showingExample = true;
  state.triedSubmit = false;
  showForm();
  renderAll();
  writeDraft();
  setStatus('Example loaded · Contoh dimuatkan');
  window.scrollTo(0, 0);
}

function onSubmit(event) {
  event.preventDefault();
  trimAll();
  state.triedSubmit = true;
  renderAll();
  const result = validate();
  if (result.errors.length) {
    showForm();
    const bad = document.querySelector('[aria-invalid="true"]');
    if (bad) {
      bad.scrollIntoView({ behavior: 'smooth', block: 'center' });
      bad.focus({ preventScroll: true });
    } else {
      document.getElementById('formAlert').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return;
  }
  renderReview(result.warnings);
  showReview();
}

function bind() {
  ['company', 'contact', 'date'].forEach((key) => {
    document.getElementById(key).addEventListener('input', (event) => {
      state[key] = event.target.value;
      afterEdit();
    });
  });

  const lineList = document.getElementById('lineList');
  lineList.addEventListener('input', (event) => {
    const card = event.target.closest('.line');
    if (!card || !event.target.dataset.field) return;
    const line = state.lines.find((l) => l.id === card.dataset.id);
    if (!line) return;
    line[event.target.dataset.field] = event.target.value;
    afterEdit();
  });
  lineList.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-action="remove-line"]');
    if (!btn) return;
    const id = btn.closest('.line').dataset.id;
    state.lines = state.lines.filter((l) => l.id !== id);
    state.users.forEach((u) => { delete u.access[id]; });
    mountLines();
    afterEdit();
  });

  const userList = document.getElementById('userList');
  userList.addEventListener('input', (event) => {
    const card = event.target.closest('.user');
    if (!card || !event.target.dataset.field) return;
    const user = state.users.find((u) => u.id === card.dataset.id);
    if (!user) return;
    user[event.target.dataset.field] = event.target.value;
    afterEdit();
  });
  userList.addEventListener('change', (event) => {
    const card = event.target.closest('.user');
    if (!card) return;
    const user = state.users.find((u) => u.id === card.dataset.id);
    if (!user) return;
    if (event.target.classList.contains('access-check')) {
      const lineId = event.target.dataset.lineId;
      if (event.target.checked) user.access[lineId] = true;
      else delete user.access[lineId];
    } else if (event.target.matches('select') && event.target.dataset.field) {
      user[event.target.dataset.field] = event.target.value;
    } else {
      return;
    }
    afterEdit();
  });
  userList.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-action="remove-user"]');
    if (!btn) return;
    const id = btn.closest('.user').dataset.id;
    state.users = state.users.filter((u) => u.id !== id);
    mountUsers();
    afterEdit();
  });

  document.getElementById('addLine').addEventListener('click', () => {
    const line = blankLine();
    state.lines.push(line);
    mountLines();
    afterEdit();
    document.querySelector(`.line[data-id="${line.id}"] input`)?.focus();
  });

  document.getElementById('addUser').addEventListener('click', () => {
    const user = blankUser();
    state.users.push(user);
    mountUsers();
    afterEdit();
    document.querySelector(`.user[data-id="${user.id}"] input`)?.focus();
  });

  document.getElementById('accessForm').addEventListener('submit', onSubmit);
  document.getElementById('accessForm').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && event.target.matches('input')) event.preventDefault();
  });

  document.getElementById('loadExample').addEventListener('click', () => {
    if (formHasContent() && !state.showingExample) {
      const ok = window.confirm('Replace what you entered with the Contoh Sdn Bhd sample?\nGantikan dengan contoh Contoh Sdn Bhd?');
      if (!ok) return;
    }
    applyExample();
  });

  document.getElementById('clearForm').addEventListener('click', () => {
    const dirtyForm = formHasContent() || state.showingExample;
    if (dirtyForm) {
      const ok = window.confirm('Clear this form and delete the saved draft?\nKosongkan borang dan padam draf?');
      if (!ok) return;
    }
    clearTimeout(saveTimer);
    dirty = false;
    try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* ignore */ }
    resetBlank();
    showForm();
    renderAll();
    setStatus('Form cleared · Borang dikosongkan');
  });

  document.getElementById('backToEdit').addEventListener('click', () => {
    showForm();
    window.scrollTo(0, 0);
  });
  document.getElementById('downloadCsv').addEventListener('click', downloadCsv);
  document.getElementById('downloadXlsx').addEventListener('click', downloadXlsx);
  document.getElementById('copySummary').addEventListener('click', copySummary);

  window.addEventListener('pagehide', () => {
    if (!dirty) return;
    clearTimeout(saveTimer);
    writeDraft();
  });
}

function init() {
  bind();
  renderRoleTable();
  const draft = readDraft();
  if (draft) {
    hydrate(draft);
    renderAll();
    setStatus('Draft restored · Draf dipulihkan');
  } else {
    resetBlank();
    renderAll();
  }
}

init();
