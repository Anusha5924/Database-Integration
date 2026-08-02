const form = document.getElementById('student-form');
const studentIdInput = document.getElementById('student-id');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const ageInput = document.getElementById('age');
const courseInput = document.getElementById('course');
const submitButton = document.getElementById('submit-btn');
const cancelButton = document.getElementById('cancel-btn');
const refreshButton = document.getElementById('refresh-btn');
const messageBox = document.getElementById('message');
const studentList = document.getElementById('student-list');

const apiBase = '/students';

async function loadStudents() {
  studentList.innerHTML = '<p>Loading students...</p>';

  try {
    const response = await fetch(apiBase);
    if (!response.ok) throw new Error('Failed to load students');

    const students = await response.json();
    renderStudents(students);
  } catch (error) {
    studentList.innerHTML = `<p class="message">${error.message}</p>`;
  }
}

function renderStudents(students) {
  if (!students.length) {
    studentList.innerHTML = '<p>No students found yet.</p>';
    return;
  }

  studentList.innerHTML = students
    .map(
      (student) => `
        <div class="student-item">
          <div class="student-info">
            <strong>${student.name}</strong>
            <div>Email: ${student.email}</div>
            <div>Age: ${student.age}</div>
            <div>Course: ${student.course}</div>
          </div>
          <div class="student-actions">
            <button type="button" class="secondary" data-edit="${student._id}">Edit</button>
            <button type="button" data-delete="${student._id}">Delete</button>
          </div>
        </div>
      `
    )
    .join('');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const studentId = studentIdInput.value;
  const studentData = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    age: Number(ageInput.value),
    course: courseInput.value.trim(),
  };

  try {
    const response = studentId
      ? await fetch(`${apiBase}/${studentId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(studentData),
        })
      : await fetch(apiBase, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(studentData),
        });

    if (!response.ok) throw new Error('Request failed');

    messageBox.textContent = studentId ? 'Student updated successfully.' : 'Student added successfully.';
    form.reset();
    studentIdInput.value = '';
    submitButton.textContent = 'Add Student';
    await loadStudents();
  } catch (error) {
    messageBox.textContent = error.message;
  }
});

studentList.addEventListener('click', async (event) => {
  const editButton = event.target.closest('[data-edit]');
  const deleteButton = event.target.closest('[data-delete]');

  if (editButton) {
    const id = editButton.getAttribute('data-edit');
    try {
      const response = await fetch(`${apiBase}/${id}`);
      if (!response.ok) throw new Error('Could not load student');
      const student = await response.json();
      studentIdInput.value = student._id;
      nameInput.value = student.name;
      emailInput.value = student.email;
      ageInput.value = student.age;
      courseInput.value = student.course;
      submitButton.textContent = 'Update Student';
      messageBox.textContent = 'Editing student';
    } catch (error) {
      messageBox.textContent = error.message;
    }
    return;
  }

  if (deleteButton) {
    const id = deleteButton.getAttribute('data-delete');
    try {
      const response = await fetch(`${apiBase}/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Delete failed');
      messageBox.textContent = 'Student deleted.';
      await loadStudents();
    } catch (error) {
      messageBox.textContent = error.message;
    }
  }
});

cancelButton.addEventListener('click', () => {
  form.reset();
  studentIdInput.value = '';
  submitButton.textContent = 'Add Student';
  messageBox.textContent = '';
});

refreshButton.addEventListener('click', loadStudents);

loadStudents();
