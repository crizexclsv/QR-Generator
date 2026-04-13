// Wait for DOM before attaching events
document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('qrForm');

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const student_id = document.getElementById('student_id').value.trim();
    const name       = document.getElementById('name').value.trim();
    const grade      = document.getElementById('grade').value;
    const strand     = document.getElementById('strand').value;

    const params = new URLSearchParams({ student_id, name, grade, strand });
    window.location.href = `qrview.html?${params.toString()}`;
  });
});