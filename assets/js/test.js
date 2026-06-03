// Check submission state first
if (sessionStorage.getItem('submitted') === 'true') {
    window.location.href = 'result.html';
}

// Parse URL Parameters for testId
const searchParams = new URLSearchParams(window.location.search);
const testId = searchParams.get('testId') || sessionStorage.getItem('testId');

if (!testId) {
    alert("Thiếu ID bài thi! Vui lòng chọn bài thi từ trang chủ.");
    window.location.href = 'index.html';
}

const currentTest = window.DB ? window.DB.getTest(testId) : null;
if (!currentTest) {
    alert("Bài thi không tồn tại hoặc đã bị xóa!");
    window.location.href = 'index.html';
}

const currentQuestions = currentTest.questions || [];
const totalQuestions = currentQuestions.length;

// Load candidate info
const candidate = JSON.parse(sessionStorage.getItem('candidate') || 'null');
if (!candidate) {
    window.location.href = `start.html?testId=${testId}`;
} else {
    document.getElementById('candidateName').textContent = candidate.name;
    document.getElementById('candidateEmail').textContent = candidate.email;
    document.getElementById('candidatePosition').textContent = candidate.testTitle || currentTest.title;
}

// Update assessment title in header
const titleSpans = document.querySelectorAll('.save-pill-text span');
titleSpans.forEach(span => {
    if (span.textContent.includes('Bài thi') || span.textContent.includes('WordPress Developer')) {
        span.textContent = `Bài thi ${currentTest.title}`;
    }
});

// Timer Logic
let startTime = sessionStorage.getItem('startTime');
if (!startTime) {
    startTime = Date.now().toString();
    sessionStorage.setItem('startTime', startTime);
}

let examDuration = parseInt(sessionStorage.getItem('examDuration') || currentTest.timeLimit || '30');
let totalDuration = examDuration * 60; // in seconds

const timerEl = document.getElementById('timer');
const headerTimerText = document.getElementById('headerTimerText');
const headerTimerEl = document.getElementById('headerTimer');
let timeLeft = totalDuration;

function updateTimer() {
    const elapsed = Math.floor((Date.now() - parseInt(startTime)) / 1000);
    timeLeft = Math.max(totalDuration - elapsed, 0);

    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    const display = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

    // Sidebar timer
    if (timerEl) timerEl.textContent = display;
    // Header timer (mobile)
    if (headerTimerText) headerTimerText.textContent = display;

    if (timeLeft < 300) { // Less than 5 mins — turn red
        if (timerEl) timerEl.style.color = '#ba1a1a';
        if (headerTimerEl) headerTimerEl.classList.add('urgent');
    }

    if (timeLeft <= 0) {
        clearInterval(timerInterval);
        autoSubmitExam();
    }
}
updateTimer();
const timerInterval = setInterval(updateTimer, 1000);

// Core Answers Object
let answers = {};
currentQuestions.forEach(q => {
    if (q.type === 'radio') {
        answers[q.id] = '';
    } else if (q.type === 'checkbox') {
        answers[q.id] = [];
    } else if (q.type === 'essay') {
        answers[q.id] = '';
    }
});

// HTML escaping helper
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&#039;');
}

