// Set submitted state
sessionStorage.setItem('submitted', 'true');

// Fade-in on load
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => { document.body.style.opacity = '1'; }, 80);
});

// Load data from sessionStorage
const candidate = JSON.parse(sessionStorage.getItem('candidate') || 'null');
const result    = JSON.parse(sessionStorage.getItem('result')    || 'null');

if (!candidate || !result) {
  window.location.href = 'index.html';
} else {
  // Candidate info
  document.getElementById('candidateName').textContent     = candidate.name;
  document.getElementById('candidateEmail').textContent    = candidate.email;
  document.getElementById('candidatePosition').textContent = candidate.testTitle || '—';
  document.getElementById('testTitleVal').textContent     = result.testTitle || candidate.testTitle || '—';

  // Completion time: "20/05/2026 lúc 14:32"
  const dt = new Date(result.submittedAt);
  const d  = String(dt.getDate()).padStart(2,'0');
  const mo = String(dt.getMonth()+1).padStart(2,'0');
  const y  = dt.getFullYear();
  const hh = String(dt.getHours()).padStart(2,'0');
  const mi = String(dt.getMinutes()).padStart(2,'0');
  document.getElementById('completionTime').textContent = `${d}/${mo}/${y} lúc ${hh}:${mi}`;

  // Time used: "14 phút 30 giây"
  const totalSecs = result.timeUsed || 0;
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  document.getElementById('timeUsed').textContent = `${mins} phút ${secs} giây`;

  // Score
  document.getElementById('scorePill').textContent = `Điểm trắc nghiệm: ${result.score}`;

  // AI Feedback — simple rule-based (no API needed)
  const scoreNum = parseInt((result.score || '0').split('/')[0]);
  let feedback = '';
  if (scoreNum >= 8) {
    feedback = 'Bạn thể hiện kiến thức vững chắc. Kết quả trắc nghiệm rất tốt. Ban Nhân sự sẽ xem xét phần tự luận để hoàn thiện đánh giá.';
  } else if (scoreNum >= 5) {
    feedback = 'Bạn có nền tảng kiến thức khá tốt. Một số điểm nhận thức cần củng cố thêm. Phần tự luận sẽ được đánh giá bổ sung bởi Ban Nhân sự.';
  } else {
    feedback = 'Bạn đã hoàn thành bài đánh giá. Ban Nhân sự sẽ xem xét toàn bộ bài làm bao gồm cả phần tự luận để có đánh giá toàn diện nhất.';
  }
  document.getElementById('aiFeedback').textContent = feedback;
}

// Test code generation / retrieval
let testCode = sessionStorage.getItem('testCode');
if (!testCode) {
  const now  = new Date();
  const yyyy = now.getFullYear();
  const mm   = String(now.getMonth()+1).padStart(2,'0');
  const dd   = String(now.getDate()).padStart(2,'0');
  const rand = String(Math.floor(Math.random()*9999)).padStart(4,'0');
  testCode = `TEST-${yyyy}${mm}${dd}-${rand}`;
  sessionStorage.setItem('testCode', testCode);
}
document.getElementById('test-id').textContent = testCode;

// Copy to clipboard
function copyTestId() {
  const code = document.getElementById('test-id').textContent;
  navigator.clipboard.writeText(code).then(() => {
    const lbl = document.getElementById('copyLabel');
    const btn = document.getElementById('copyBtn');
    lbl.textContent = 'Đã sao chép!';
    lbl.style.color = '#16a34a';
    btn.querySelector('.material-symbols-outlined').textContent = 'done';
    btn.querySelector('.material-symbols-outlined').style.color = '#16a34a';
    setTimeout(() => {
      lbl.textContent = 'Sao chép';
      lbl.style.color = '';
      btn.querySelector('.material-symbols-outlined').textContent = 'content_copy';
      btn.querySelector('.material-symbols-outlined').style.color = '';
    }, 2500);
  });
}

// Back to home
document.getElementById('btnBackHome').addEventListener('click', () => {
  sessionStorage.clear();
  window.location.href = 'index.html';
});

