/**
 * Dr. Ephrem Hospital - Appointment Booking Script
 * Handles department-to-doctor dynamic mapping, date constraints, URL parameters,
 * frontend validation, and booking summary modal.
 */

document.addEventListener('DOMContentLoaded', () => {
  initAppointmentBooking();
});

const DOCTOR_MAP = {
  "General Medicine": [
    "Dr. Ephrem (Chief Medical Director & Internal Medicine)",
    "Dr. Helen Vance (Consultant Physician)",
    "Dr. Arthur Morgan (Family Medicine Specialist)"
  ],
  "Cardiology": [
    "Dr. Ephrem (Cardiovascular & Internal Medicine)",
    "Dr. Sophia Patel (Senior Interventional Cardiologist)",
    "Dr. Lucas Bennett (Heart Rhythm Specialist)"
  ],
  "Neurology": [
    "Dr. Marcus Vance (Head of Neurology)",
    "Dr. Claire Dupont (Neurosurgeon & Spine Specialist)"
  ],
  "Pediatrics & Child Health": [
    "Dr. Maya Lin (Chief of Pediatric Medicine)",
    "Dr. David Kim (Neonatology & Child Wellness)"
  ],
  "Orthopedics & Joint Surgery": [
    "Dr. Robert Sterling (Lead Orthopedic Surgeon)",
    "Dr. James Alistair (Sports Medicine & Arthroscopy)"
  ],
  "Emergency & Critical Care": [
    "Dr. Ephrem (Emergency Trauma Director)",
    "Dr. Alan Mitchell (Critical Care Consultant)"
  ],
  "Dental & Maxillofacial Care": [
    "Dr. Sarah Jenkins (Maxillofacial & Cosmetic Dentist)"
  ],
  "Ophthalmology & Eye Care": [
    "Dr. Elena Rostova (Consultant Ophthalmologist)"
  ]
};

function initAppointmentBooking() {
  const form = document.getElementById('appointmentForm');
  const deptSelect = document.getElementById('departmentSelect');
  const doctorSelect = document.getElementById('doctorSelect');
  const dateInput = document.getElementById('appointmentDate');

  if (!form) return;

  // Set min date to tomorrow
  if (dateInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  // Populate doctor select when department changes
  if (deptSelect && doctorSelect) {
    deptSelect.addEventListener('change', () => {
      const selectedDept = deptSelect.value;
      populateDoctors(selectedDept, doctorSelect);
    });
  }

  // Check URL parameters for pre-filling department and doctor
  handleUrlParams(deptSelect, doctorSelect);

  // Form submission & validation
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateAppointmentForm(form)) {
      displayBookingConfirmation(form);
    }
  });

  // Real-time error removal
  const inputs = form.querySelectorAll('input, select, textarea');
  inputs.forEach(input => {
    input.addEventListener('input', () => {
      if (input.classList.contains('is-invalid')) {
        input.classList.remove('is-invalid');
      }
    });
    input.addEventListener('change', () => {
      if (input.classList.contains('is-invalid')) {
        input.classList.remove('is-invalid');
      }
    });
  });
}

function populateDoctors(deptName, doctorSelect, preselectedDoctor = '') {
  doctorSelect.innerHTML = '<option value="">-- Choose Doctor / Specialist --</option>';

  if (!deptName || !DOCTOR_MAP[deptName]) {
    doctorSelect.innerHTML = '<option value="">-- First Select a Department --</option>';
    return;
  }

  const doctors = DOCTOR_MAP[deptName];
  doctors.forEach(doc => {
    const opt = document.createElement('option');
    opt.value = doc;
    opt.textContent = doc;
    if (preselectedDoctor && doc.toLowerCase().includes(preselectedDoctor.toLowerCase())) {
      opt.selected = true;
    }
    doctorSelect.appendChild(opt);
  });
}

function handleUrlParams(deptSelect, doctorSelect) {
  const urlParams = new URLSearchParams(window.location.search);
  const deptParam = urlParams.get('dept');
  const docParam = urlParams.get('doctor');

  if (deptParam && deptSelect) {
    for (let i = 0; i < deptSelect.options.length; i++) {
      if (deptSelect.options[i].value.toLowerCase().includes(deptParam.toLowerCase())) {
        deptSelect.selectedIndex = i;
        populateDoctors(deptSelect.value, doctorSelect, docParam);
        break;
      }
    }
  } else if (docParam && doctorSelect) {
    // If only doctor was passed, default to Dr. Ephrem's department
    deptSelect.value = "General Medicine";
    populateDoctors("General Medicine", doctorSelect, docParam);
  }
}

