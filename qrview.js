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
  document.getElementById('download').addEventListener('click', downloadQR);
});

function getQRDataUrl() {
  const canvas = qrContainer.querySelector('canvas');
  const img    = qrContainer.querySelector('img');

  if (canvas) {
    const offscreen = document.createElement('canvas');
    offscreen.width  = canvas.width;
    offscreen.height = canvas.height;
    offscreen.getContext('2d').drawImage(canvas, 0, 0);
    return offscreen.toDataURL('image/png');
  } else if (img && img.src) {
    return img.src; // already a data URL from local qrcode.js
  }
  return null;
}

function downloadQR() {
  setTimeout(() => {
    const dataUrl = getQRDataUrl();

    if (!dataUrl) {
      alert('QR code not ready yet. Please wait and try again.');
      return;
    }

    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

    if (isMobile) {
      // ✅ Mobile: open image in new tab — user long-presses to save
      const win = window.open('', '_blank');
      win.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Save QR Code</title>
          <style>
            body {
              margin: 0;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              background: #f5f5f5;
              font-family: Arial, sans-serif;
              padding: 20px;
              box-sizing: border-box;
            }
            img { width: 300px; height: 300px; border: 1px solid #ccc; }
            p {
              margin-top: 20px;
              font-size: 16px;
              color: #333;
              text-align: center;
            }
          </style>
        </head>
        <body>
          <img src="${dataUrl}" alt="QR Code"/>
          <p>Press and hold the image,<br>then tap <strong>"Save Image"</strong></p>
        </body>
        </html>
      `);
      win.document.close();

    } else {
      // ✅ Desktop: normal download
      const a = document.createElement('a');
      a.href     = dataUrl;
      a.download = `QR_${student_id || 'student'}.png`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => document.body.removeChild(a), 500);
    }

  }, 300);
}