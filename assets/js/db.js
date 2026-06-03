(function() {
  // Check and seed tests if they do not exist or if seeding version is outdated
  const currentTests = localStorage.getItem('tests');
  if (!currentTests || currentTests === '[]' || !localStorage.getItem('tests_seeded_v5')) {
    const defaultTests = [
      {
        id: "test_wordpress",
        title: "WordPress Developer",
        timeLimit: 30,
        createdAt: new Date().toISOString(),
        questions: [
          {
            id: 'q_wp_1',
            content: 'Hàm the_content() trong WordPress có chức năng chính là gì?',
            type: 'radio',
            options: [
              'Hiển thị tiêu đề của bài viết hiện tại.',
              'Hiển thị nội dung của bài viết hiện tại.',
              'Lấy nội dung bài viết để trả về giá trị sử dụng trong mã PHP.',
              'Cập nhật nội dung bài viết vào cơ sở dữ liệu.'
            ],
            correct: 1,
            category: 'Wordpress',
            level: 'Junior',
            points: 10,
            explanation: 'Hàm the_content() hiển thị nội dung bài viết.',
            createdAt: new Date().toISOString()
          },
          {
            id: 'q_wp_2',
            content: 'Các kiểu bài viết (Post Types) nào sau đây là mặc định trong WordPress?',
            type: 'checkbox',
            options: [
              'Bài viết (Post)',
              'Trang (Page)',
              'Sản phẩm (Product)',
              'Tệp tin đính kèm (Attachment)'
            ],
            correct: [0, 1, 3],
            category: 'Wordpress',
            level: 'Junior',
            points: 20,
            explanation: 'Post, Page, Attachment là các mặc định. Product thường do WooCommerce thêm vào.',
            createdAt: new Date().toISOString()
          },
          {
            id: 'q_wp_3',
            content: 'Hãy trình bày chi tiết quy trình của bạn để tối ưu hóa tốc độ của một trang web WordPress đang gặp tình trạng tải chậm.',
            type: 'essay',
            options: [],
            correct: null,
            category: 'Wordpress',
            level: 'Middle',
            points: 50,
            explanation: 'Sử dụng caching plugin, tối ưu ảnh, CDN, dọn dẹp database, tối ưu hosting.',
            createdAt: new Date().toISOString()
          }
        ]
      },
      {
        id: "test_frontend",
        title: "Frontend Developer",
        timeLimit: 45,
        createdAt: new Date().toISOString(),
        questions: [
          { 
            id: 'q_fe_1', 
            content: 'Phương thức nào dưới đây dùng để thêm một phần tử vào cuối mảng trong JavaScript?', 
            type: 'radio', 
            options: ['push()', 'pop()', 'shift()', 'unshift()'], 
            correct: 0, 
            category: 'JS', 
            level: 'Fresher', 
            points: 10, 
            explanation: 'push() được sử dụng để thêm một hoặc nhiều phần tử vào cuối mảng và trả về chiều dài mới của mảng.',
            createdAt: new Date().toISOString() 
          },
          { 
            id: 'q_fe_2', 
            content: 'Thẻ nào sau đây là thẻ Semantic HTML5? (Chọn tất cả đáp án đúng)', 
            type: 'checkbox', 
            options: ['<div>', '<article>', '<span>', '<section>'], 
            correct: [1, 3], 
            category: 'HTML', 
            level: 'Junior', 
            points: 10, 
            explanation: 'article và section là các thẻ mang tính ngữ nghĩa (semantic) được giới thiệu trong HTML5.',
            createdAt: new Date().toISOString() 
          },
          { 
            id: 'q_fe_3', 
            content: 'Giải thích nguyên lý hoạt động của Virtual DOM trong React và tại sao nó giúp tăng hiệu suất.', 
            type: 'essay', 
            options: [],
            correct: null,
            category: 'React', 
            level: 'Senior', 
            points: 20, 
            explanation: 'Virtual DOM là bản sao nhẹ của DOM thật. React so sánh sự thay đổi trên Virtual DOM trước khi cập nhật lên DOM thật.',
            createdAt: new Date().toISOString() 
          }
        ]
      },
      {
        id: "test_backend",
        title: "PHP/Backend Developer",
        timeLimit: 40,
        createdAt: new Date().toISOString(),
        questions: [
          { 
            id: 'q_be_1', 
            content: 'Trong PHP, hàm nào được sử dụng để đọc toàn bộ nội dung của một file vào một chuỗi?', 
            type: 'radio', 
            options: ['file_get_contents()', 'fopen()', 'fread()', 'file()'], 
            correct: 0, 
            category: 'PHP', 
            level: 'Middle', 
            points: 10, 
            explanation: 'file_get_contents() đọc toàn bộ file vào string.',
            createdAt: new Date().toISOString() 
          },
          { 
            id: 'q_be_2', 
            content: 'Trình bày cách ngăn chặn lỗ hổng SQL Injection khi thao tác với cơ sở dữ liệu MySQL bằng PHP.', 
            type: 'essay',
            options: [],
            correct: null,
            category: 'PHP', 
            level: 'Middle', 
            points: 15, 
            explanation: 'Sử dụng Prepared Statements với PDO hoặc MySQLi thay vì ghép chuỗi câu lệnh SQL trực tiếp.',
            createdAt: new Date().toISOString() 
          }
        ]
      }
    ];
    localStorage.setItem('tests', JSON.stringify(defaultTests));
    localStorage.setItem('tests_seeded_v5', 'true');
  }
})();

// Global database access methods
window.DB = {
  getTests: function() {
    return JSON.parse(localStorage.getItem('tests') || '[]');
  },
  saveTests: function(tests) {
    localStorage.setItem('tests', JSON.stringify(tests));
  },
  getTest: function(id) {
    const tests = this.getTests();
    return tests.find(t => t.id === id);
  },
  saveTest: function(test) {
    const tests = this.getTests();
    const idx = tests.findIndex(t => t.id === test.id);
    if (idx !== -1) {
      tests[idx] = test;
    } else {
      tests.push(test);
    }
    this.saveTests(tests);
  },
  deleteTest: function(id) {
    let tests = this.getTests();
    tests = tests.filter(t => t.id !== id);
    this.saveTests(tests);
    if (this.getPrimaryTestId() === id) {
      localStorage.removeItem('primary_test_id');
    }
  },
  getPrimaryTestId: function() {
    return localStorage.getItem('primary_test_id');
  },
  setPrimaryTestId: function(id) {
    if (id) {
      localStorage.setItem('primary_test_id', id);
    } else {
      localStorage.removeItem('primary_test_id');
    }
  },
  getPrimaryTest: function() {
    const id = this.getPrimaryTestId();
    if (!id) {
      // Return the first available test if no primary is set (fallback)
      const tests = this.getTests();
      return tests.length > 0 ? tests[0] : null;
    }
    return this.getTest(id);
  }
};