function validateAppointmentForm(form) {
  let isValid = true;
  let firstInvalid = null;

  const fullName = form.querySelector('#patientName');
  const email = form.querySelector('#patientEmail');
  const phone = form.querySelector('#patientPhone');
  const dept = form.querySelector('#departmentSelect');
  const doctor = form.querySelector('#doctorSelect');
  const date = form.querySelector('#appointmentDate');
  const timeSlot = form.querySelector('#appointmentTime');
  const reason = form.querySelector('#appointmentReason');

  // Full Name validation
  if (!fullName.value.trim() || fullName.value.trim().length < 3) {
    markInvalid(fullName, 'Please enter patient full name (minimum 3 characters).');
    isValid = false;
    if (!firstInvalid) firstInvalid = fullName;
  } else {
    markValid(fullName);
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email.value.trim() || !emailRegex.test(email.value.trim())) {
    markInvalid(email, 'Please enter a valid email address.');
    isValid = false;
    if (!firstInvalid) firstInvalid = email;
  } else {
    markValid(email);
  }

  // Phone validation
  const phoneRegex = /^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s./0-9]{7,15}$/;
  if (!phone.value.trim() || !phoneRegex.test(phone.value.trim().replace(/\s+/g, ''))) {
    markInvalid(phone, 'Please enter a valid phone number (at least 8 digits).');
    isValid = false;
    if (!firstInvalid) firstInvalid = phone;
  } else {
    markValid(phone);
  }

  // Department
  if (!dept.value) {
    markInvalid(dept, 'Please select a medical department.');
    isValid = false;
    if (!firstInvalid) firstInvalid = dept;
  } else {
    markValid(dept);
  }

  // Doctor
  if (!doctor.value) {
    markInvalid(doctor, 'Please select an attending doctor.');
    isValid = false;
    if (!firstInvalid) firstInvalid = doctor;
  } else {
    markValid(doctor);
  }

  // Date
  if (!date.value) {
    markInvalid(date, 'Please choose an appointment date.');
    isValid = false;
    if (!firstInvalid) firstInvalid = date;
  } else {
    markValid(date);
  }

  // Time Slot
  if (!timeSlot.value) {
    markInvalid(timeSlot, 'Please select your preferred time slot.');
    isValid = false;
    if (!firstInvalid) firstInvalid = timeSlot;
  } else {
    markValid(timeSlot);
  }

  // Terms / Consent checkbox if present
  const terms = form.querySelector('#consentCheck');
  if (terms && !terms.checked) {
    markInvalid(terms, 'You must consent to the hospital appointment policies.');
    isValid = false;
    if (!firstInvalid) firstInvalid = terms;
  } else if (terms) {
    markValid(terms);
  }

  if (firstInvalid) {
    firstInvalid.focus();
  }

  return isValid;
}

function markInvalid(element, message) {
  element.classList.add('is-invalid');
  element.classList.remove('is-valid');
  const parent = element.closest('.form-group') || element.parentElement;
  let feedback = parent.querySelector('.invalid-feedback');
  if (!feedback) {
    feedback = document.createElement('div');
    feedback.className = 'invalid-feedback';
    parent.appendChild(feedback);
  }
  feedback.textContent = message;
}

function markValid(element) {
  element.classList.remove('is-invalid');
  element.classList.add('is-valid');
}

function displayBookingConfirmation(form) {
  const refCode = 'DEH-' + Math.floor(100000 + Math.random() * 900000);
  const patientName = form.querySelector('#patientName').value.trim();
  const email = form.querySelector('#patientEmail').value.trim();
  const phone = form.querySelector('#patientPhone').value.trim();
  const dept = form.querySelector('#departmentSelect').value;
  const doctor = form.querySelector('#doctorSelect').value;
  const date = form.querySelector('#appointmentDate').value;
  const time = form.querySelector('#appointmentTime').value;
  const reason = form.querySelector('#appointmentReason')?.value.trim() || 'General Consultation';

  // Format date nicely
  const dateObj = new Date(date + 'T00:00:00');
  const dateFormatted = dateObj.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Populate Modal Fields
  document.getElementById('modalRefCode').textContent = refCode;
  document.getElementById('modalPatientName').textContent = patientName;
  document.getElementById('modalDoctor').textContent = doctor;
  document.getElementById('modalDepartment').textContent = dept;
  document.getElementById('modalDateTime').textContent = `${dateFormatted} at ${time}`;
  document.getElementById('modalContact').textContent = `${phone} | ${email}`;
  document.getElementById('modalReason').textContent = reason;

  // Show Modal using Bootstrap Modal
  const modalEl = document.getElementById('bookingSuccessModal');
  if (modalEl && window.bootstrap) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();

    // Reset form after successful booking preview
    form.reset();
    form.querySelectorAll('.is-valid').forEach(el => el.classList.remove('is-valid'));
  }
}