// Render Navigator buttons
const navigatorContainer = document.getElementById('questionNavigator');
function buildNavigator() {
    navigatorContainer.innerHTML = '';
    for (let i = 1; i <= totalQuestions; i++) {
        const btn = document.createElement('button');
        btn.id = `nav-btn-${i}`;
        btn.className = `nav-btn`;
        btn.textContent = i;
        btn.addEventListener('click', () => {
            const el = document.getElementById(`q-${i}`);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        navigatorContainer.appendChild(btn);
    }
}

// Check if question is answered
function isQuestionAnswered(qIdx) {
    const q = currentQuestions[qIdx - 1];
    if (!q) return false;
    const ans = answers[q.id];
    if (q.type === 'radio') return ans !== '' && ans !== null && ans !== undefined;
    if (q.type === 'checkbox') return Array.isArray(ans) && ans.length > 0;
    if (q.type === 'essay') return !!ans && ans.trim() !== '';
    return false;
}

// Active section indicator index
let currentQuestionIdx = 1;

// IntersectionObserver to watch which question is currently in focus
let observer = null;
function setupObserver() {
    const observerOptions = {
        root: null,
        rootMargin: '-30% 0px -50% 0px',
        threshold: 0
    };
    observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                currentQuestionIdx = parseInt(id.split('-')[1]);
                updateExamStatus();
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('section[id^="q-"]').forEach(section => {
        observer.observe(section);
    });
}

// Update navigation states, progress text, progress bar width
function updateExamStatus() {
    let answeredCount = 0;
    for (let i = 1; i <= totalQuestions; i++) {
        const btn = document.getElementById(`nav-btn-${i}`);
        if (!btn) continue;

        const answered = isQuestionAnswered(i);
        if (answered) answeredCount++;

        // Reset button style class
        btn.className = "nav-btn";

        if (i === currentQuestionIdx) {
            btn.classList.add("active");
        } else if (answered) {
            btn.classList.add("answered");
        }
    }

    // Progress text and bar
    const progressTextEl = document.getElementById('progressText');
    if (progressTextEl) progressTextEl.textContent = `${answeredCount}/${totalQuestions} Câu đã làm`;
    
    const progressBarEl = document.getElementById('progressBar');
    if (progressBarEl && totalQuestions > 0) {
        const pct = Math.round((answeredCount / totalQuestions) * 100);
        progressBarEl.style.width = `${pct}%`;
    }
}

// Textarea Essay Input logic + autosize
function autosizeTextarea(el) {
    el.style.height = 'auto';
    el.style.height = Math.max(240, el.scrollHeight) + 'px';
}

// Render questions dynamically
const questionsContainer = document.getElementById('questionsContainer');
function renderQuestions() {
    if (totalQuestions === 0) {
        questionsContainer.innerHTML = `
            <div class="q-card" style="text-align:center; padding:50px;">
                <span class="material-symbols-outlined" style="font-size:48px; color:var(--primary); margin-bottom:15px;">warning</span>
                <h3>Bài test này chưa có câu hỏi nào</h3>
                <p style="color:var(--on-surface-variant); margin-top:10px;">Vui lòng liên hệ quản trị viên hệ thống để được hỗ trợ.</p>
            </div>
        `;
        return;
    }
    
    questionsContainer.innerHTML = '';
    currentQuestions.forEach((q, idx) => {
        const qCard = document.createElement('section');
        qCard.className = 'q-card';
        qCard.id = `q-${idx + 1}`;
        
        let typeBadge = '';
        if (q.type === 'radio') typeBadge = 'Lựa chọn một đáp án';
        else if (q.type === 'checkbox') typeBadge = 'Lựa chọn nhiều đáp án';
        else if (q.type === 'essay') typeBadge = 'Tự luận';

        let innerHTML = `
            <div class="q-card-header">
              <div style="min-width:0;">
                <span class="q-badge">Câu hỏi ${idx + 1} • ${typeBadge}</span>
                <h2 class="q-text">${escapeHTML(q.content)}</h2>
              </div>
              <span class="score-badge">${q.points || 10} Đ</span>
            </div>
        `;

        if (q.type === 'radio') {
            innerHTML += `
                <div class="options-list">
                  ${(q.options || []).map((opt, optIdx) => `
                    <label class="option-card">
                      <input class="option-input" name="q_${q.id}" type="radio" value="${optIdx}" />
                      <span class="option-text">${escapeHTML(opt)}</span>
                    </label>
                  `).join('')}
                </div>
            `;
        } else if (q.type === 'checkbox') {
            innerHTML += `
                <div class="options-grid">
                  ${(q.options || []).map((opt, optIdx) => `
                    <label class="option-card">
                      <input class="option-input" name="q_${q.id}" type="checkbox" value="${optIdx}" />
                      <span class="option-text">${escapeHTML(opt)}</span>
                    </label>
                  `).join('')}
                </div>
            `;
        } else if (q.type === 'essay') {
            innerHTML += `
                <div class="essay-container">
                  <label class="essay-label">Câu trả lời của bạn</label>
                  <textarea class="autosize-textarea" id="essay-${q.id}" data-qid="${q.id}" data-qidx="${idx + 1}"
                    placeholder="Hãy trình bày chi tiết câu trả lời của bạn..." maxlength="2000"></textarea>
                  <div class="char-counter-container">
                    <p class="essay-hint">Khuyên dùng tối thiểu 200 từ.</p>
                    <p class="char-counter" id="counter-${q.id}">0 / 2000 ký tự</p>
                  </div>
                </div>
            `;
        }

        qCard.innerHTML = innerHTML;
        questionsContainer.appendChild(qCard);
    });
}

function initEventHandlers() {
    // 1. Radio / Checkbox inputs
    document.querySelectorAll('.option-input').forEach(input => {
        input.addEventListener('change', (e) => {
            const qId = e.target.getAttribute('name').replace('q_', '');
            const value = parseInt(e.target.value);

            const q = currentQuestions.find(x => x.id === qId);
            if (!q) return;

            if (e.target.type === 'radio') {
                answers[qId] = value;
                // clean others in option list
                document.querySelectorAll(`input[name="q_${qId}"]`).forEach(radio => {
                    const parent = radio.closest('.option-card');
                    if (parent) parent.className = 'option-card';
                });
            } else if (e.target.type === 'checkbox') {
                const checkedList = Array.from(document.querySelectorAll(`input[name="q_${qId}"]:checked`)).map(el => parseInt(el.value));
                answers[qId] = checkedList;
            }

            // Render active styling
            document.querySelectorAll(`input[name="q_${qId}"]`).forEach(inp => {
                const parent = inp.closest('.option-card');
                if (parent) {
                    if (inp.checked) {
                        parent.className = 'option-card selected';
                    } else {
                        parent.className = 'option-card';
                    }
                }
            });

            updateExamStatus();
        });
    });

    // 2. Textarea inputs
    document.querySelectorAll('.autosize-textarea').forEach(textarea => {
        const qId = textarea.getAttribute('data-qid');
        const charCounter = document.getElementById(`counter-${qId}`);

        textarea.addEventListener('input', () => {
            let val = textarea.value;
            if (val.length > 2000) {
                val = val.substring(0, 2000);
                textarea.value = val;
            }
            answers[qId] = val;
            if (charCounter) {
                charCounter.textContent = `${val.length} / 2000 ký tự`;
                if (val.length >= 2000) {
                    charCounter.style.color = '#ba1a1a';
                    charCounter.style.fontWeight = 'bold';
                } else {
                    charCounter.style.color = '';
                    charCounter.style.fontWeight = '';
                }
            }
            autosizeTextarea(textarea);
            updateExamStatus();
        });
    });
}

// Previous button action
document.getElementById('prevQuestionBtn').addEventListener('click', () => {
    if (currentQuestionIdx > 1) {
        const el = document.getElementById(`q-${currentQuestionIdx - 1}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
});

// Autosave Logic
function setSavingState() {
    const iconTop = document.getElementById('saveIconTop');
    const iconFt = document.getElementById('saveIconFooter');
    if (iconTop) {
        iconTop.textContent = 'sync';
        iconTop.classList.add('icon-spin');
    }
    if (iconFt) {
        iconFt.textContent = 'sync';
        iconFt.classList.add('icon-spin');
    }
    const statusTop = document.getElementById('saveStatusTop');
    const statusFooter = document.getElementById('saveStatusFooter');
    if (statusTop) statusTop.textContent = 'Đang lưu...';
    if (statusFooter) statusFooter.textContent = 'Đang lưu...';
}

function setSavedState() {
    const now = new Date();
    const hh = now.getHours().toString().padStart(2, '0');
    const mm = now.getMinutes().toString().padStart(2, '0');
    const iconTop = document.getElementById('saveIconTop');
    const iconFt = document.getElementById('saveIconFooter');
    if (iconTop) {
        iconTop.textContent = 'cloud_done';
        iconTop.classList.remove('icon-spin');
    }
    if (iconFt) {
        iconFt.textContent = 'cloud_done';
        iconFt.classList.remove('icon-spin');
    }
    const statusTop = document.getElementById('saveStatusTop');
    const statusFooter = document.getElementById('saveStatusFooter');
    if (statusTop) statusTop.textContent = `Đã lưu lúc ${hh}:${mm}`;
    if (statusFooter) statusFooter.textContent = `Đã lưu lúc ${hh}:${mm}`;
}

function autosave() {
    setSavingState();
    sessionStorage.setItem('answers', JSON.stringify(answers));
    setTimeout(setSavedState, 600);
}
setInterval(autosave, 10000);

// Load cached answers on load if present
function loadCachedAnswers() {
    const cached = sessionStorage.getItem('answers');
    if (cached) {
        answers = JSON.parse(cached);

        currentQuestions.forEach(q => {
            const ans = answers[q.id];
            if (q.type === 'radio') {
                if (ans !== '' && ans !== null && ans !== undefined) {
                    const radio = document.querySelector(`input[name="q_${q.id}"][value="${ans}"]`);
                    if (radio) radio.checked = true;
                }
            } else if (q.type === 'checkbox' && Array.isArray(ans)) {
                ans.forEach(val => {
                    const cb = document.querySelector(`input[name="q_${q.id}"][value="${val}"]`);
                    if (cb) cb.checked = true;
                });
            } else if (q.type === 'essay') {
                const textarea = document.getElementById(`essay-${q.id}`);
                const charCounter = document.getElementById(`counter-${q.id}`);
                if (textarea && ans) {
                    let textVal = ans;
                    if (textVal.length > 2000) textVal = textVal.substring(0, 2000);
                    textarea.value = textVal;
                    if (charCounter) {
                        charCounter.textContent = `${textVal.length} / 2000 ký tự`;
                        if (textVal.length >= 2000) {
                            charCounter.style.color = '#ba1a1a';
                            charCounter.style.fontWeight = 'bold';
                        }
                    }
                    autosizeTextarea(textarea);
                }
            }
        });

        // Refresh styling classes
        document.querySelectorAll('.option-input').forEach(inp => {
            const parent = inp.closest('.option-card');
            if (parent) {
                if (inp.checked) {
                    parent.className = 'option-card selected';
                } else {
                    parent.className = 'option-card';
                }
            }
        });
    }
    updateExamStatus();
}

// Anti-Cheat (Visibility check)
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        const toast = document.getElementById('antiCheatToast');
        if (toast) {
            toast.classList.add('show');
            setTimeout(hideToast, 5000);
        }
    }
});

function hideToast() {
    const toast = document.getElementById('antiCheatToast');
    if (toast) toast.classList.remove('show');
}

// Modal triggers
function showSubmitModal() {
    let answeredCount = 0;
    for (let i = 1; i <= totalQuestions; i++) {
        if (isQuestionAnswered(i)) answeredCount++;
    }
    document.getElementById('submitModalText').textContent = `Bạn đã hoàn thành ${answeredCount} trên tổng số ${totalQuestions} câu hỏi. Bạn có chắc chắn muốn nộp bài ngay bây giờ không? Sau khi nộp bạn không thể chỉnh sửa.`;

    const modal = document.getElementById('submitModal');
    const content = document.getElementById('modalContent');
    if (modal && content) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        setTimeout(() => {
            content.classList.remove('scale-95', 'opacity-0');
            content.classList.add('scale-100', 'opacity-100');
        }, 10);
    }
}

// Expose globally so button onclick handler can find it
window.showSubmitModal = showSubmitModal;

function hideSubmitModal() {
    const modal = document.getElementById('submitModal');
    const content = document.getElementById('modalContent');
    if (modal && content) {
        content.classList.add('scale-95', 'opacity-0');
        content.classList.remove('scale-100', 'opacity-100');
        setTimeout(() => {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
        }, 300);
    }
}

// Expose globally
window.hideSubmitModal = hideSubmitModal;

// Scoring Engine
function calculateScore() {
    let scoreEarned = 0;
    let totalPoints = 0;

    currentQuestions.forEach(q => {
        totalPoints += q.points || 10;
        const ans = answers[q.id];

        if (q.type === 'radio') {
            if (ans !== '' && ans !== null && ans !== undefined) {
                if (parseInt(ans) === parseInt(q.correct)) {
                    scoreEarned += q.points || 10;
                }
            }
        } else if (q.type === 'checkbox') {
            if (Array.isArray(ans) && Array.isArray(q.correct)) {
                const correctSorted = [...q.correct].map(Number).sort();
                const ansSorted = [...ans].map(Number).sort();
                const isCorrect = correctSorted.length === ansSorted.length && 
                                  correctSorted.every((val, idx) => val === ansSorted[idx]);
                if (isCorrect) {
                    scoreEarned += q.points || 10;
                }
            }
        }
    });

    return { scoreEarned, totalPoints };
}

// Submission logic
function submitExamData() {
    const timeUsed = totalDuration - timeLeft;
    const { scoreEarned, totalPoints } = calculateScore();

    const resultObj = {
        answers: answers,
        timeUsed: timeUsed,
        submittedAt: new Date().toISOString(),
        score: `${scoreEarned} / ${totalPoints}`,
        name: candidate ? candidate.name : 'Ẩn danh',
        email: candidate ? candidate.email : '',
        position: candidate ? candidate.position : '',
        testId: testId,
        testTitle: currentTest.title,
        id: Date.now().toString()
    };

    sessionStorage.setItem('result', JSON.stringify(resultObj));
    sessionStorage.setItem('submitted', 'true');

    // Lưu vào localStorage cho phân hệ Admin đọc
    const allResults = JSON.parse(localStorage.getItem('candidate_results') || '[]');
    allResults.push(resultObj);
    localStorage.setItem('candidate_results', JSON.stringify(allResults));

    window.location.href = 'result.html';
}

document.getElementById('confirmSubmitBtn').addEventListener('click', () => {
    submitExamData();
});

function autoSubmitExam() {
    alert('Thời gian làm bài đã hết! Bài thi của bạn sẽ tự động nộp.');
    submitExamData();
}

// Mobile sidebar toggle
function toggleSidebar() {
    const sidebar = document.getElementById('examSidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar && overlay) {
        sidebar.classList.toggle('sidebar-open');
        overlay.classList.toggle('active');
    }
}

// Run initial renderings
renderQuestions();
buildNavigator();
initEventHandlers();
loadCachedAnswers();
setupObserver();
