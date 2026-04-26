const form = document.getElementById('studentForm');
const statusBox = document.getElementById('status');
const rollNoInput = document.getElementById('rollNo');
const fullNameInput = document.getElementById('fullName');
const classInput = document.getElementById('studentClass');
const birthDateInput = document.getElementById('birthDate');
const addressInput = document.getElementById('address');
const enrollmentDateInput = document.getElementById('enrollmentDate');
const saveBtn = document.getElementById('saveBtn');
const updateBtn = document.getElementById('updateBtn');
const resetBtn = document.getElementById('resetBtn');

const editableFields = [fullNameInput, classInput, birthDateInput, addressInput, enrollmentDateInput];
let mode = 'idle';

function setStatus(message, tone = 'neutral') {
  statusBox.textContent = message;
  statusBox.dataset.tone = tone;
}

function setFormState(nextMode) {
  mode = nextMode;

  if (nextMode === 'idle') {
    editableFields.forEach((field) => {
      field.disabled = true;
    });
    rollNoInput.disabled = false;
    saveBtn.disabled = true;
    updateBtn.disabled = true;
    resetBtn.disabled = true;
    setStatus('Enter Roll No to begin.');
    rollNoInput.focus();
    return;
  }

  if (nextMode === 'create') {
    editableFields.forEach((field) => {
      field.disabled = false;
    });
    rollNoInput.disabled = true;
    saveBtn.disabled = false;
    updateBtn.disabled = true;
    resetBtn.disabled = false;
    fullNameInput.focus();
    setStatus('New Roll No detected. Fill the remaining fields and save.');
    return;
  }

  if (nextMode === 'edit') {
    editableFields.forEach((field) => {
      field.disabled = false;
    });
    rollNoInput.disabled = true;
    saveBtn.disabled = true;
    updateBtn.disabled = false;
    resetBtn.disabled = false;
    fullNameInput.focus();
    setStatus('Record found. Update any editable field and save changes.');
  }
}

function clearForm() {
  form.reset();
  rollNoInput.value = '';
  editableFields.forEach((field) => {
    field.value = '';
  });
  setFormState('idle');
}

function gatherPayload() {
  return {
    rollNo: rollNoInput.value.trim(),
    fullName: fullNameInput.value.trim(),
    studentClass: classInput.value.trim(),
    birthDate: birthDateInput.value,
    address: addressInput.value.trim(),
    enrollmentDate: enrollmentDateInput.value,
  };
}

function validatePayload(payload) {
  const missing = Object.entries(payload).find(([, value]) => !String(value).trim());
  if (missing) {
    return `Please fill the ${missing[0]} field.`;
  }
  return null;
}

async function lookupStudent() {
  const rollNo = rollNoInput.value.trim();
  if (!rollNo) {
    setStatus('Roll No is required before lookup.', 'error');
    rollNoInput.focus();
    return;
  }

  try {
    const response = await fetch(`/api/students/${encodeURIComponent(rollNo)}`);
    if (response.status === 404) {
      editableFields.forEach((field) => {
        field.value = '';
      });
      setFormState('create');
      return;
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'Failed to load record.');
    }

    const data = await response.json();
    fullNameInput.value = data.student.fullName;
    classInput.value = data.student.studentClass;
    birthDateInput.value = data.student.birthDate;
    addressInput.value = data.student.address;
    enrollmentDateInput.value = data.student.enrollmentDate;
    setFormState('edit');
  } catch (error) {
    setStatus(error.message, 'error');
  }
}

async function saveStudent() {
  const payload = gatherPayload();
  const validationError = validatePayload(payload);
  if (validationError) {
    setStatus(validationError, 'error');
    return;
  }

  try {
    const response = await fetch('/api/students', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'Unable to save record.');
    }

    setStatus('Student saved successfully.', 'success');
    clearForm();
  } catch (error) {
    setStatus(error.message, 'error');
  }
}

async function updateStudent() {
  const payload = gatherPayload();
  const validationError = validatePayload(payload);
  if (validationError) {
    setStatus(validationError, 'error');
    return;
  }

  try {
    const response = await fetch(`/api/students/${encodeURIComponent(payload.rollNo)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.message || 'Unable to update record.');
    }

    setStatus('Student updated successfully.', 'success');
    clearForm();
  } catch (error) {
    setStatus(error.message, 'error');
  }
}

rollNoInput.addEventListener('blur', () => {
  if (mode === 'idle' && rollNoInput.value.trim()) {
    lookupStudent();
  }
});

rollNoInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    lookupStudent();
  }
});

saveBtn.addEventListener('click', saveStudent);
updateBtn.addEventListener('click', updateStudent);
resetBtn.addEventListener('click', clearForm);

window.addEventListener('load', () => {
  clearForm();
});
