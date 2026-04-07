// Detect in-app browser (Messenger, Facebook, Instagram, etc.)
function isInAppBrowser() {
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|Instagram|Messenger|LinkedInApp|Twitter|Line|WhatsApp|Snapchat|TikTok/i.test(ua);
}

// Showing banner if inside WebView
if (isInAppBrowser()) {
  const banner = document.createElement('div');
  banner.style.cssText = `
    position: fixed; top: 0; left: 0; right: 0;
    background: #ff6b35; color: white;
    padding: 14px 16px; font-size: 15px;
    text-align: center; z-index: 9999;
    line-height: 1.5; font-family: Arial, sans-serif;
  `;
  banner.innerHTML = `
    ⚠️ To download the QR code, open this page in your browser.<br>
    <strong>Tap the 3-dot menu (⋮) → "Open in Chrome"</strong>
  `;
  document.body.prepend(banner);
}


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
    const padding = 20; // ✅ White border size in pixels
    const offscreen = document.createElement('canvas');
    offscreen.width  = canvas.width  + padding * 2;
    offscreen.height = canvas.height + padding * 2;
    
    const ctx = offscreen.getContext('2d');
    ctx.fillStyle = '#ffffff';           // ✅ Fill entire canvas white first
    ctx.fillRect(0, 0, offscreen.width, offscreen.height);
    ctx.drawImage(canvas, padding, padding); // ✅ Draw QR offset by padding
    
    return offscreen.toDataURL('image/png');

  } else if (img && img.src) {
    // ✅ Handle img fallback (used in some browsers)
    return new Promise((resolve) => {
      const tempImg = new Image();
      tempImg.crossOrigin = 'anonymous';
      tempImg.onload = () => {
        const padding = 20;
        const offscreen = document.createElement('canvas');
        offscreen.width  = tempImg.width  + padding * 2;
        offscreen.height = tempImg.height + padding * 2;

        const ctx = offscreen.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, offscreen.width, offscreen.height);
        ctx.drawImage(tempImg, padding, padding);

        resolve(offscreen.toDataURL('image/png'));
      };
      tempImg.src = img.src;
    });
  }

  return null;
}

function dataUrlToBlob(dataUrl) {
  const byteString = atob(dataUrl.split(',')[1]);
  const mimeString = dataUrl.split(',')[0].split(':')[1].split(';')[0];
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: mimeString });
}

function showIOSModal(dataUrl) {
  // For IOS: show image overlay on same page — user holds to save
  const overlay = document.createElement('div');
  overlay.id = 'ios-overlay';
  overlay.style.cssText = `
    position: fixed; inset: 0; background: rgba(0,0,0,0.85);
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    z-index: 9999; padding: 24px; box-sizing: border-box;
  `;

  overlay.innerHTML = `
    <img src="${dataUrl}" style="width:280px;height:280px;border-radius:12px;"/>
    <p style="color:#fff;font-size:16px;text-align:center;margin-top:20px;line-height:1.6">
      <strong>Press and hold</strong> the image above,<br>then tap <strong>"Save to Photos"</strong>
    </p>
    <button id="close-overlay" style="
      margin-top: 20px; padding: 12px 32px;
      background: #fff; color: #333;
      border: none; border-radius: 8px;
      font-size: 16px; cursor: pointer;
    ">Close</button>
  `;

  document.body.appendChild(overlay);
  document.getElementById('close-overlay').addEventListener('click', () => {
    document.body.removeChild(overlay);
  });
}

function downloadQR() {
  setTimeout(() => {
    const dataUrl = getQRDataUrl();

    if (!dataUrl) {
      alert('QR code not ready yet. Please wait and try again.');
      return;
    }

    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isIOS) {
      // For IOS Safari — show modal overlay with save instructions
      showIOSModal(dataUrl);

    } else {
      // For Android Chrome + Desktop — blob URL download
      const blob = dataUrlToBlob(dataUrl);
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `QR_${student_id || 'student'}.png`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(blobUrl);
      }, 3000);
    }

  }, 300);
}