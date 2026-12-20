'use strict';
// Storage: everything lives in localStorage on the device.
const KEY = 'glietje.entries.v1';
const SETTINGS_KEY = 'glietje.settings.v1';
const FIELDS = ['date', 'weight', 'waist', 'bpSys', 'bpDia', 'exercise', 'notes'];

const load = () => JSON.parse(localStorage.getItem(KEY) || '[]');
const save = entries => localStorage.setItem(KEY, JSON.stringify(entries));
const loadSettings = () => JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
const saveSettings = s => localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));

const $ = sel => document.querySelector(sel);
const views = { list: $('#view-list'), form: $('#view-form'), settings: $('#view-settings') };
const form = $('#entry-form');
let editingId = null;

function show(name) {
  for (const [k, el] of Object.entries(views)) el.hidden = k !== name;
  $('#btn-add').hidden = name !== 'list';
  window.scrollTo(0, 0);
}

function bmi(weight) {
  const h = Number(loadSettings().height);
  if (!h || !weight) return null;
  return weight / ((h / 100) ** 2);
}

const fmtDate = iso => new Date(iso + 'T00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const sorted = () => load().sort((a, b) => b.date.localeCompare(a.date));

function render() {
  const entries = sorted();
  const ul = $('#entries');
  ul.innerHTML = '';
  $('#empty').hidden = entries.length > 0;

  entries.forEach((e, i) => {
    const li = document.createElement('li');
    // Cat mood: happy when weight went down since the previous measurement.
    const prev = entries.slice(i + 1).find(x => x.weight);
    const mood = e.weight && prev ? (e.weight < prev.weight ? 'happy' : e.weight > prev.weight ? 'sleepy' : 'neutral') : 'neutral';
    const parts = [];
    if (e.weight) parts.push(`${e.weight} kg`);
    const b = bmi(e.weight); if (b) parts.push(`BMI ${b.toFixed(1)}`);
    if (e.waist) parts.push(`waist ${e.waist} cm`);
    if (e.bpSys && e.bpDia) parts.push(`BP ${e.bpSys}/${e.bpDia}`);
    if (e.exercise) parts.push(`${e.exercise} min/wk`);
    li.innerHTML = `<div class="cat">${catSvg(e.id, mood)}</div><div class="text"><div class="date"></div><div class="vals"></div></div>`;
    li.querySelector('.date').textContent = fmtDate(e.date);
    li.querySelector('.vals').textContent = parts.join(' · ') + (e.notes ? ' · 📝' : '');
    li.addEventListener('click', () => openForm(e));
    ul.appendChild(li);
  });

  // Summary: latest weight and change since first measurement.
  const withW = entries.filter(e => e.weight);
  const sum = $('#summary');
  if (withW.length) {
    const latest = withW[0], first = withW[withW.length - 1];
    const diff = latest.weight - first.weight;
    const b = bmi(latest.weight);
    sum.innerHTML = `<div class="stats">
      <div class="stat"><b>${latest.weight} kg</b>latest weight</div>
      <div class="stat"><b>${diff > 0 ? '+' : ''}${diff.toFixed(1)} kg</b>since start</div>
      ${b ? `<div class="stat"><b>${b.toFixed(1)}</b>BMI</div>` : ''}
    </div>`;
  } else sum.innerHTML = '';
}

function openForm(entry) {
  form.reset();
  editingId = entry ? entry.id : null;
  $('#form-title').textContent = entry ? 'Edit measurement' : 'New measurement';
  $('#btn-delete').hidden = !entry;
  const data = entry || { date: new Date().toISOString().slice(0, 10) };
  for (const f of FIELDS) form.elements[f].value = data[f] ?? '';
  show('form');
}

form.addEventListener('submit', ev => {
  ev.preventDefault();
  const entry = { id: editingId || crypto.randomUUID() };
  for (const f of FIELDS) {
    const v = form.elements[f].value.trim();
    entry[f] = (f === 'date' || f === 'notes') ? v : (v === '' ? null : Number(v));
  }
  const entries = load().filter(e => e.id !== entry.id);
  entries.push(entry);
  save(entries);
  render(); show('list');
});

$('#btn-cancel').addEventListener('click', () => show('list'));
$('#btn-delete').addEventListener('click', () => {
  save(load().filter(e => e.id !== editingId));
  render(); show('list');
});
$('#btn-add').addEventListener('click', () => openForm(null));

// Settings
$('#btn-settings').addEventListener('click', () => {
  $('#height').value = loadSettings().height ?? '';
  show('settings');
});
$('#btn-settings-done').addEventListener('click', () => {
  const s = loadSettings();
  s.height = $('#height').value ? Number($('#height').value) : null;
  saveSettings(s);
  render(); show('list');
});

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const stamp = () => new Date().toISOString().slice(0, 10);

$('#btn-export-csv').addEventListener('click', () => {
  const cols = [...FIELDS.slice(0, -1), 'bmi', 'notes'];
  const esc = v => v == null ? '' : /[",;\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
  const rows = sorted().reverse().map(e => {
    const b = bmi(e.weight);
    return cols.map(c => esc(c === 'bmi' ? (b ? b.toFixed(1) : '') : e[c])).join(',');
  });
  download(`glietje-${stamp()}.csv`, [cols.join(','), ...rows].join('\n'), 'text/csv');
});
$('#btn-export-json').addEventListener('click', () => {
  download(`glietje-backup-${stamp()}.json`, JSON.stringify({ entries: load(), settings: loadSettings() }, null, 2), 'application/json');
});
$('#file-import').addEventListener('change', async ev => {
  const file = ev.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.entries)) throw new Error('No entries in file');
    save(data.entries);
    if (data.settings) saveSettings(data.settings);
    $('#height').value = loadSettings().height ?? '';
    render();
    ev.target.value = '';
  } catch (err) {
    alert('Could not restore this file: ' + err.message);
    ev.target.value = '';
  }
});

if ('serviceWorker' in navigator) {
  // Reload once when a new version takes over, so updates show without closing the app.
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloaded) { reloaded = true; location.reload(); }
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
    .then(reg => document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update(); }));
}
render();
