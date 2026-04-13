// ── All code runs after DOM is ready (script is at end of body) ───────────

// ── In-app browser check ─────────────────────────────────────────────────
(function () {
  const ua = navigator.userAgent || '';
  if (/FBAN|FBAV|Instagram|Messenger|LinkedInApp|Twitter|Line|WhatsApp|Snapchat|TikTok/i.test(ua)) {
    // Banner element exists because script is after body content
    document.getElementById('inapp-banner').style.display = 'block';
  }
})();

// ── Read URL params ───────────────────────────────────────────────────────
const p          = new URLSearchParams(window.location.search);
const student_id = decodeURIComponent(p.get('student_id') || '');
const name       = decodeURIComponent(p.get('name')       || '');
const grade      = decodeURIComponent(p.get('grade')      || '');
const strand     = decodeURIComponent(p.get('strand')     || '');

// Compact payload = fewer chars = simpler QR = bigger modules = easier scan
const payload = JSON.stringify({ student_id: student_id, name: name, grade: grade, strand: strand });

const qrContainer = document.getElementById('qrcode');

// ── Generate QR + populate table ─────────────────────────────────────────
new QRCode(qrContainer, {
  text: payload,
  width: 280,
  height: 280,
  colorDark:  '#000000',
  colorLight: '#ffffff',
  correctLevel: QRCode.CorrectLevel.M   // M = cleaner modules for small print
});

const rows = [
  ['Student ID', student_id || 'N/A'],
  ['Name',       name       || 'N/A'],
  ['Grade',      grade      || 'N/A'],
  ['Strand',     strand     || 'N/A'],
];

document.getElementById('info-body').innerHTML = rows.map(([l, v]) =>
  `<tr><td class="lbl">${l}</td><td class="val">${v}</td></tr>`
).join('');

// ── Button events ─────────────────────────────────────────────────────────
document.getElementById('btn-download').addEventListener('click', downloadQR);
document.getElementById('btn-back').addEventListener('click', () => history.back());
document.getElementById('ios-close').addEventListener('click', () => {
  document.getElementById('ios-overlay').classList.remove('visible');
});

// ── QR → padded PNG data URL ──────────────────────────────────────────────
function getQRDataUrl() {
  const canvas = qrContainer.querySelector('canvas');
  const img    = qrContainer.querySelector('img');
  const pad    = 24;

  if (canvas) {
    const off = document.createElement('canvas');
    off.width  = canvas.width  + pad * 2;
    off.height = canvas.height + pad * 2;
    const ctx = off.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, off.width, off.height);
    ctx.drawImage(canvas, pad, pad);
    return Promise.resolve(off.toDataURL('image/png'));
  }

  if (img && img.src) {
    return new Promise(resolve => {
      const tmp = new Image();
      tmp.crossOrigin = 'anonymous';
      tmp.onload = () => {
        const off = document.createElement('canvas');
        off.width  = tmp.width  + pad * 2;
        off.height = tmp.height + pad * 2;
        const ctx = off.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, off.width, off.height);
        ctx.drawImage(tmp, pad, pad);
        resolve(off.toDataURL('image/png'));
      };
      tmp.src = img.src;
    });
  }

  return Promise.resolve(null);
}

function dataUrlToBlob(dataUrl) {
  const bytes = atob(dataUrl.split(',')[1]);
  const mime  = dataUrl.split(',')[0].split(':')[1].split(';')[0];
  const buf   = new ArrayBuffer(bytes.length);
  const view  = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i++) view[i] = bytes.charCodeAt(i);
  return new Blob([buf], { type: mime });
}

async function downloadQR() {
  const dataUrl = await getQRDataUrl();
  if (!dataUrl) { alert('QR not ready. Please wait and try again.'); return; }

  if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    document.getElementById('ios-img').src = dataUrl;
    document.getElementById('ios-overlay').classList.add('visible');
  } else {
    const blob = dataUrlToBlob(dataUrl);
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `QR_${student_id || 'student'}.png`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 3000);
  }
}