// Helper to escape HTML for PDF output
  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;')
              .replace(/"/g, '&quot;')
              .replace(/'/g, '&#039;');
  }

  // Helper to determine status
  function getStatus(r) {
    let hasEssay = false;
    if (r.answers) {
        hasEssay = Object.values(r.answers).some(ans => typeof ans === 'string' && ans.length > 20);
    }
    if (!r.score) return 'PENDING';
    const parts = r.score.split('/');
    if (parts.length === 2) {
        const earned = parseFloat(parts[0].trim());
        const total = parseFloat(parts[1].trim());
        if (!isNaN(earned) && !isNaN(total) && total > 0) {
            if (earned >= total * 0.5) return 'PASS';
            return 'FAIL';
        }
    }
    let sc = parseFloat(r.score);
    if (isNaN(sc)) return 'PENDING';
    if (sc >= 5) return 'PASS';
    return 'FAIL';
  }

  // Download actual PDF
  function downloadPDF() {
    const btn = document.querySelector('.btn-outline');
    const originalText = btn.innerHTML;
    
    // Loading state
    btn.disabled = true;
    btn.innerHTML = `<span class="material-symbols-outlined" style="font-size:18px; animation: spin 1s linear infinite;">sync</span> Đang tạo PDF...
                     <style>@keyframes spin { 100% { transform: rotate(360deg); } }</style>`;

    setTimeout(() => {
      // Find the test from the database
      const activeTestId = result.testId || candidate.testId;
      const test = window.DB ? window.DB.getTest(activeTestId) : null;

      // Create container element
      const container = document.createElement('div');
      container.style.padding = '35px';
      container.style.fontFamily = 'Arial, sans-serif';
      container.style.color = '#333';
      container.style.backgroundColor = '#fff';

      // Format Date
      const dt = new Date(result.submittedAt);
      const d  = String(dt.getDate()).padStart(2,'0');
      const mo = String(dt.getMonth()+1).padStart(2,'0');
      const y  = dt.getFullYear();
      const hh = String(dt.getHours()).padStart(2,'0');
      const mi = String(dt.getMinutes()).padStart(2,'0');
      const dateStr = `${d}/${mo}/${y} lúc ${hh}:${mi}`;

      // Time used
      const totalSecs = result.timeUsed || 0;
      const mins = Math.floor(totalSecs / 60);
      const secs = totalSecs % 60;
      const timeStr = `${mins} phút ${secs} giây`;

      const testTitle = result.testTitle || candidate.testTitle || 'Bài kiểm tra';
      const status = getStatus(result);

      let statusBadgeColor = '#8592a3';
      let statusText = 'CHỜ ĐÁNH GIÁ (PENDING)';
      if (status === 'PASS') {
        statusBadgeColor = '#28a745';
        statusText = 'ĐẠT (PASS)';
      } else if (status === 'FAIL') {
        statusBadgeColor = '#dc3545';
        statusText = 'KHÔNG ĐẠT (FAIL)';
      }

      let html = `
        <div style="border-bottom: 2px solid #5f61e6; padding-bottom: 15px; margin-bottom: 25px; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <h2 style="color: #5f61e6; margin: 0; font-size: 24px; font-weight: bold; letter-spacing: 1px; font-family: Arial, sans-serif;">NRTEST</h2>
            <span style="font-size: 12px; color: #777;">Hệ thống đào tạo & đánh giá nội bộ NRtest</span>
          </div>
          <div style="text-align: right;">
            <h3 style="margin: 0; color: #555; font-size: 16px;">BÁO CÁO KẾT QUẢ THI</h3>
            <span style="font-size: 12px; color: #777; font-weight: bold;">Mã bài thi: ${testCode}</span>
          </div>
        </div>

        <div style="margin-bottom: 25px;">
          <h4 style="margin: 0 0 12px 0; color: #5f61e6; border-left: 4px solid #5f61e6; padding-left: 8px; font-size: 15px;">Thông tin nhân sự</h4>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 6px 0; width: 120px; font-weight: bold; color: #555;">Họ và tên:</td>
              <td style="padding: 6px 0; color: #333;">${candidate.name || 'Ẩn danh'}</td>
              <td style="padding: 6px 0; width: 120px; font-weight: bold; color: #555;">Chuyên đề đánh giá:</td>
              <td style="padding: 6px 0; color: #333;">${candidate.position || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; font-weight: bold; color: #555;">Email:</td>
              <td style="padding: 6px 0; color: #333;">${candidate.email || 'N/A'}</td>
              <td style="padding: 6px 0; font-weight: bold; color: #555;">Tên bài test:</td>
              <td style="padding: 6px 0; color: #333;">${testTitle}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; font-weight: bold; color: #555;">Số điện thoại:</td>
              <td style="padding: 6px 0; color: #333;">${candidate.phone || 'N/A'}</td>
              <td style="padding: 6px 0; font-weight: bold; color: #555;">Thời gian thi:</td>
              <td style="padding: 6px 0; color: #333;">${dateStr}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; font-weight: bold; color: #555;">Thời gian làm:</td>
              <td style="padding: 6px 0; color: #333;">${timeStr}</td>
              <td style="padding: 6px 0; font-weight: bold; color: #555;">Tổng điểm:</td>
              <td style="padding: 6px 0; color: #333; font-weight: bold; font-size: 15px;">${result.score || '0'}</td>
            </tr>
          </table>
        </div>

        <div style="background-color: #f8f9fa; border: 1px solid #e9ecef; border-radius: 8px; padding: 15px; margin-bottom: 25px; display: flex; align-items: center; justify-content: space-between;">
          <div style="width: 65%;">
            <h5 style="margin: 0 0 5px 0; font-size: 13px; color: #777; text-transform: uppercase; letter-spacing: 0.5px;">Trạng thái đánh giá</h5>
            <span style="background-color: ${statusBadgeColor}; color: white; padding: 4px 10px; border-radius: 4px; font-weight: bold; font-size: 12px; display: inline-block;">${statusText}</span>
            <div style="margin-top: 10px; font-size: 13px; color: #555; line-height: 1.5;">
              <strong>Nhận xét:</strong> ${document.getElementById('aiFeedback').textContent}
            </div>
          </div>
          <div style="text-align: center; width: 30%; border-left: 1px solid #dee2e6; padding-left: 15px;">
            <span style="font-size: 12px; color: #777; display: block; text-transform: uppercase; margin-bottom: 5px;">ĐIỂM SỐ</span>
            <span style="font-size: 32px; font-weight: bold; color: #5f61e6;">${result.score || '0'}</span>
          </div>
        </div>

        <div>
          <h4 style="margin: 0 0 15px 0; color: #5f61e6; border-left: 4px solid #5f61e6; padding-left: 8px; font-size: 15px;">Chi tiết bài làm</h4>
      `;

      if (test && test.questions) {
        test.questions.forEach((q, idx) => {
          const ans = result.answers ? result.answers[q.id] : undefined;
          
          let correctnessLabel = '';
          let correctnessColor = '#777';
          let answerDetails = '';
          
          if (q.type === 'radio') {
            const isCorrect = parseInt(ans) === parseInt(q.correct);
            correctnessLabel = isCorrect ? 'ĐÚNG' : 'SAI';
            correctnessColor = isCorrect ? '#28a745' : '#dc3545';
            
            answerDetails = `<div style="margin-top: 8px;">`;
            q.options.forEach((opt, optIdx) => {
              const isSelected = parseInt(ans) === optIdx;
              const isCorrectOpt = parseInt(q.correct) === optIdx;
              let marker = '[ ] ';
              let color = '#333';
              let weight = 'normal';
              
              if (isSelected) {
                marker = '[x] ';
                color = isCorrect ? '#28a745' : '#dc3545';
                weight = 'bold';
              }
              
              if (isCorrectOpt && !isCorrect) {
                color = '#28a745';
                weight = 'bold';
              }
              
              answerDetails += `<div style="padding: 4px 0; font-size: 13px; color: ${color}; font-weight: ${weight};">${marker}${escapeHTML(opt)} ${isCorrectOpt ? ' (Đáp án đúng)' : ''}</div>`;
            });
            answerDetails += `</div>`;
          } else if (q.type === 'checkbox') {
            const correctSorted = [...q.correct].map(Number).sort();
            const ansSorted = Array.isArray(ans) ? [...ans].map(Number).sort() : [];
            const isCorrect = correctSorted.length === ansSorted.length && correctSorted.every((val, idx) => val === ansSorted[idx]);
            
            correctnessLabel = isCorrect ? 'ĐÚNG' : 'SAI';
            correctnessColor = isCorrect ? '#28a745' : '#dc3545';
            
            answerDetails = `<div style="margin-top: 8px;">`;
            q.options.forEach((opt, optIdx) => {
              const isSelected = ansSorted.includes(optIdx);
              const isCorrectOpt = q.correct.includes(optIdx);
              let marker = '[ ] ';
              let color = '#333';
              let weight = 'normal';
              
              if (isSelected) {
                marker = '[x] ';
                color = isCorrectOpt ? '#28a745' : '#dc3545';
                weight = 'bold';
              }
              
              if (isCorrectOpt && !isSelected) {
                color = '#28a745';
                weight = 'bold';
              }
              
              answerDetails += `<div style="padding: 4px 0; font-size: 13px; color: ${color}; font-weight: ${weight};">${marker}${escapeHTML(opt)} ${isCorrectOpt ? ' (Đáp án đúng)' : ''}</div>`;
            });
            answerDetails += `</div>`;
          } else if (q.type === 'essay') {
            correctnessLabel = 'TỰ LUẬN';
            correctnessColor = '#ffc107';
            
            answerDetails = `
              <div style="margin-top: 8px; padding: 10px; background-color: #fdfdfd; border: 1px dashed #dee2e6; border-radius: 5px; font-size: 13px; color: #333; white-space: pre-wrap; line-height: 1.5;">${ans ? escapeHTML(ans) : '<i>Không trả lời</i>'}</div>
            `;
          }
          
          html += `
            <div class="pdf-avoid-break" style="padding: 15px; border: 1px solid #e9ecef; border-radius: 6px; margin-bottom: 15px; page-break-inside: avoid; break-inside: avoid;">
              <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                <div style="font-weight: bold; font-size: 14px; width: 80%;">${idx + 1}. ${escapeHTML(q.content)}</div>
                <div style="text-align: right; white-space: nowrap;">
                  <span style="font-size: 11px; background-color: #f1f3f5; color: #495057; padding: 2px 6px; border-radius: 3px; font-weight: bold;">${q.points || 10} điểm</span>
                  <span style="font-size: 11px; background-color: ${correctnessColor}; color: ${correctnessLabel === 'TỰ LUẬN' ? '#212529' : 'white'}; padding: 2px 6px; border-radius: 3px; font-weight: bold; margin-left: 5px;">${correctnessLabel}</span>
                </div>
              </div>
              ${answerDetails}
            </div>
          `;
        });
      } else {
        // Fallback
        for(let key in result.answers) {
          const val = result.answers[key];
          let displayVal = Array.isArray(val) ? val.join(', ') : val;
          if(!displayVal) displayVal = '<i>Không trả lời</i>';
          else if(displayVal.length > 30 || displayVal.includes('\n')) {
            displayVal = `<div style="margin-top: 8px; padding: 10px; background-color: #fdfdfd; border: 1px dashed #dee2e6; border-radius: 5px; font-size: 13px; color: #333; white-space: pre-wrap; line-height: 1.5;">${escapeHTML(displayVal)}</div>`;
          }
          
          html += `
            <div class="pdf-avoid-break" style="padding: 15px; border: 1px solid #e9ecef; border-radius: 6px; margin-bottom: 15px; page-break-inside: avoid; break-inside: avoid;">
                <div style="font-weight: bold; font-size: 14px; margin-bottom: 8px;">Mã câu hỏi: ${escapeHTML(key)}</div>
                <div style="font-size: 12px; color: #777;">Câu trả lời:</div>
              <div>${displayVal}</div>
            </div>
          `;
        }
      }

      html += `
        </div>
        <div style="margin-top: 40px; border-top: 1px solid #dee2e6; padding-top: 15px; text-align: center; font-size: 11px; color: #999;">
          Tài liệu được kết xuất tự động từ hệ thống NRtest. Bản quyền © 2026.
        </div>
      `;
      
      container.innerHTML = html;
      
      const safeName = (candidate?.name || 'Nhan_su').replace(/\s+/g, '_');
      const fileName = `Ket_qua_${safeName}_${testCode}.pdf`;
      
      const opt = {
        margin:       [15, 15, 20, 15],
        filename:     fileName,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, logging: false },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak:    { mode: ['avoid-all', 'css', 'legacy'] }
      };
      
      html2pdf().set(opt).from(container).save().then(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;
      }).catch(err => {
        console.error(err);
        btn.innerHTML = originalText;
        btn.disabled = false;
        alert('Đã xảy ra lỗi khi tạo PDF.');
      });
    }, 150);
  }
