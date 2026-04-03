  const form = document.getElementById('qrForm');

        form.addEventListener('submit', function(e) {
            e.preventDefault();

            const student_id = document.getElementById('student_id').value;
            const name = document.getElementById('name').value;
            const grade = document.getElementById('grade').value;
            const strand = document.getElementById('strand').value;

            const params = new URLSearchParams({
                student_id: encodeURIComponent(student_id),
                name: encodeURIComponent(name),
                grade: encodeURIComponent(grade),
                strand: encodeURIComponent(strand)
            });

            // Directly navigate to qrview.html 
            window.location.href = `qrview.html?${params.toString()}`;
        });