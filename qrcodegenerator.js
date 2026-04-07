const form = document.getElementById('qrForm');

form.addEventListener('submit', function(e) {
    e.preventDefault();

    const student_id = document.getElementById('student_id').value;
    const name = document.getElementById('name').value;
    const grade = document.getElementById('grade').value;
    const strand = document.getElementById('strand').value;

    //  Remove encodeURIComponent — URLSearchParams handles encoding automatically
    const params = new URLSearchParams({
        student_id: student_id,
        name: name,
        grade: grade,
        strand: strand
    });

    window.location.href = `qrview.html?${params.toString()}`;
});