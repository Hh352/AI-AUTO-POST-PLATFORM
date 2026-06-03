// Parse URL Parameters for testId
const searchParams = new URLSearchParams(window.location.search);
let testId = searchParams.get('testId');
let currentTest = null;

if (!testId && window.DB) {
  currentTest = window.DB.getPrimaryTest();
  if (currentTest) testId = currentTest.id;
} else if (testId && window.DB) {
  currentTest = window.DB.getTest(testId);
}

if (!currentTest) {
  alert("Bài thi không tồn tại, chưa được cấu hình hoặc đã bị xóa!");
  window.location.href = 'index.html';
}

const EXAM_DURATION_MINUTES = currentTest ? (currentTest.timeLimit || 30) : 30;

// Cập nhật tất cả hiển thị thời gian trên trang
document.querySelectorAll('.duration-text').forEach(el => {
  el.textContent = `${EXAM_DURATION_MINUTES} phút`;
});

const form = document.getElementById('candidateForm');
const fullNameInput = document.getElementById('fullName');
const phoneInput = document.getElementById('phone');
const emailInput = document.getElementById('email');
const confirmChk = document.getElementById('confirm');
const submitBtn = document.getElementById('submitBtn');
const spinner = document.getElementById('loadingSpinner');
const btnLabel = document.getElementById('btnLabel');
const nameCheck = document.getElementById('nameCheck');


const phoneRx = /^(0[3|5|7|8|9])[0-9]{8}$/;
const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ── Helpers ──
function setValid(groupId, inputEl) {
  document.getElementById(groupId).classList.remove('field-error');
  if (inputEl) inputEl.classList.add('input-valid');
}
function setError(groupId, inputEl) {
  document.getElementById(groupId).classList.add('field-error');
  if (inputEl) { inputEl.classList.remove('input-valid'); }
}
function clearState(groupId, inputEl) {
  document.getElementById(groupId).classList.remove('field-error');
  if (inputEl) { inputEl.classList.remove('input-valid', 'input-error'); }
}

// ── Full name: real-time ──
const nameDefaultIcon = document.getElementById('nameDefaultIcon');

fullNameInput.addEventListener('input', () => {
  const ok = fullNameInput.value.trim().length >= 2;
  clearState('fullName-group', fullNameInput);
  if (ok) {
    nameCheck.style.display = 'inline';
    if (nameDefaultIcon) nameDefaultIcon.style.display = 'none';
  } else {
    nameCheck.style.display = 'none';
    if (nameDefaultIcon) nameDefaultIcon.style.display = 'inline';
  }
  fullNameInput.classList.toggle('has-value', fullNameInput.value.trim().length > 0);
});
fullNameInput.addEventListener('blur', () => {
  if (!fullNameInput.value.trim()) {
    setError('fullName-group', fullNameInput);
    nameCheck.style.display = 'none';
    if (nameDefaultIcon) nameDefaultIcon.style.display = 'inline';
  } else {
    clearState('fullName-group', fullNameInput);
    nameCheck.style.display = 'inline';
    if (nameDefaultIcon) nameDefaultIcon.style.display = 'none';
  }
  fullNameInput.classList.toggle('has-value', fullNameInput.value.trim().length > 0);
});

// ── Phone: blur validate ──
phoneInput.addEventListener('input', () => clearState('phone-group', phoneInput));
phoneInput.addEventListener('blur', () => {
  if (phoneInput.value.trim() === '') return;
  if (!phoneRx.test(phoneInput.value.trim())) setError('phone-group', phoneInput);
  else setValid('phone-group', phoneInput);
});

// ── Email: blur validate ──
emailInput.addEventListener('input', () => clearState('email-group', emailInput));
emailInput.addEventListener('blur', () => {
  if (emailInput.value.trim() === '') return;
  if (!emailRx.test(emailInput.value.trim())) setError('email-group', emailInput);
  else setValid('email-group', emailInput);
});


confirmChk.addEventListener('change', () => {
  document.getElementById('confirm-container').classList.remove('field-error');
});


// ── Submit ──
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const isName = fullNameInput.value.trim() !== '';
  const isPhone = phoneRx.test(phoneInput.value.trim());
  const isEmail = emailRx.test(emailInput.value.trim());
  const isConfirm = confirmChk.checked;

  if (!isName) setError('fullName-group', fullNameInput);
  if (!isPhone) setError('phone-group', phoneInput);
  if (!isEmail) setError('email-group', emailInput);
  if (!isConfirm) document.getElementById('confirm-container').classList.add('field-error');

  if (!isName || !isPhone || !isEmail || !isConfirm) {
    // Scroll to first error
    const firstErr = document.querySelector('.field-error');
    if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  // Loading state
  btnLabel.textContent = 'Đang khởi tạo bài thi...';
  spinner.style.display = 'inline-block';
  submitBtn.disabled = true;

  // Save to sessionStorage
  sessionStorage.setItem('candidate', JSON.stringify({
    name: fullNameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    testId: testId,
    testTitle: currentTest.title
  }));
  sessionStorage.setItem('testId', testId);
  sessionStorage.setItem('examDuration', EXAM_DURATION_MINUTES.toString());
  sessionStorage.removeItem('startTime');
  sessionStorage.removeItem('answers');
  sessionStorage.removeItem('submitted');

  setTimeout(() => { window.location.href = `test.html?testId=${testId}`; }, 1500);
});

// Thiết lập tiêu đề bài test
if (currentTest) {
  // Cập nhật tên bài test ở phần tiêu đề
  const pageTitleEl = document.querySelector('.page-title');
  if (pageTitleEl) {
    pageTitleEl.innerHTML = `Bài đánh giá nhận thức<br>${currentTest.title}`;
  }
}


