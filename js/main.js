/**
 * 澄語學苑 · LUMINA NLP — Shared Site Interactions
 */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Toast Notification Helper
     ------------------------------------------------------------------------ */
  let toastTimer = null;

  function showToast(message) {
    let toast = document.getElementById('site-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'site-toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3400);
  }

  window.showToast = showToast;

  /* ------------------------------------------------------------------------
     Header Scroll State & Mobile Drawer
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const header = document.querySelector('.site-header');
    const toggleBtn = document.getElementById('nav-toggle-btn');
    const drawer = document.getElementById('mobile-drawer');
    const closeBtn = document.getElementById('drawer-close-btn');
    const backdrop = drawer ? drawer.querySelector('.mobile-drawer__backdrop') : null;

    if (header) {
      const onScroll = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 16);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    const setDrawerOpen = (open) => {
      if (!drawer) return;
      drawer.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };

    if (toggleBtn) toggleBtn.addEventListener('click', () => setDrawerOpen(true));
    if (closeBtn) closeBtn.addEventListener('click', () => setDrawerOpen(false));
    if (backdrop) backdrop.addEventListener('click', () => setDrawerOpen(false));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        document.querySelectorAll('.modal.is-open').forEach((m) => closeModal(m));
      }
    });
  }

  /* ------------------------------------------------------------------------
     Generic Modal Helpers
     ------------------------------------------------------------------------ */
  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    const videoEl = modal.querySelector('video');
    if (videoEl) videoEl.pause();
  }

  window.openModal = openModal;
  window.closeModal = closeModal;

  function initModals() {
    document.querySelectorAll('.modal').forEach((modal) => {
      const backdrop = modal.querySelector('.modal__backdrop');
      const closeBtns = modal.querySelectorAll('[data-modal-close]');
      if (backdrop) backdrop.addEventListener('click', () => closeModal(modal));
      closeBtns.forEach((btn) => btn.addEventListener('click', () => closeModal(modal)));
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     Homepage: NLP Story Video Showcase & Interactive Local Preview
     ------------------------------------------------------------------------ */
  function initHeroVideo() {
    const playBtn = document.getElementById('hero-play-btn');
    const modal = document.getElementById('video-theater-modal');
    const chapterBtns = document.querySelectorAll('.video-chapter-btn');
    const stageTitle = document.getElementById('video-stage-title');
    const stageSubtitle = document.getElementById('video-stage-subtitle');
    const modalChapterTitle = document.getElementById('theater-chapter-title');
    const localVideoInput = document.getElementById('preview-local-video-input');
    const localVideoPlayer = document.getElementById('theater-video-player');
    const placeholderStage = document.getElementById('theater-placeholder');

    const chapters = [
      {
        title: '我們說出口的語言，正在悄悄雕刻大腦的地圖',
        subtitle: '第一章 00:00 — 探索神經語言程式學如何從一句提問開始，解開內在慣性。'
      },
      {
        title: '在潛意識的細節裡，看見情緒與信念的開關',
        subtitle: '第二章 01:45 — 透過感官次感元與心錨，重新取回內在狀態的主導權。'
      },
      {
        title: '從一場真實對話出發，走進溫柔而深刻的個案蛻變',
        subtitle: '第三章 03:20 — 走入陪伴現場，見證 NLP 如何化作日常可實踐的力量。'
      }
    ];

    chapterBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        chapterBtns.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        if (chapters[idx]) {
          if (stageTitle) stageTitle.textContent = chapters[idx].title;
          if (stageSubtitle) stageSubtitle.textContent = chapters[idx].subtitle;
          if (modalChapterTitle) modalChapterTitle.textContent = chapters[idx].title;
        }
      });
    });

    if (playBtn && modal) {
      playBtn.addEventListener('click', () => {
        openModal(modal);
      });
    }

    // Allow the creator to immediately test any local MP4 file inside the theater player
    if (localVideoInput && localVideoPlayer) {
      localVideoInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const objectUrl = URL.createObjectURL(file);
        localVideoPlayer.src = objectUrl;
        localVideoPlayer.style.display = 'block';
        if (placeholderStage) placeholderStage.style.display = 'none';
        localVideoPlayer.play().catch(() => {});
        showToast(`已載入預覽影片：${file.name}`);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Courses & My Courses Shared Data (localStorage synced)
     ------------------------------------------------------------------------ */
  const COURSES_STORAGE_KEY = 'lumina_enrolled_courses_v1';

  const COURSE_CATALOG = {
    'nlp-practitioner': {
      id: 'nlp-practitioner',
      title: 'NLP 專業執行師國際認證班',
      category: '國際認證',
      instructor: '林澄宇 導師',
      nextSession: '2026/12/19（六）14:00 實作團練',
      lessons: [
        '單元一：建立深度親和感（Rapport）與感官敏銳度校準',
        '單元二：表象系統與眼動線索解讀',
        '單元三：後設模式（Meta Model）精準提問技術',
        '單元四：次感元（Submodalities）情緒轉化與心錨設定',
        '單元五：換框法與內在衝突整合（Parts Integration）',
        '單元六：實戰個案模擬與認證評核'
      ],
      completed: [0, 1, 2, 3]
    },
    'hypnotic-language': {
      id: 'hypnotic-language',
      title: '米爾頓模式與高階催眠語言學',
      category: '深度工作坊',
      instructor: '林澄宇 導師',
      nextSession: '2026/12/23（三）19:30 線上語調共學',
      lessons: [
        '單元一：從表層意識到潛意識的語言橋樑',
        '單元二：米爾頓模式（Milton Model）核心句型拆解',
        '單元三：隱喻故事（Metaphor）設計與深層療癒引導',
        '單元四：聲調、停頓與呼吸同步實作練習'
      ],
      completed: [0, 1]
    },
    'case-practice-lab': {
      id: 'case-practice-lab',
      title: 'NLP 個案引導實務與督導工作坊',
      category: '個案實務',
      instructor: '陳禾心 督導師',
      nextSession: '2026/12/27（日）10:00 個案研討會',
      lessons: [
        '單元一：初次晤談結構與安全場域建構',
        '單元二：快速定位核心限制性信念的問話框架',
        '單元三：時間線療癒（Time Line）實務演練',
        '單元四：個案紀錄撰寫、倫理界線與自我覺察'
      ],
      completed: [0]
    },
    'nlp-foundations': {
      id: 'nlp-foundations',
      title: '給現代人的 NLP 覺察入門課',
      category: '基礎入門',
      instructor: '林澄宇 導師',
      nextSession: '隨時開放線上自學與每月 Q&A',
      lessons: [
        '單元一：地圖不等於疆域——重新理解溝通誤解',
        '單元二：察覺內在對話的慣性迴路',
        '單元三：三分鐘建立日常安定心錨',
        '單元四：將 NLP 融入職場與親密關係'
      ],
      completed: []
    }
  };

  function loadEnrolledCourses() {
    try {
      const raw = localStorage.getItem(COURSES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {}
    // Default 2 enrolled courses for first-time visitors
    const defaults = [
      COURSE_CATALOG['nlp-practitioner'],
      COURSE_CATALOG['case-practice-lab']
    ];
    localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(defaults));
    return defaults;
  }

  function saveEnrolledCourses(courses) {
    localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(courses));
  }

  function initCoursesPage() {
    const filterTabs = document.querySelectorAll('[data-course-filter]');
    const courseCards = document.querySelectorAll('[data-course-category]');
    const enrollBtns = document.querySelectorAll('[data-enroll-course]');

    if (filterTabs.length && courseCards.length) {
      filterTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const filter = tab.getAttribute('data-course-filter');
          filterTabs.forEach((t) => t.classList.remove('is-active'));
          tab.classList.add('is-active');

          courseCards.forEach((card) => {
            const cat = card.getAttribute('data-course-category');
            const show = filter === 'all' || cat === filter;
            card.style.display = show ? '' : 'none';
          });
        });
      });
    }

    if (enrollBtns.length) {
      const enrolled = loadEnrolledCourses();
      const enrolledIds = new Set(enrolled.map((c) => c.id));

      enrollBtns.forEach((btn) => {
        const id = btn.getAttribute('data-enroll-course');
        if (enrolledIds.has(id)) {
          btn.textContent = '已加入我的課程';
          btn.classList.remove('btn--primary');
          btn.classList.add('btn--outline');
        }

        btn.addEventListener('click', () => {
          const current = loadEnrolledCourses();
          if (current.some((c) => c.id === id)) {
            showToast('這門課程已在「我的課程」清單中，前往即可開始學習。');
            return;
          }
          const template = COURSE_CATALOG[id];
          if (template) {
            current.push(JSON.parse(JSON.stringify(template)));
            saveEnrolledCourses(current);
            btn.textContent = '已加入我的課程';
            btn.classList.remove('btn--primary');
            btn.classList.add('btn--outline');
            showToast(`已將《${template.title}》加入您的個人學習清單！`);
          }
        });
      });
    }
  }

  function initMyCoursesPage() {
    const container = document.getElementById('my-courses-container');
    if (!container) return;

    const totalCoursesEl = document.getElementById('mc-total-courses');
    const avgProgressEl = document.getElementById('mc-avg-progress');
    const completedLessonsEl = document.getElementById('mc-completed-lessons');

    function render() {
      const courses = loadEnrolledCourses();
      let totalLessons = 0;
      let totalCompleted = 0;

      courses.forEach((c) => {
        totalLessons += c.lessons.length;
        totalCompleted += c.completed.length;
      });

      if (totalCoursesEl) totalCoursesEl.textContent = String(courses.length);
      if (completedLessonsEl) completedLessonsEl.textContent = `${totalCompleted} / ${totalLessons}`;
      if (avgProgressEl) {
        const pct = totalLessons ? Math.round((totalCompleted / totalLessons) * 100) : 0;
        avgProgressEl.textContent = `${pct}%`;
      }

      container.innerHTML = '';

      courses.forEach((course, courseIdx) => {
        const pct = course.lessons.length
          ? Math.round((course.completed.length / course.lessons.length) * 100)
          : 0;

        const card = document.createElement('article');
        card.className = 'card';
        card.innerHTML = `
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:16px; margin-bottom:16px;">
            <div>
              <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px;">
                <span class="badge">${course.category}</span>
                <span style="font-size:0.84rem; color:var(--ink-muted);">${course.instructor}</span>
              </div>
              <h2 style="font-size:1.45rem; margin-bottom:6px;">${course.title}</h2>
              <p style="font-size:0.88rem; color:var(--ink-secondary);">下次共學提醒：${course.nextSession}</p>
            </div>
            <div style="text-align:right; min-width:110px;">
              <div style="font-family:var(--font-serif); font-size:1.8rem; font-weight:600; color:var(--accent-pine); line-height:1;">${pct}%</div>
              <div style="font-size:0.8rem; color:var(--ink-muted); margin-top:4px;">已完成 ${course.completed.length}/${course.lessons.length} 單元</div>
            </div>
          </div>

          <div class="progress-track" aria-label="課程完成進度 ${pct}%">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>

          <ul class="lesson-checklist">
            ${course.lessons
              .map((lesson, lessonIdx) => {
                const isDone = course.completed.includes(lessonIdx);
                return `
                  <li class="lesson-item ${isDone ? 'is-done' : ''}">
                    <input type="checkbox" id="c-${courseIdx}-l-${lessonIdx}" data-course-idx="${courseIdx}" data-lesson-idx="${lessonIdx}" ${isDone ? 'checked' : ''} />
                    <label for="c-${courseIdx}-l-${lessonIdx}" style="cursor:pointer; flex:1; font-size:0.93rem;"><span>${lesson}</span></label>
                  </li>
                `;
              })
              .join('')}
          </ul>
        `;
        container.appendChild(card);
      });

      container.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        cb.addEventListener('change', () => {
          const cIdx = Number(cb.getAttribute('data-course-idx'));
          const lIdx = Number(cb.getAttribute('data-lesson-idx'));
          const updated = loadEnrolledCourses();
          const set = new Set(updated[cIdx].completed);
          if (cb.checked) {
            set.add(lIdx);
            showToast('已標記完成此單元，學習進度已自動保存。');
          } else {
            set.delete(lIdx);
          }
          updated[cIdx].completed = Array.from(set).sort((a, b) => a - b);
          saveEnrolledCourses(updated);
          render();
        });
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     Articles Page: Category Filter, Reader Modal, Newsletter Subscribe
     ------------------------------------------------------------------------ */
  const ARTICLES_CONTENT = {
    'art-1': {
      category: '潛意識與語言',
      date: '2026.11.28',
      readTime: '閱讀約 6 分鐘',
      title: '「我就是沒辦法」背後的語言盲點：後設模式如何溫柔鬆動限制性信念',
      body: `
        <p>在個案晤談室裡，最常聽見的句子往往不是驚天動地的創傷，而是輕描淡寫的「我就是沒辦法」、「大家都會覺得我太敏感」。在 NLP 的視角中，這些日常用語被稱為「表層結構」，它們省略了大量經驗細節，同時無形中鎖死了我們的選擇權。</p>
        <p style="margin-top:16px;">後設模式（Meta Model）並非為了辯論或挑剔語病，而是帶著高度好奇與尊重，陪伴對方回到經驗的源頭。當我們溫柔地問：「是什麼具體的情境，讓你感覺現在沒有辦法？」或者「如果有一天真的可以了，那會是什麼畫面？」——大腦的神經迴路會從封閉的結論模式，重新切換回開放的探索模式。</p>
        <p style="margin-top:16px;">下一次，當你聽見自己內在響起「應該」、「永遠」、「不可能」這些絕對字眼時，不妨停下三秒，為自己留一個空白：這是一張舊地圖，還是此刻真實的疆域？</p>
      `
    },
    'art-2': {
      category: '個案現場筆記',
      date: '2026.11.15',
      readTime: '閱讀約 7 分鐘',
      title: '當焦慮有了顏色與距離：運用次感元（Submodalities）改寫內在畫面',
      body: `
        <p>大腦儲存記憶的方式，並不是冰冷的文字檔，而是充滿視覺、聽覺與觸覺質感的感官編碼。NLP 稱這些細微的感官特徵為「次感元」——例如那段令你緊張的畫面，在腦中是彩色還是黑白？距離你有多近？聲音是從左耳傳來，還是充滿整個頭腦？</p>
        <p style="margin-top:16px;">在一次職場簡報恐懼的個案實作中，案主原本只要想到上台，腦中便會浮現一張巨大、明亮、貼在眼前的評審臉孔。當我們引導她試著將畫面緩緩推遠兩公尺、調淡色彩飽和度，並加上一個溫潤的木質畫框時，不到兩分鐘，她的肩膀明顯放鬆，呼吸也沉了下來。</p>
        <p style="margin-top:16px;">我們無法改變已經發生的過去，但我們隨時可以調整大腦「重播」它的方式。</p>
      `
    },
    'art-3': {
      category: '自我覺察練習',
      date: '2026.10.30',
      readTime: '閱讀約 5 分鐘',
      title: '替自己留一處安靜的港口：五步驟建立日常安定心錨',
      body: `
        <p>心錨（Anchoring）是我們每天都在無意識使用的心理機制：聞到某個咖啡香想起週末早晨，聽到某首旋律便湧起懷念。NLP 所做的，是將這份自然的連結變得有意識、可設計。</p>
        <p style="margin-top:16px;">試著在今天找五分鐘不被打擾的時間：回想一個你曾經感到極度篤定、平靜且充滿自信的片刻。重新「走進」那個畫面，看見當時所見、聽見當時所聞，感受胸口與雙手的溫度。當那份平靜感升到最高點時，輕輕將大拇指與無名指相觸三秒鐘，接著放開。</p>
        <p style="margin-top:16px;">重複疊加三次不同的正向記憶，你就擁有了一個隨時可以帶進會議室、談判桌與深夜思緒裡的情緒開關。</p>
      `
    },
    'art-4': {
      category: '會員深度專欄',
      date: '2026.10.12',
      readTime: '閱讀約 8 分鐘',
      title: '真正的親和感（Rapport）不是模仿動作，而是放下預設立場的深度同頻',
      body: `
        <p>初學 NLP 的人，有時會把親和感誤解為機械式地模仿對方的坐姿或手勢。然而在成熟的個案實務裡，如果內心沒有真正的善意與好奇，再精準的鏡映動作都會顯得生硬。</p>
        <p style="margin-top:16px;">高階的親和感始於呼吸的節奏與語速的貼近，更深層則在於尊重對方的世界模型。當一個人感受到「你真的懂我在乎什麼，而且你不急著修正我」，防禦機制便會自然鬆開，真正的轉化才有可能發生。</p>
        <p style="margin-top:16px;">在陪伴別人之前，先與自己建立親和感，是一位引導者一生最溫柔的修煉。</p>
      `
    }
  };

  function initArticlesPage() {
    const filterTabs = document.querySelectorAll('[data-article-filter]');
    const rows = document.querySelectorAll('[data-article-cat]');
    const readerModal = document.getElementById('article-reader-modal');

    if (filterTabs.length && rows.length) {
      filterTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const filter = tab.getAttribute('data-article-filter');
          filterTabs.forEach((t) => t.classList.remove('is-active'));
          tab.classList.add('is-active');
          rows.forEach((row) => {
            const cat = row.getAttribute('data-article-cat');
            row.style.display = filter === 'all' || cat === filter ? '' : 'none';
          });
        });
      });
    }

    document.querySelectorAll('[data-read-article]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-read-article');
        const art = ARTICLES_CONTENT[id];
        if (!art || !readerModal) return;
        document.getElementById('reader-meta').textContent = `${art.category} · ${art.date} · ${art.readTime}`;
        document.getElementById('reader-title').textContent = art.title;
        document.getElementById('reader-body').innerHTML = art.body;
        openModal(readerModal);
      });
    });

    // Newsletter subscription forms (homepage & articles page)
    document.querySelectorAll('[data-subscribe-form]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailInput = form.querySelector('input[type="email"]');
        if (!emailInput || !emailInput.value.trim()) return;
        showToast(`感謝訂閱！已將歡迎信與精選 NLP 筆記寄送至 ${emailInput.value.trim()}`);
        form.reset();
      });
    });
  }

  /* ------------------------------------------------------------------------
     Contact Page: FAQ Accordion & Inquiry Form
     ------------------------------------------------------------------------ */
  function initContactPage() {
    document.querySelectorAll('.faq-trigger').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.faq-item');
        if (!item) return;
        const isOpen = item.classList.contains('is-open');
        item.classList.toggle('is-open', !isOpen);
        trigger.setAttribute('aria-expanded', String(!isOpen));
      });
    });

    const contactForm = document.getElementById('contact-inquiry-form');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('contact-name').value.trim();
        showToast(`謝謝您，${name || '朋友'}！我們已收到您的訊息，將於 2 個工作天內回覆您。`);
        contactForm.reset();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initModals();
    initScrollReveal();
    initHeroVideo();
    initCoursesPage();
    initMyCoursesPage();
    initArticlesPage();
    initContactPage();
  });
})();
