/**
 * DB-AI.JS - Client-side Mock Database for AI Auto Post Platform
 * Stores config, jobs, websites, prompts, webhooks, and publish logs in localStorage.
 * Simulates background queue worker processing.
 */

(function() {
  const DB_PREFIX = 'ai_post_';

  // Helper local storage wrappers
  function getStorage(key, defaultVal) {
    const val = localStorage.getItem(DB_PREFIX + key);
    return val ? JSON.parse(val) : defaultVal;
  }

  function setStorage(key, val) {
    localStorage.setItem(DB_PREFIX + key, JSON.stringify(val));
  }

  // --- MOCK DATA SEEDING ---
  const initialWebsites = [
    { id: 1, name: 'TechBlog Việt Nam', url: 'https://techblog.vn', username: 'admin', seoPlugin: 'RankMath', defaultCategory: 'Công nghệ', defaultStatus: 'Publish', connectionStatus: 'Connected', active: true },
    { id: 2, name: 'DevNews Share', url: 'https://devnews.org', username: 'wp_editor', seoPlugin: 'Yoast SEO', defaultCategory: 'Lập trình', defaultStatus: 'Draft', connectionStatus: 'Connected', active: true },
    { id: 3, name: 'Review Công Nghệ', url: 'https://reviewcongnghe.com', username: 'reviewer', seoPlugin: 'None', defaultCategory: 'Đánh giá', defaultStatus: 'Draft', connectionStatus: 'Failed', active: false }
  ];

  const initialPrompts = [
    { id: 1, name: 'Viết bài chuẩn SEO Tech', niche: 'Công nghệ', language: 'Tiếng Việt', active: true, systemPrompt: 'Bạn là chuyên gia viết bài chuẩn SEO, hành văn tự nhiên, cuốn hút...', userPrompt: 'Hãy viết một bài viết chuẩn SEO chi tiết về từ khóa: {keyword}. Có FAQ và CTA rõ ràng.' },
    { id: 2, name: 'English Tutorial Guide', niche: 'Programming', language: 'English', active: false, systemPrompt: 'You are an expert software developer and technical writer...', userPrompt: 'Write a step-by-step tutorial on: {keyword}. Include code snippets.' },
    { id: 3, name: 'Đánh giá sản phẩm chi tiết', niche: 'Review', language: 'Tiếng Việt', active: false, systemPrompt: 'Bạn là Reviewer công nghệ khách quan và có chiều sâu...', userPrompt: 'Viết bài review chi tiết về: {keyword}. Đánh giá ưu nhược điểm rõ ràng.' }
  ];

  const initialWebhooks = [
    { id: 'wh_1', source: 'Telegram Bot', event: 'keyword_received', payload: '{"keyword": "cách tối ưu website wordpress", "chat_id": 98765432}', status: 'Success', ip: '149.154.167.220', createdAt: '2026-06-03T10:45:00Z' },
    { id: 'wh_2', source: 'Telegram Bot', event: 'keyword_received', payload: '{"keyword": "lập trình python cơ bản", "chat_id": 98765432}', status: 'Success', ip: '149.154.167.221', createdAt: '2026-06-03T10:50:00Z' },
    { id: 'wh_3', source: 'System API', event: 'webhook_test', payload: '{"test": true}', status: 'Success', ip: '127.0.0.1', createdAt: '2026-06-03T11:00:00Z' },
    { id: 'wh_4', source: 'Zapier', event: 'keyword_received', payload: '{"keyword": "review iphone 17 pro max", "error_trigger": true}', status: 'Failed', ip: '54.210.23.45', createdAt: '2026-06-03T11:05:00Z' }
  ];

  const initialPublishLogs = [
    { id: 'pl_1', jobId: 101, website: 'https://techblog.vn', endpoint: '/wp-json/wp/v2/posts', httpStatus: 201, error: '', createdAt: '2026-06-03T10:15:00Z' },
    { id: 'pl_2', jobId: 102, website: 'https://devnews.org', endpoint: '/wp-json/wp/v2/posts', httpStatus: 401, error: 'Unauthorized: Invalid Application Password', createdAt: '2026-06-03T10:30:00Z' },
    { id: 'pl_3', jobId: 104, website: 'https://techblog.vn', endpoint: '/wp-json/wp/v2/posts', httpStatus: 201, error: '', createdAt: '2026-06-03T11:00:00Z' }
  ];

  const initialSettings = {
    aiProvider: 'gemini',
    apiKey: 'AIzaSyD-sample-key-1234567890abcdef',
    model: 'gemini-1.5-flash',
    temperature: 0.7,
    maxTokens: 4096,
    timeout: 60,
    botToken: '123456789:AAG_sample_bot_token_abcdef',
    webhookUrl: 'https://admin-autopost.com/webhook/telegram',
    secretToken: 'sec_token_998877',
    whitelistId: '98765432, 12345678',
    wpDefaultStatus: 'draft',
    wpDefaultCategory: 'General',
    wpDefaultSeoPlugin: 'RankMath',
    wpTimeout: 30,
    tokensUsed: 1542930,
    costUsed: 18.52
  };

  const initialJobs = [
    {
      id: 101,
      keyword: 'Cách tối ưu website WordPress bằng AI',
      keywordSecondary: 'tối ưu tốc độ wordpress, công cụ ai cho wordpress',
      websiteId: 1,
      websiteName: 'TechBlog Việt Nam',
      language: 'Tiếng Việt',
      postType: 'Bài viết Blog',
      tone: 'Chuyên nghiệp',
      status: 'completed',
      publishMode: 'Auto',
      progress: 100,
      createdAt: '2026-06-03T10:00:00Z',
      pipelineSteps: [
        { name: 'Phân tích keyword', status: 'success' },
        { name: 'Tạo outline', status: 'success' },
        { name: 'Viết bài', status: 'success' },
        { name: 'SEO optimize', status: 'success' },
        { name: 'Convert HTML', status: 'success' },
        { name: 'Upload ảnh', status: 'success' },
        { name: 'Đăng WordPress', status: 'success' }
      ],
      output: {
        seoTitle: 'Cách Tối Ưu Website WordPress Bằng AI Chuẩn SEO 2026',
        slug: 'cach-toi-uu-website-wordpress-bang-ai',
        metaDescription: 'Khám phá cách tối ưu hóa website WordPress bằng AI hiệu quả nhất giúp tăng tốc độ tải trang, viết bài chuẩn SEO tự động và tối ưu trải nghiệm người dùng.',
        excerpt: 'Sử dụng trí tuệ nhân tạo (AI) để tối ưu WordPress đang trở thành xu hướng tất yếu giúp nâng cao thứ hạng và hiệu suất website của bạn.',
        contentHtml: `<h2>1. Tại sao nên tối ưu WordPress bằng AI?</h2><p>Công nghệ Trí tuệ nhân tạo đang làm thay đổi cách chúng ta vận hành và quản lý website. Với các thuật toán thông minh, AI giúp phân tích cấu trúc trang, phát hiện các điểm nghẽn về tốc độ và tự động tạo nội dung chất lượng cao.</p><h2>2. Các bước tối ưu chi tiết</h2><ul><li><strong>Tự động hóa viết bài:</strong> AI phân tích keyword đối thủ và viết dàn ý chuẩn xác.</li><li><strong>Tối ưu hình ảnh:</strong> Tự động nén và tạo thẻ Alt chuẩn SEO.</li><li><strong>Cấu hình kỹ thuật:</strong> AI gợi ý các thẻ meta title, description phù hợp nhất với ngữ cảnh bài viết.</li></ul>`,
        faq: 'Q: AI có làm chậm website không?\nA: Không, AI chạy ở máy chủ bên ngoài và chỉ đẩy kết quả tối ưu vào WordPress qua API.',
        cta: 'Đăng ký sử dụng nền tảng AI Auto Post ngay hôm nay để tự động hóa 100% website của bạn!'
      }
    },
    {
      id: 102,
      keyword: 'Hướng dẫn học Python cho người mới',
      keywordSecondary: 'tự học python, lập trình python cơ bản',
      websiteId: 2,
      websiteName: 'DevNews Share',
      language: 'Tiếng Việt',
      postType: 'Hướng dẫn',
      tone: 'Thân thiện',
      status: 'failed',
      publishMode: 'Auto',
      progress: 85,
      createdAt: '2026-06-03T10:20:00Z',
      error: 'WP API Error (401): Unauthorized. Vui lòng kiểm tra lại Application Password.',
      pipelineSteps: [
        { name: 'Phân tích keyword', status: 'success' },
        { name: 'Tạo outline', status: 'success' },
        { name: 'Viết bài', status: 'success' },
        { name: 'SEO optimize', status: 'success' },
        { name: 'Convert HTML', status: 'success' },
        { name: 'Upload ảnh', status: 'success' },
        { name: 'Đăng WordPress', status: 'failed', error: 'Unauthorized: Invalid Application Password' }
      ]
    },
    {
      id: 103,
      keyword: 'Review Gemini 1.5 Pro chi tiết',
      keywordSecondary: 'đánh giá gemini 1.5 pro, tính năng gemini mới',
      websiteId: 3,
      websiteName: 'Review Công Nghệ',
      language: 'Tiếng Việt',
      postType: 'Đánh giá sản phẩm',
      tone: 'Khách quan',
      status: 'writing',
      publishMode: 'Manual',
      progress: 40,
      createdAt: '2026-06-03T11:10:00Z',
      pipelineSteps: [
        { name: 'Phân tích keyword', status: 'success' },
        { name: 'Tạo outline', status: 'success' },
        { name: 'Viết bài', status: 'active' },
        { name: 'SEO optimize', status: 'pending' },
        { name: 'Convert HTML', status: 'pending' },
        { name: 'Upload ảnh', status: 'pending' },
        { name: 'Đăng WordPress', status: 'pending' }
      ]
    },
    {
      id: 104,
      keyword: 'Mẹo viết prompt Midjourney cực đẹp',
      keywordSecondary: 'prompt midjourney v6, vẽ tranh ai đẹp',
      websiteId: 1,
      websiteName: 'TechBlog Việt Nam',
      language: 'Tiếng Việt',
      postType: 'Bài viết Blog',
      tone: 'Sáng tạo',
      status: 'needs_review',
      publishMode: 'Manual',
      progress: 90,
      createdAt: '2026-06-03T10:40:00Z',
      pipelineSteps: [
        { name: 'Phân tích keyword', status: 'success' },
        { name: 'Tạo outline', status: 'success' },
        { name: 'Viết bài', status: 'success' },
        { name: 'SEO optimize', status: 'success' },
        { name: 'Convert HTML', status: 'success' },
        { name: 'Upload ảnh', status: 'success' },
        { name: 'Đăng WordPress', status: 'pending' }
      ],
      output: {
        seoTitle: 'Cách Viết Prompt Midjourney Cực Đẹp Nhanh Chóng',
        slug: 'meo-viet-prompt-midjourney-dep',
        metaDescription: 'Hướng dẫn chi tiết các mẹo viết Prompt Midjourney chuyên nghiệp giúp tạo ra những bức ảnh nghệ thuật AI đỉnh cao.',
        excerpt: 'Nắm vững các tham số và cấu trúc Prompt Midjourney là chìa khóa mở ra tiềm năng thiết kế đồ họa không giới hạn.',
        contentHtml: `<h2>1. Cấu trúc Prompt Midjourney cơ bản</h2><p>Một prompt tốt luôn bao gồm: [Chủ thể] + [Chi tiết bối cảnh] + [Phong cách nghệ thuật] + [Tham số độ phân giải].</p><h2>2. Một số mẹo nâng cao</h2><ul><li>Sử dụng tham số --ar để căn chỉnh tỉ lệ khung hình mong muốn.</li><li>Sử dụng --stylize để quyết định độ sáng tạo nghệ thuật của bức ảnh.</li></ul>`,
        faq: 'Q: Tôi có cần tài khoản Pro để dùng Midjourney?\nA: Midjourney hiện cung cấp các gói dịch vụ trả phí, gói cơ bản là đủ để bạn trải nghiệm sáng tạo.',
        cta: 'Thử áp dụng ngay các công thức prompt này vào tài khoản Midjourney của bạn!'
      }
    },
    {
      id: 105,
      keyword: 'Học Machine Learning bắt đầu từ đâu',
      keywordSecondary: 'tự học machine learning, roadmap machine learning',
      websiteId: 2,
      websiteName: 'DevNews Share',
      language: 'Tiếng Việt',
      postType: 'Hướng dẫn',
      tone: 'Trang trọng',
      status: 'pending',
      publishMode: 'Auto',
      progress: 0,
      createdAt: '2026-06-03T11:20:00Z',
      pipelineSteps: [
        { name: 'Phân tích keyword', status: 'pending' },
        { name: 'Tạo outline', status: 'pending' },
        { name: 'Viết bài', status: 'pending' },
        { name: 'SEO optimize', status: 'pending' },
        { name: 'Convert HTML', status: 'pending' },
        { name: 'Upload ảnh', status: 'pending' },
        { name: 'Đăng WordPress', status: 'pending' }
      ]
    },
    {
      id: 106,
      keyword: 'Top 10 Plugin WordPress miễn phí 2026',
      keywordSecondary: 'plugin wordpress cần thiết, plugin seo wordpress',
      websiteId: 1,
      websiteName: 'TechBlog Việt Nam',
      language: 'Tiếng Việt',
      postType: 'Bài viết Blog',
      tone: 'Chuyên nghiệp',
      status: 'seo_optimizing',
      progress: 60,
      createdAt: '2026-06-03T11:15:00Z',
      pipelineSteps: [
        { name: 'Phân tích keyword', status: 'success' },
        { name: 'Tạo outline', status: 'success' },
        { name: 'Viết bài', status: 'success' },
        { name: 'SEO optimize', status: 'active' },
        { name: 'Convert HTML', status: 'pending' },
        { name: 'Upload ảnh', status: 'pending' },
        { name: 'Đăng WordPress', status: 'pending' }
      ]
    },
    {
      id: 107,
      keyword: 'Xu hướng AI trong phát triển web 2026',
      keywordSecondary: 'ai web dev trends, ai code assistant 2026',
      websiteId: 2,
      websiteName: 'DevNews Share',
      language: 'Tiếng Việt',
      postType: 'Bài viết Blog',
      tone: 'Chuyên nghiệp',
      status: 'publishing',
      progress: 88,
      createdAt: '2026-06-03T11:18:00Z',
      pipelineSteps: [
        { name: 'Phân tích keyword', status: 'success' },
        { name: 'Tạo outline', status: 'success' },
        { name: 'Viết bài', status: 'success' },
        { name: 'SEO optimize', status: 'success' },
        { name: 'Convert HTML', status: 'success' },
        { name: 'Upload ảnh', status: 'success' },
        { name: 'Đăng WordPress', status: 'active' }
      ]
    }
  ];

  // Seed storage
  if (!localStorage.getItem(DB_PREFIX + 'seeded')) {
    setStorage('websites', initialWebsites);
    setStorage('prompts', initialPrompts);
    setStorage('webhooks', initialWebhooks);
    setStorage('publish_logs', initialPublishLogs);
    setStorage('settings', initialSettings);
    setStorage('jobs', initialJobs);
    localStorage.setItem(DB_PREFIX + 'seeded', 'true');
  }

  // --- API INTERFACE ---
  window.DB_AI = {
    // Settings
    getSettings: () => getStorage('settings', initialSettings),
    saveSettings: (settings) => {
      const current = window.DB_AI.getSettings();
      setStorage('settings', { ...current, ...settings });
      return true;
    },

    // Jobs
    getJobs: () => getStorage('jobs', []),
    getJob: (id) => {
      const jobs = window.DB_AI.getJobs();
      return jobs.find(j => j.id == id);
    },
    saveJob: (job) => {
      const jobs = window.DB_AI.getJobs();
      const index = jobs.findIndex(j => j.id == job.id);
      if (index >= 0) {
        jobs[index] = job;
      } else {
        jobs.push(job);
      }
      setStorage('jobs', jobs);
      return job;
    },
    deleteJob: (id) => {
      let jobs = window.DB_AI.getJobs();
      jobs = jobs.filter(j => j.id != id);
      setStorage('jobs', jobs);
      return true;
    },

    // Websites
    getWebsites: () => getStorage('websites', []),
    saveWebsite: (site) => {
      const sites = window.DB_AI.getWebsites();
      if (!site.id) {
        site.id = sites.length > 0 ? Math.max(...sites.map(s => s.id)) + 1 : 1;
        site.connectionStatus = 'Pending';
        site.active = true;
        sites.push(site);
      } else {
        const idx = sites.findIndex(s => s.id == site.id);
        if (idx >= 0) {
          sites[idx] = { ...sites[idx], ...site };
        }
      }
      setStorage('websites', sites);
      return site;
    },
    deleteWebsite: (id) => {
      let sites = window.DB_AI.getWebsites();
      sites = sites.filter(s => s.id != id);
      setStorage('websites', sites);
      return true;
    },
    testWebsiteConnection: (id, callback) => {
      const sites = window.DB_AI.getWebsites();
      const idx = sites.findIndex(s => s.id == id);
      if (idx >= 0) {
        sites[idx].connectionStatus = 'Pending';
        setStorage('websites', sites);

        setTimeout(() => {
          const freshSites = window.DB_AI.getWebsites();
          const freshIdx = freshSites.findIndex(s => s.id == id);
          if (freshIdx >= 0) {
            // Mock connection check logic (TechBlog/DevNews succeed, Review fails)
            const isSuccess = freshSites[freshIdx].url.indexOf('reviewcongnghe') === -1;
            freshSites[freshIdx].connectionStatus = isSuccess ? 'Connected' : 'Failed';
            setStorage('websites', freshSites);
            if (callback) callback(isSuccess);
          }
        }, 1500);
      }
    },

    // Prompts
    getPrompts: () => getStorage('prompts', []),
    savePrompt: (prompt) => {
      const prompts = window.DB_AI.getPrompts();
      if (!prompt.id) {
        prompt.id = prompts.length > 0 ? Math.max(...prompts.map(p => p.id)) + 1 : 1;
        prompts.push(prompt);
      } else {
        const idx = prompts.findIndex(p => p.id == prompt.id);
        if (idx >= 0) prompts[idx] = prompt;
      }
      // If active, deactivate others
      if (prompt.active) {
        prompts.forEach(p => {
          if (p.id != prompt.id) p.active = false;
        });
      }
      setStorage('prompts', prompts);
      return prompt;
    },
    deletePrompt: (id) => {
      let prompts = window.DB_AI.getPrompts();
      prompts = prompts.filter(p => p.id != id);
      setStorage('prompts', prompts);
      return true;
    },

    // Webhooks
    getWebhooks: () => getStorage('webhooks', []),
    addWebhook: (hook) => {
      const hooks = window.DB_AI.getWebhooks();
      hook.id = 'wh_' + Date.now();
      hook.createdAt = new Date().toISOString();
      hooks.unshift(hook);
      setStorage('webhooks', hooks);
      return hook;
    },
    deleteWebhook: (id) => {
      let hooks = window.DB_AI.getWebhooks();
      hooks = hooks.filter(h => h.id != id);
      setStorage('webhooks', hooks);
      return true;
    },
    replayWebhook: (id, callback) => {
      const hooks = window.DB_AI.getWebhooks();
      const hook = hooks.find(h => h.id == id);
      if (hook) {
        try {
          const payload = JSON.parse(hook.payload);
          const keyword = payload.keyword || 'Keyword ngẫu nhiên ' + Math.floor(Math.random() * 100);
          
          // Create new pending job based on this webhook
          const sites = window.DB_AI.getWebsites();
          const targetSite = sites.length > 0 ? sites[0] : { id: 1, name: 'Default Site' };
          
          const newJob = {
            id: Date.now(),
            keyword: keyword,
            keywordSecondary: 'từ khóa phụ từ webhook, tối ưu từ khóa',
            websiteId: targetSite.id,
            websiteName: targetSite.name,
            language: 'Tiếng Việt',
            postType: 'Bài viết Blog',
            tone: 'Chuyên nghiệp',
            status: 'pending',
            publishMode: 'Auto',
            progress: 0,
            createdAt: new Date().toISOString(),
            pipelineSteps: [
              { name: 'Phân tích keyword', status: 'pending' },
              { name: 'Tạo outline', status: 'pending' },
              { name: 'Viết bài', status: 'pending' },
              { name: 'SEO optimize', status: 'pending' },
              { name: 'Convert HTML', status: 'pending' },
              { name: 'Upload ảnh', status: 'pending' },
              { name: 'Đăng WordPress', status: 'pending' }
            ]
          };
          
          window.DB_AI.saveJob(newJob);
          // Simulate queue run for this job
          window.DB_AI.simulateQueueJob(newJob.id);
          
          if (callback) callback(true, newJob);
        } catch (e) {
          if (callback) callback(false, null);
        }
      } else {
        if (callback) callback(false, null);
      }
    },

    // Publish Logs
    getPublishLogs: () => getStorage('publish_logs', []),
    addPublishLog: (log) => {
      const logs = window.DB_AI.getPublishLogs();
      log.id = 'pl_' + Date.now();
      log.createdAt = new Date().toISOString();
      logs.unshift(log);
      setStorage('publish_logs', logs);
      return log;
    },
    retryPublish: (logId, callback) => {
      const logs = window.DB_AI.getPublishLogs();
      const log = logs.find(l => l.id == logId);
      if (log) {
        setTimeout(() => {
          // Add a new log representing retry success
          const newLog = {
            id: 'pl_' + Date.now(),
            jobId: log.jobId,
            website: log.website,
            endpoint: log.endpoint,
            httpStatus: 201,
            error: '',
            createdAt: new Date().toISOString()
          };
          logs.unshift(newLog);
          setStorage('publish_logs', logs);
          
          // Also update the job status to completed if it was failed
          const job = window.DB_AI.getJob(log.jobId);
          if (job) {
            job.status = 'completed';
            job.progress = 100;
            job.error = '';
            if (job.pipelineSteps) {
              job.pipelineSteps.forEach(step => {
                step.status = 'success';
                step.error = '';
              });
            }
            job.output = {
              seoTitle: 'Bài viết tạo lại thành công cho ' + job.keyword,
              slug: 'bai-viet-moi-tao-' + Math.floor(Math.random() * 1000),
              metaDescription: 'SEO Meta description tự động cập nhật.',
              excerpt: 'Excerpt tóm tắt tự động.',
              contentHtml: '<p>Nội dung bài viết tạo lại thông qua retry publish API thành công hoàn toàn.</p>',
              faq: 'Q: Mẫu hỏi đáp?',
              cta: 'Kêu gọi hành động!'
            };
            window.DB_AI.saveJob(job);
          }
          
          if (callback) callback(true);
        }, 1500);
      } else {
        if (callback) callback(false);
      }
    },

    // Queue Simulator
    simulateQueueJob: (jobId, onStepCallback) => {
      let job = window.DB_AI.getJob(jobId);
      if (!job) return;

      const steps = [
        { name: 'Phân tích keyword', duration: 1500 },
        { name: 'Tạo outline', duration: 1500 },
        { name: 'Viết bài', duration: 2500 },
        { name: 'SEO optimize', duration: 1500 },
        { name: 'Convert HTML', duration: 1000 },
        { name: 'Upload ảnh', duration: 1500 },
        { name: 'Đăng WordPress', duration: 2000 }
      ];

      job.status = 'processing';
      job.progress = 5;
      job.pipelineSteps.forEach(s => s.status = 'pending');
      window.DB_AI.saveJob(job);

      let currentStepIndex = 0;

      function executeStep() {
        job = window.DB_AI.getJob(jobId);
        if (!job || job.status !== 'processing') return; // Cancelled/Deleted or stopped

        const step = steps[currentStepIndex];
        
        // Update current step to active
        job.pipelineSteps[currentStepIndex].status = 'active';
        
        // Specific status text updates for primary job status
        if (step.name === 'Viết bài') job.status = 'writing';
        else if (step.name === 'SEO optimize') job.status = 'seo_optimizing';
        else if (step.name === 'Đăng WordPress') job.status = 'publishing';
        
        job.progress = Math.round((currentStepIndex / steps.length) * 100);
        window.DB_AI.saveJob(job);
        
        if (onStepCallback) onStepCallback(job);

        setTimeout(() => {
          job = window.DB_AI.getJob(jobId);
          if (!job) return;

          // Check if mock fail on WordPress post
          if (step.name === 'Đăng WordPress' && job.websiteId == 3) {
            // Site 3 is Review Công Nghệ, which always fails
            job.pipelineSteps[currentStepIndex].status = 'failed';
            job.pipelineSteps[currentStepIndex].error = 'Unauthorized API access. HTTP 401.';
            job.status = 'failed';
            job.error = 'Lỗi kết nối API WordPress: 401 Unauthorized.';
            window.DB_AI.saveJob(job);
            
            // Add failed publish log
            window.DB_AI.addPublishLog({
              jobId: job.id,
              website: 'https://reviewcongnghe.com',
              endpoint: '/wp-json/wp/v2/posts',
              httpStatus: 401,
              error: '401 Unauthorized client credentials'
            });

            if (onStepCallback) onStepCallback(job);
            return;
          }

          // Complete step successfully
          job.pipelineSteps[currentStepIndex].status = 'success';
          currentStepIndex++;

          // Check if all steps completed
          if (currentStepIndex >= steps.length) {
            job.status = 'completed';
            job.progress = 100;
            
            // Populate output data
            job.output = {
              seoTitle: 'Cách ' + job.keyword + ' Hiệu Quả Nhất 2026',
              slug: 'seo-' + job.keyword.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-'),
              metaDescription: 'Khám phá bài chia sẻ chi tiết về cách ' + job.keyword + ' chuẩn chỉnh giúp tối ưu thứ hạng website của bạn.',
              excerpt: 'Bài phân tích chuyên sâu về chủ đề ' + job.keyword + ' được tối ưu bằng trí tuệ nhân tạo chuyên nghiệp.',
              contentHtml: `<h2>Giới thiệu về ${job.keyword}</h2><p>Đây là bài viết đầy đủ được sinh ra tự động nhằm mục đích giải quyết từ khóa ${job.keyword}. Hệ thống AI đã thực hiện phân tích đối thủ cạnh tranh trước khi soạn thảo nội dung này.</p><h3>Các ý tưởng chính</h3><p>Dưới đây là một số thông tin cần nắm vững khi triển khai chủ đề này trên thực tế.</p><ul><li>Ý tưởng 1: Phân tích kỹ mục tiêu từ khóa.</li><li>Ý tưởng 2: Cải tiến trải nghiệm người đọc.</li></ul>`,
              faq: 'Q: Mẫu hỏi đáp dành cho ' + job.keyword + '?\nA: Câu trả lời tự động từ AI.',
              cta: 'Nhận ngay tư vấn chi tiết từ đội ngũ hỗ trợ!'
            };
            
            window.DB_AI.saveJob(job);

            // Update stats
            const settings = window.DB_AI.getSettings();
            settings.tokensUsed += Math.floor(Math.random() * 5000) + 3000;
            settings.costUsed = parseFloat((settings.costUsed + (Math.random() * 0.05 + 0.02)).toFixed(2));
            window.DB_AI.saveSettings(settings);

            // Add successful publish log
            window.DB_AI.addPublishLog({
              jobId: job.id,
              website: job.websiteName,
              endpoint: '/wp-json/wp/v2/posts',
              httpStatus: 201,
              error: ''
            });

            if (onStepCallback) onStepCallback(job);
          } else {
            window.DB_AI.saveJob(job);
            executeStep();
          }
        }, step.duration);
      }

      executeStep();
    }
  };
})();
