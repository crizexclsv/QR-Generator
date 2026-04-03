// Parse query params
const urlParams = new URLSearchParams(window.location.search);
const student_id = decodeURIComponent(urlParams.get('student_id') || '');
const name = decodeURIComponent(urlParams.get('name') || '');
const grade = decodeURIComponent(urlParams.get('grade') || '');
const strand = decodeURIComponent(urlParams.get('strand') || '');

// 🆕 DEBUG - Check values
console.log('Parsed:', { student_id, name, grade, strand });

// ✅ USE JSON (BEST)
const qrData = JSON.stringify({
    student_id: student_id,
    name: name,
    grade: grade,
    strand: strand,
});

// 🆕 FIXED: Always show all fields + use <br> for line breaks
const displayLines = [
    `STUDENT ID: ${student_id || 'N/A'}`,
    `NAME: ${name || 'N/A'}`,
    `GRADE: ${grade || 'N/A'}`,
    `STRAND: ${strand || 'N/A'}`
];

// Generate QR
new QRCode(document.getElementById('qrcode'), {
    text: qrData,
    width: 300,
    height: 300,
    colorDark: "#000000",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.H
});

// 🆕 FIXED: Use innerHTML with <br> tags
document.getElementById('info').innerHTML = displayLines.join('<br>');