const urlParams = new URLSearchParams(window.location.search);
const student_id = decodeURIComponent(urlParams.get('student_id') || '');
const name       = decodeURIComponent(urlParams.get('name')       || '');
const grade      = decodeURIComponent(urlParams.get('grade')      || '');
const strand     = decodeURIComponent(urlParams.get('strand')     || '');

const qrData = JSON.stringify({ student_id, name, grade, strand });

const displayLines = [
  `STUDENT ID: ${student_id || 'N/A'}`,
  `NAME: ${name             || 'N/A'}`,
  `GRADE: ${grade           || 'N/A'}`,
  `STRAND: ${strand         || 'N/A'}`
];

const qrContainer = document.getElementById('qrcode');

window.addEventListener('DOMContentLoaded', () => {
  new QRCode(qrContainer, {
    text: qrData,
    width: 300,
    height: 300,
    colorDark:  "#000000",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.H
  });

  document.getElementById('info').innerHTML = displayLines.join('<br>');

  // ✅ FIX: Wire up the button by its ID here, inside DOMContentLoaded
  document.getElementById('download').addEventListener('click', downloadQR);
});

function downloadQR() {
  setTimeout(() => {
    const canvas = qrContainer.querySelector('canvas');
    const img    = qrContainer.querySelector('img');

    if (canvas) {
      const offscreen = document.createElement('canvas');
      offscreen.width  = canvas.width;
      offscreen.height = canvas.height;
      const ctx = offscreen.getContext('2d');
      ctx.drawImage(canvas, 0, 0);

      offscreen.toBlob((blob) => {
        if (!blob) { alert('Download failed: could not generate image.'); return; }
        const url = URL.createObjectURL(blob);
        triggerDownload(url, `QR_${student_id || 'student'}.png`);
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      }, 'image/png');

    } else if (img && img.src) {
      const offscreen = document.createElement('canvas');
      offscreen.width  = 300;
      offscreen.height = 300;
      const ctx = offscreen.getContext('2d');

      const tempImg = new Image();
      tempImg.crossOrigin = 'anonymous';
      tempImg.onload = () => {
        ctx.drawImage(tempImg, 0, 0, 300, 300);
        offscreen.toBlob((blob) => {
          if (!blob) { alert('Download failed: could not generate image.'); return; }
          const url = URL.createObjectURL(blob);
          triggerDownload(url, `QR_${student_id || 'student'}.png`);
          setTimeout(() => URL.revokeObjectURL(url), 2000);
        }, 'image/png');
      };
      tempImg.onerror = () => alert('Download failed: image could not be loaded.');
      tempImg.src = img.src;

    } else {
      alert('QR code not ready yet. Please wait a moment and try again.');
    }
  }, 300);
}

function triggerDownload(url, filename) {
  const a = document.createElement('a');
  a.href     = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => document.body.removeChild(a), 500);
}