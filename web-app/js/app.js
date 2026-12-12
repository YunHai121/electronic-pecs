/**
 * 声动星河 · 电子PECS系统 前端核心控制器
 * 支持：账号登录建档、家长/儿童双角色切换、主干工作流向导、六阶段训练、自由沟通板、AndroidTTS 桥接
 */

class PECSApplication {
  constructor() {
    this.cards = [];
    this.sentence = [];
    this.activeStarterId = 'core_want';
    this.currentCategory = 'all';
    this.currentContext = 'auto';
    this.logs = [];
    this.students = [{ id: 'stu_default', name: '晨晨', age: 5 }];
    this.activeStudentId = 'stu_default';
    this.currentView = 'menu';

    // 账号与双角色状态
    this.accounts = [];
    this.currentUser = null;
    this.roleMode = 'parent'; // 'parent' | 'child'
    this.authTab = 'login';   // 'login' | 'register'
    this.gateAnswer = 7;

    this.settings = {
      rate: 0.85,
      pitch: 1.0,
      volume: 1.0,
      voiceName: '',
      gridDensity: 'standard',
      autoTimeContext: true,
      enableFx: true
    };

    this.speechSynthesis = window.speechSynthesis;
    this.availableVoices = [];
    this.mediaRecorder = null;
    this.recordedChunks = [];
    this.currentRecordedAudio = '';

    // 自动复述实时声控与内容核验状态
    this.ttsCallbacks = new Map();
    this.repeatListeningActive = false;
    this.repeatPraised = false;
    this.repeatRetryCount = 0;
    this.lastRepeatCards = [];
    this.browserSpeechRec = null;

    this.init();
  }

  init() {
    this.loadState();
    this.initVoices();
    this.applyGridDensity();
    this.renderStudentSelector();
    this.renderContextPills();
    this.renderStarterSwitcher();
    this.renderCategoryNav();
    this.updateSentenceStrip();
    this.refreshCardsView();
    this.refreshRecommendations();

    if (typeof PECSTrainingEngine !== 'undefined') {
      this.trainingEngine = new PECSTrainingEngine(this);
      this.trainingEngine.initUI();
    }
    if (typeof AssessmentManager !== 'undefined') {
      this.assessmentManager = new AssessmentManager(this);
      this.assessmentManager.initUI();
    }

    this.bindEvents();
    this.initNativeVoiceBridge();
    this.refreshStats();
    this.applyAuthAndRoleState();

    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  loadState() {
    try {
      // 账号系统初始化（含默认演示账号）
      const storedAccounts = localStorage.getItem('pecs_accounts_v1');
      if (storedAccounts) {
        this.accounts = JSON.parse(storedAccounts);
      } else {
        this.accounts = [{ username: '13800000001', password: '123456', label: '晨晨家庭' }];
        localStorage.setItem('pecs_accounts_v1', JSON.stringify(this.accounts));
      }

      const storedUser = localStorage.getItem('pecs_current_user_v1');
      if (storedUser) {
        this.currentUser = JSON.parse(storedUser);
      }

      const storedRole = localStorage.getItem('pecs_role_mode_v1');
      if (storedRole === 'child' || storedRole === 'parent') {
        this.roleMode = storedRole;
      }

      const storedCards = localStorage.getItem('pecs_custom_cards_v2');
      if (storedCards) {
        const parsedCards = JSON.parse(storedCards);
        const defaultMap = new Map(DEFAULT_CARDS.map(c => [c.id, c]));
        // 自动同步最新版 3D 卡通内置图标与配色，同时保留用户隐藏状态与自制卡
        this.cards = parsedCards.map(c => {
          const def = defaultMap.get(c.id);
          if (def) {
            return { ...def, hidden: !!c.hidden, customImg: c.customImg || '', customAudio: c.customAudio || '' };
          }
          return c;
        });
        // 补充新增的内置卡（如新起始卡）
        DEFAULT_CARDS.forEach(def => {
          if (!this.cards.some(c => c.id === def.id)) {
            this.cards.push({ ...def });
          }
        });
        this.saveCards();
      } else {
        this.cards = [...DEFAULT_CARDS];
        this.saveCards();
      }

      const storedLogs = localStorage.getItem('pecs_behavior_logs');
      if (storedLogs) this.logs = JSON.parse(storedLogs);

      const storedStudents = localStorage.getItem('pecs_students_v1');
      if (storedStudents) {
        const parsed = JSON.parse(storedStudents);
        if (Array.isArray(parsed) && parsed.length > 0) this.students = parsed;
      }

      const activeId = localStorage.getItem('pecs_active_student_id');
      if (activeId && this.students.some(s => s.id === activeId)) {
        this.activeStudentId = activeId;
      } else {
        this.activeStudentId = this.students[0].id;
      }

      const storedSettings = localStorage.getItem('pecs_settings');
      if (storedSettings) {
        this.settings = { ...this.settings, ...JSON.parse(storedSettings) };
      }
      if (window.PECSFX) {
        window.PECSFX.enabled = this.settings.enableFx !== false;
      }
    } catch (e) {
      console.error('加载本地存储失败，回退默认配置', e);
      this.cards = [...DEFAULT_CARDS];
    }

    this.resetSentenceToStarter();
  }

  getActiveStudent() {
    return this.students.find(s => s.id === this.activeStudentId) || this.students[0];
  }

  saveStudents() {
    localStorage.setItem('pecs_students_v1', JSON.stringify(this.students));
    localStorage.setItem('pecs_active_student_id', this.activeStudentId);
  }

  saveCards() {
    localStorage.setItem('pecs_custom_cards_v2', JSON.stringify(this.cards));
  }

  saveLogs() {
    localStorage.setItem('pecs_behavior_logs', JSON.stringify(this.logs));
  }

  saveSettings() {
    localStorage.setItem('pecs_settings', JSON.stringify(this.settings));
  }

  // ========================================================
  // 登录鉴权 & 家长/儿童双角色状态控制
  // ========================================================
  applyAuthAndRoleState() {
    const loginView = document.getElementById('loginView');
    const topHeader = document.getElementById('appTopHeader');
    const mobileTabbar = document.getElementById('mobileTabbar');
    const accountBadge = document.getElementById('accountBadgeText');

    if (!this.currentUser) {
      if (loginView) loginView.style.display = 'flex';
      if (topHeader) topHeader.style.display = 'none';
      if (mobileTabbar) mobileTabbar.style.display = 'none';
      ['mainMenuView', 'trainingView', 'boardView', 'recordsView', 'studioView', 'settingsView'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
      });
      return;
    }

    if (loginView) loginView.style.display = 'none';
    if (topHeader) topHeader.style.display = 'flex';
    if (mobileTabbar) mobileTabbar.style.display = '';
    if (accountBadge) accountBadge.textContent = this.currentUser.label || this.currentUser.username;

    this.applyRoleMode();
    this.switchView('menu');
  }

  applyRoleMode() {
    const isChild = this.roleMode === 'child';
    document.body.classList.toggle('role-is-child', isChild);

    const btnRole = document.getElementById('btnToggleRole');
    const roleIcon = document.getElementById('roleIcon');
    const roleLabel = document.getElementById('roleLabel');
    const childBanner = document.getElementById('childModeBanner');

    if (btnRole && roleIcon && roleLabel) {
      if (isChild) {
        btnRole.className = 'role-switch-pill role-child';
        roleIcon.textContent = '🧒';
        roleLabel.textContent = '儿童模式 (点击切回)';
      } else {
        btnRole.className = 'role-switch-pill role-parent';
        roleIcon.textContent = '👨‍👩‍👧';
        roleLabel.textContent = '家长模式';
      }
    }
    if (childBanner) childBanner.style.display = isChild ? 'flex' : 'none';

    if (isChild && ['records', 'studio', 'settings'].includes(this.currentView)) {
      this.switchView('menu');
    }
  }

  // ========================================================
  // 系统主干逻辑工作流条 (Workflow Stepper)
  // ========================================================
  renderWorkflowStepper() {
    const container = document.getElementById('workflowStepper');
    const recBadge = document.getElementById('workflowRecommendBadge');
    if (!container) return;

    const assessData = this.assessmentManager ? this.assessmentManager.data : {};
    const hasPre = !!(assessData && assessData.preTest);
    const hasPost = !!(assessData && assessData.postTest);
    const stuSessions = this.trainingEngine ? this.trainingEngine.getStudentSessions() : [];
    const hasTrained = stuSessions.length > 0;

    // 根据前测自动推荐起始阶段
    let recPhase = 1;
    if (hasPre) {
      const voc = assessData.preTest.vocScore || 0;
      const abc = assessData.preTest.abcTotal || 0;
      if (voc >= 80 && abc <= 65) recPhase = 4;
      else if (voc >= 60) recPhase = 3;
      else if (voc >= 40) recPhase = 2;
      else recPhase = 1;
    }
    if (recBadge) {
      recBadge.textContent = hasPre ? `前测推荐起点：Phase ${PECS_PHASE_META[recPhase - 1].code}` : '建议先完成前测定级';
    }

    const steps = [
      { id: 'login', title: '1. 登录建档', status: 'done', nav: 'menu' },
      { id: 'pre', title: '2. 前测/选阶段', status: hasPre ? 'done' : 'active', nav: 'records', subTab: 'assess', stage: 'pre' },
      { id: 'train', title: '3. 阶段任务+轮数', status: hasTrained ? 'done' : (hasPre ? 'active' : 'pending'), nav: 'training' },
      { id: 'post', title: '4. 后测复测', status: hasPost ? 'done' : (hasTrained ? 'active' : 'pending'), nav: 'records', subTab: 'assess', stage: 'post' },
      { id: 'report', title: '5. 数据比对/成长曲线', status: (hasPost || hasTrained) ? 'active' : 'pending', nav: 'records', subTab: 'stats' }
    ];

    container.innerHTML = '';
    steps.forEach((step, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `workflow-step step-${step.status}`;
      const icon = step.status === 'done' ? '✅' : (step.status === 'active' ? '🔵' : '⚪');
      btn.innerHTML = `<span class="wf-icon">${icon}</span><span class="wf-title">${step.title}</span>`;
      btn.addEventListener('click', () => {
        if (step.nav === 'training' && this.trainingEngine && hasPre) {
          this.trainingEngine.activePhase = recPhase;
        }
        this.switchView(step.nav);
        if (step.nav === 'records' && step.subTab) {
          this.openRecordsSubTab(step.subTab, step.stage);
        }
      });
      container.appendChild(btn);

      if (idx < steps.length - 1) {
        const arrow = document.createElement('span');
        arrow.className = 'workflow-arrow';
        arrow.textContent = '➔';
        container.appendChild(arrow);
      }
    });
  }

  openRecordsSubTab(subTab, assessStage = null) {
    const btnStats = document.getElementById('btnTabRecStats');
    const btnAssess = document.getElementById('btnTabRecAssess');
    const subStats = document.getElementById('recSub_stats');
    const subAssess = document.getElementById('recSub_assess');

    if (subTab === 'assess' && btnAssess && subAssess) {
      btnAssess.classList.add('active');
      if (btnStats) btnStats.classList.remove('active');
      subAssess.style.display = 'block';
      if (subStats) subStats.style.display = 'none';
      if (assessStage) {
        const sel = document.getElementById('assessStageSelect');
        if (sel) {
          sel.value = assessStage;
          if (this.assessmentManager) this.assessmentManager.renderFormValues();
        }
      }
    } else if (btnStats && subStats) {
      btnStats.classList.add('active');
      if (btnAssess) btnAssess.classList.remove('active');
      subStats.style.display = 'block';
      if (subAssess) subAssess.style.display = 'none';
    }
  }

  // 主菜单与子视图切换
  switchView(viewName) {
    if (this.roleMode === 'child' && ['records', 'studio', 'settings'].includes(viewName)) {
      return;
    }

    this.currentView = viewName;
    const views = {
      menu: document.getElementById('mainMenuView'),
      training: document.getElementById('trainingView'),
      board: document.getElementById('boardView'),
      records: document.getElementById('recordsView'),
      studio: document.getElementById('studioView'),
      settings: document.getElementById('settingsView')
    };

    Object.entries(views).forEach(([key, el]) => {
      if (el) {
        el.classList.remove('view-animate-in');
        if (key === viewName) {
          el.style.display = 'block';
          void el.offsetWidth;
          el.classList.add('view-animate-in');
        } else {
          el.style.display = 'none';
        }
      }
    });

    // 同步顶部导航与手机底部TabBar高亮
    document.querySelectorAll('.nav-pill[data-nav], .tab-item[data-nav]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.nav === viewName);
    });

    if (viewName === 'records') {
      this.refreshStats();
      if (this.assessmentManager) {
        this.assessmentManager.renderFormValues();
        this.assessmentManager.renderComparisonChart();
        this.assessmentManager.renderProcessHistory();
        if (this.assessmentManager.renderGrowthCurve) this.assessmentManager.renderGrowthCurve();
      }
    } else if (viewName === 'studio') {
      this.refreshCardLibraryManager();
    } else if (viewName === 'menu') {
      this.renderStudentSelector();
      this.renderWorkflowStepper();
    } else if (viewName === 'training') {
      if (this.trainingEngine) this.trainingEngine.showSetupView();
    }
  }

  renderStudentSelector() {
    const sel = document.getElementById('studentSelect');
    const badge = document.getElementById('headerStudentBadge');
    const totalEl = document.getElementById('menuStudentTotalLogs');
    const activeStu = this.getActiveStudent();

    if (sel) {
      sel.innerHTML = '';
      this.students.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.textContent = `${s.name} (${s.age}岁)`;
        if (s.id === this.activeStudentId) opt.selected = true;
        sel.appendChild(opt);
      });
    }

    if (badge && activeStu) {
      badge.textContent = `当前学生：${activeStu.name} (${activeStu.age}岁)`;
    }

    if (totalEl && activeStu) {
      const stuLogs = this.getStudentLogs();
      totalEl.textContent = `${stuLogs.length} 次`;
    }
  }

  getStudentLogs() {
    return this.logs.filter(l => !l.studentId || l.studentId === this.activeStudentId);
  }

  resetSentenceToStarter() {
    const starterCard = this.cards.find(c => c.id === this.activeStarterId) || STARTER_CARDS[0];
    this.sentence = [{ ...starterCard, instanceId: 'init_' + Date.now() }];
  }

  initVoices() {
    if (!this.speechSynthesis) return;
    const updateVoices = () => {
      this.availableVoices = this.speechSynthesis.getVoices().filter(
        v => v.lang.includes('zh') || v.lang.includes('cmn')
      );
      this.populateVoiceSelect();
    };
    updateVoices();
    if (this.speechSynthesis.onvoiceschanged !== undefined) {
      this.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }

  populateVoiceSelect() {
    const sel = document.getElementById('settingVoice');
    if (!sel) return;
    sel.innerHTML = '';

    const optDefault = document.createElement('option');
    optDefault.value = '';
    optDefault.textContent = '系统默认中文发音 (自然)';
    sel.appendChild(optDefault);

    this.availableVoices.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v.name;
      opt.textContent = `${v.name} (${v.lang})`;
      if (v.name === this.settings.voiceName) opt.selected = true;
      sel.appendChild(opt);
    });
  }

  applyGridDensity() {
    const grid = document.getElementById('cardsGrid');
    const sel = document.getElementById('settingGridDensity');
    if (grid) {
      if (this.settings.gridDensity === 'beginner') grid.classList.add('grid-beginner');
      else grid.classList.remove('grid-beginner');
    }
    if (sel) sel.value = this.settings.gridDensity;
  }

  renderContextPills() {
    const bar = document.getElementById('contextPillsBar');
    if (!bar) return;
    bar.innerHTML = `<span class="context-label">📍 情境:</span>`;

    CONTEXT_DEFINITIONS.forEach(ctx => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `context-pill ${this.currentContext === ctx.id ? 'active' : ''}`;
      btn.innerHTML = `<span>${ctx.icon}</span><span>${ctx.name}</span>`;
      btn.addEventListener('click', () => {
        this.currentContext = ctx.id;
        this.renderContextPills();
        this.refreshRecommendations();
      });
      bar.appendChild(btn);
    });
  }

  renderStarterSwitcher() {
    const container = document.getElementById('starterSwitcher');
    if (!container) return;
    container.innerHTML = '';

    STARTER_CARDS.forEach(st => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `starter-chip ${this.activeStarterId === st.id ? 'active' : ''}`;
      chip.textContent = st.text;
      chip.addEventListener('click', () => {
        this.activeStarterId = st.id;
        if (this.sentence.length > 0) this.sentence[0] = { ...st, instanceId: 'init_' + Date.now() };
        else this.sentence = [{ ...st, instanceId: 'init_' + Date.now() }];
        this.renderStarterSwitcher();
        this.updateSentenceStrip();
        this.speakSingleCard(st);
      });
      container.appendChild(chip);
    });
  }

  renderCategoryNav() {
    const nav = document.getElementById('categoryNav');
    if (!nav) return;
    nav.innerHTML = '';

    CATEGORY_DEFINITIONS.forEach(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cat-tab-btn ${this.currentCategory === cat.id ? 'active' : ''}`;
      btn.innerHTML = `<span>${cat.icon}</span> <span>${cat.name}</span>`;
      btn.addEventListener('click', () => {
        this.currentCategory = cat.id;
        this.renderCategoryNav();
        this.refreshCardsView();
      });
      nav.appendChild(btn);
    });
  }

  getRecommendedCards() {
    let activeTags = [];
    const hour = new Date().getHours();

    if (this.currentContext === 'auto') {
      if (hour >= 6 && hour < 10) activeTags = ['breakfast', 'meal', 'morning'];
      else if (hour >= 10 && hour < 12) activeTags = ['class', 'social'];
      else if (hour >= 12 && hour < 14) activeTags = ['meal', 'toilet', 'rest'];
      else if (hour >= 14 && hour < 18) activeTags = ['game', 'outdoor', 'snack'];
      else if (hour >= 18 && hour < 20) activeTags = ['meal', 'snack'];
      else activeTags = ['night', 'toilet', 'rest', 'emotion'];
    } else {
      const ctxDef = CONTEXT_DEFINITIONS.find(c => c.id === this.currentContext);
      activeTags = ctxDef && ctxDef.filterTags ? ctxDef.filterTags : [];
    }

    const usageCounts = {};
    this.getStudentLogs().forEach(log => {
      if (log.cardIds) {
        log.cardIds.forEach(id => {
          usageCounts[id] = (usageCounts[id] || 0) + 1;
        });
      }
    });

    const starterIds = STARTER_CARDS.map(s => s.id);
    const scoredCards = this.cards
      .filter(c => !starterIds.includes(c.id) && !c.hidden)
      .map(card => {
        let score = 0;
        if (card.tags && activeTags.some(t => card.tags.includes(t))) score += 50;
        score += Math.min((usageCounts[card.id] || 0) * 8, 30);
        if (card.tags && card.tags.includes('always')) score += 15;
        return { card, score };
      });

    scoredCards.sort((a, b) => b.score - a.score);
    return scoredCards.slice(0, 8).map(sc => sc.card);
  }

  refreshRecommendations() {
    const container = document.getElementById('recommendList');
    const label = document.getElementById('recommendContextLabel');
    if (!container) return;

    const ctxDef = CONTEXT_DEFINITIONS.find(c => c.id === this.currentContext);
    if (label && ctxDef) label.textContent = `${ctxDef.icon} ${ctxDef.name}`;

    const recs = this.getRecommendedCards();
    container.innerHTML = '';
    recs.forEach((card, idx) => {
      const el = this.createCardElement(card, false);
      el.classList.add('card-pop-in');
      el.style.setProperty('--stagger-idx', idx);
      container.appendChild(el);
    });
  }

  refreshCardsView() {
    const grid = document.getElementById('cardsGrid');
    if (!grid) return;
    grid.innerHTML = '';

    const starterIds = STARTER_CARDS.map(s => s.id);
    let filtered = this.cards.filter(c => !c.hidden && !starterIds.includes(c.id));
    if (this.currentCategory !== 'all') {
      filtered = filtered.filter(c => c.category === this.currentCategory);
    }

    filtered.forEach((card, idx) => {
      const el = this.createCardElement(card, false);
      el.classList.add('card-pop-in');
      el.style.setProperty('--stagger-idx', Math.min(idx, 16));
      grid.appendChild(el);
    });
  }

  createCardElement(card, isInSentence = false, index = -1) {
    const div = document.createElement('div');
    div.className = `pecs-card ${isInSentence ? 'in-strip' : ''}`;
    div.dataset.cardId = card.id;
    if (card.color) div.style.backgroundColor = card.color;
    if (card.borderColor) div.style.borderColor = card.borderColor;

    if (card.customAudio && !isInSentence) {
      const audioBadge = document.createElement('span');
      audioBadge.className = 'card-audio-badge';
      audioBadge.textContent = '🎙️';
      div.appendChild(audioBadge);
    }

    const pinyinEl = document.createElement('div');
    pinyinEl.className = 'card-pinyin';
    pinyinEl.textContent = card.pinyin || '';
    div.appendChild(pinyinEl);

    const imgWrap = document.createElement('div');
    imgWrap.className = 'card-img-wrap';
    if (card.customImg) {
      const img = document.createElement('img');
      img.src = card.customImg;
      img.alt = card.text;
      imgWrap.appendChild(img);
    } else if (card.icon) {
      if (String(card.icon).trim().startsWith('<svg')) {
        imgWrap.innerHTML = card.icon;
      } else {
        const span = document.createElement('span');
        span.className = 'card-emoji-icon';
        span.textContent = card.icon;
        imgWrap.appendChild(span);
      }
    }
    div.appendChild(imgWrap);

    const textEl = document.createElement('div');
    textEl.className = 'card-text';
    textEl.textContent = card.text;
    div.appendChild(textEl);

    if (isInSentence && index > 0) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn-remove-card';
      delBtn.innerHTML = '✕';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.removeFromSentence(index);
      });
      div.appendChild(delBtn);
    }

    div.setAttribute('draggable', 'true');
    div.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', JSON.stringify(card));
      div.classList.add('dragging');
    });
    div.addEventListener('dragend', () => div.classList.remove('dragging'));

    div.addEventListener('click', () => {
      if (!isInSentence) {
        if (window.PECSFX) window.PECSFX.playTone('pop');
        this.speakSingleCard(card);
        const stripBoard = document.getElementById('sentenceStripBoard');
        if (window.PECSFX && stripBoard) {
          window.PECSFX.flyCard(div, stripBoard, () => {
            this.addToSentence(card);
            if (window.PECSFX) window.PECSFX.playTone('snap');
          });
        } else {
          this.addToSentence(card);
        }
      }
    });

    return div;
  }

  addToSentence(card) {
    if (this.sentence.length >= 6) return;
    this.sentence.push({ ...card, instanceId: 'inst_' + Date.now() + '_' + Math.random() });
    this.updateSentenceStrip();
  }

  removeFromSentence(index) {
    if (index === 0 && this.sentence.length > 1) return;
    this.sentence.splice(index, 1);
    this.updateSentenceStrip();
  }

  updateSentenceStrip() {
    const board = document.getElementById('sentenceStripBoard');
    if (!board) return;
    board.innerHTML = '';

    this.sentence.forEach((card, index) => {
      const cardEl = this.createCardElement(card, true, index);
      if (index === this.sentence.length - 1 && index > 0) {
        cardEl.classList.add('strip-slot-snap');
      }
      board.appendChild(cardEl);
    });

    if (this.sentence.length <= 1) {
      const hint = document.createElement('span');
      hint.className = 'strip-placeholder-hint';
      hint.textContent = '👉 点击或拖拽下方卡片组句...';
      board.appendChild(hint);
    }

    board.scrollLeft = board.scrollWidth;
  }

  speakSingleCard(card) {
    if (card.customAudio) {
      const audio = new Audio(card.customAudio);
      audio.play().catch(() => this.speakText(card.text));
      return;
    }
    this.speakText(card.text);
  }

  speakText(text, onDone = null) {
    if (!text) {
      if (onDone) onDone();
      return;
    }

    // 优先调用 Android 原生离线 TTS 桥接（支持精确播报完成回调）
    if (window.AndroidTTS && typeof window.AndroidTTS.speak === 'function') {
      try {
        const uid = 'tts_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
        if (onDone) {
          const fallbackTimer = setTimeout(() => {
            const cb = this.ttsCallbacks.get(uid);
            if (cb) {
              this.ttsCallbacks.delete(uid);
              cb();
            }
          }, Math.max(1800, text.length * 420));
          this.ttsCallbacks.set(uid, () => {
            clearTimeout(fallbackTimer);
            onDone();
          });
        }
        if (typeof window.AndroidTTS.speakWithId === 'function') {
          window.AndroidTTS.speakWithId(String(text), Number(this.settings.rate) || 0.85, uid);
        } else {
          window.AndroidTTS.speak(String(text), Number(this.settings.rate) || 0.85);
        }
        return;
      } catch (e) {}
    }

    if (!this.speechSynthesis) {
      if (onDone) setTimeout(onDone, Math.max(800, text.length * 260));
      return;
    }
    try {
      this.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = this.settings.rate;
      utterance.pitch = this.settings.pitch;
      utterance.volume = this.settings.volume;
      if (this.settings.voiceName) {
        const voice = this.availableVoices.find(v => v.name === this.settings.voiceName);
        if (voice) utterance.voice = voice;
      }
      if (onDone) {
        let called = false;
        const doneOnce = () => {
          if (called) return;
          called = true;
          onDone();
        };
        utterance.onend = doneOnce;
        utterance.onerror = doneOnce;
      }
      this.speechSynthesis.speak(utterance);
    } catch (e) {
      if (onDone) onDone();
    }
  }

  speakSentence(logEvent = true) {
    if (this.sentence.length === 0) return;
    const sentenceText = this.sentence.map(c => c.text).join(' ');
    const btnSpeak = document.getElementById('btnSpeakSentence');
    if (btnSpeak) btnSpeak.classList.add('speaking');

    const board = document.getElementById('sentenceStripBoard');
    const cardsDom = board ? board.querySelectorAll('.pecs-card') : [];
    let currentCardIndex = 0;
    const stepMs = Math.max(350, (sentenceText.length * 360 * (1 / this.settings.rate)) / this.sentence.length);

    const animTimer = setInterval(() => {
      cardsDom.forEach((c, idx) => {
        if (idx === currentCardIndex) c.classList.add('highlight-playing');
        else c.classList.remove('highlight-playing');
      });
      currentCardIndex++;
      if (currentCardIndex >= this.sentence.length) clearInterval(animTimer);
    }, stepMs);

    const finishAnim = () => {
      clearInterval(animTimer);
      cardsDom.forEach(c => c.classList.remove('highlight-playing'));
      if (btnSpeak) btnSpeak.classList.remove('speaking');
      if (logEvent) {
        this.logCommunicationEvent(true);
        if (this.currentView === 'board' && this.sentence.length > 1) {
          this.openRepeatFollowModal(sentenceText, [...this.sentence]);
        }
      }
    };

    if (window.AndroidTTS && typeof window.AndroidTTS.speak === 'function') {
      this.speakText(sentenceText);
      setTimeout(finishAnim, Math.max(900, this.sentence.length * stepMs));
      return;
    }

    if (!this.speechSynthesis) {
      setTimeout(finishAnim, 800);
      return;
    }

    this.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(sentenceText);
    utterance.lang = 'zh-CN';
    utterance.rate = this.settings.rate;
    utterance.pitch = this.settings.pitch;
    utterance.volume = this.settings.volume;
    if (this.settings.voiceName) {
      const voice = this.availableVoices.find(v => v.name === this.settings.voiceName);
      if (voice) utterance.voice = voice;
    }
    utterance.onend = finishAnim;
    utterance.onerror = finishAnim;
    this.speechSynthesis.speak(utterance);
  }

  initNativeVoiceBridge() {
    window.onAndroidTTSDone = (uid) => {
      const cb = this.ttsCallbacks.get(uid);
      if (cb) {
        this.ttsCallbacks.delete(uid);
        cb();
      }
    };

    window.onAndroidVoiceLevel = (level) => {
      this.updateRepeatVoiceWave(level);
    };

    window.onAndroidSpeechPartial = (text) => {
      if (!this.repeatListeningActive || this.repeatPraised) return;
      const micStatus = document.getElementById('repeatMicStatus');
      if (micStatus && text) {
        micStatus.textContent = `🎙️ 正在识别：「${text}」`;
      }
    };

    window.onAndroidSpeechResult = (jsonStr) => {
      this.repeatListeningActive = false;
      this.setRepeatWaveVisible(false);
      if (this.repeatPraised) return;
      const modal = document.getElementById('repeatFollowModal');
      if (!modal || !modal.classList.contains('active')) return;

      let candidates = [];
      try {
        const parsed = JSON.parse(jsonStr);
        if (Array.isArray(parsed)) candidates = parsed;
      } catch (e) {
        if (typeof jsonStr === 'string' && jsonStr.trim()) candidates = [jsonStr.trim()];
      }
      this.evaluateRepeatTranscript(candidates);
    };

    window.onAndroidSpeechError = (code) => {
      this.repeatListeningActive = false;
      this.setRepeatWaveVisible(false);
      if (this.repeatPraised) return;
      const micStatus = document.getElementById('repeatMicStatus');
      if (!micStatus) return;

      if (code === 'loading') {
        micStatus.textContent = '⏳ 首次启动正在准备离线中文语音模型，请稍候 2 秒自动开始...';
      } else if (code === 'unavailable') {
        micStatus.textContent = '离线语音模型初始化失败，孩子复述后请点「🌟 手动确认夸奖」';
      } else if (code === 'denied') {
        micStatus.textContent = '未获得麦克风权限，请直接点击「🌟 手动确认夸奖」～';
      } else if (code === 'network') {
        micStatus.textContent = '语音识别需要网络或离线中文语音包，也可直接点「🌟 手动确认夸奖」';
      } else {
        micStatus.textContent = '没听清楚刚才的话，点击「🎙️ 重新聆听」再说一遍吧！';
      }
    };
  }

  setRepeatWaveVisible(visible) {
    const wave = document.getElementById('repeatVoiceWave');
    if (wave) wave.style.display = visible ? 'flex' : 'none';
  }

  updateRepeatVoiceWave(level) {
    const wave = document.getElementById('repeatVoiceWave');
    if (!wave) return;
    const bars = wave.querySelectorAll('span');
    const multipliers = [0.55, 0.85, 1.0, 0.82, 0.52];
    const safeLvl = Math.max(4, Math.min(100, Number(level) || 0));
    bars.forEach((bar, i) => {
      const h = Math.round(8 + (safeLvl / 100) * 30 * multipliers[i]);
      bar.style.height = `${h}px`;
    });
  }

  normalizeSpeechText(text) {
    return String(text || '')
      .replace(/[\s，。！？、,.!?~～"“”'‘’]/g, '')
      .trim();
  }

  stripPinyinTones(py) {
    return String(py || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '');
  }

  matchesWordOrPinyin(heardClean, targetWord) {
    if (!heardClean || !targetWord) return false;
    if (heardClean.includes(targetWord)) return true;
    if (typeof autoGeneratePinyin === 'function') {
      const heardPy = this.stripPinyinTones(autoGeneratePinyin(heardClean));
      const targetPy = this.stripPinyinTones(autoGeneratePinyin(targetWord));
      if (targetPy && heardPy && heardPy.includes(targetPy)) return true;
    }
    return false;
  }

  evaluateRepeatTranscript(candidates) {
    const modal = document.getElementById('repeatFollowModal');
    const micStatus = document.getElementById('repeatMicStatus');
    if (!modal || !modal.classList.contains('active') || this.repeatPraised) return;

    const cleanCandidates = (candidates || []).map(c => this.normalizeSpeechText(c)).filter(Boolean);
    if (cleanCandidates.length === 0) {
      if (micStatus) micStatus.textContent = '没听清楚刚才的话，点击「🎙️ 重新聆听」再说一遍吧！';
      return;
    }

    const targetFull = this.normalizeSpeechText(this.lastRepeatSentence);
    const coreWords = (this.lastRepeatCards && this.lastRepeatCards.length > 1)
      ? this.lastRepeatCards.slice(1).map(c => this.normalizeSpeechText(c.text)).filter(Boolean)
      : [targetFull];

    let matchedCandidate = null;
    for (const cand of cleanCandidates) {
      if (cand.includes(targetFull)) {
        matchedCandidate = cand;
        break;
      }
      const allCoreMatched = coreWords.every(w => this.matchesWordOrPinyin(cand, w));
      if (!allCoreMatched) continue;

      // 计算目标字命中比例，防止只说完全无关长句碰巧包含单字
      const targetChars = Array.from(targetFull);
      let hit = 0;
      targetChars.forEach(ch => {
        if (this.matchesWordOrPinyin(cand, ch)) hit++;
      });
      const ratio = targetChars.length > 0 ? hit / targetChars.length : 0;
      if (ratio >= 0.5) {
        matchedCandidate = cand;
        break;
      }
    }

    if (matchedCandidate) {
      if (micStatus) micStatus.textContent = `✅ 识别到你说：「${matchedCandidate}」，复述正确！`;
      this.celebrateRepeatSuccess();
      return;
    }

    // 复述未通过：温和纠错并重新示范引导重试
    const bestHeard = cleanCandidates[0];
    if (window.PECSFX) window.PECSFX.playTone('gentle');
    if (micStatus) {
      micStatus.textContent = `👂 听到你说：「${bestHeard}」，再跟着说一遍【${this.lastRepeatSentence}】吧！`;
    }

    if (this.repeatRetryCount < 2) {
      this.repeatRetryCount++;
      setTimeout(() => {
        if (!modal.classList.contains('active') || this.repeatPraised) return;
        this.speakText(`再跟我说一遍，${this.lastRepeatSentence}`, () => {
          if (modal.classList.contains('active') && !this.repeatPraised) {
            this.startAutoVoiceListening();
          }
        });
      }, 450);
    }
  }

  openRepeatFollowModal(sentenceText, cardsSnapshot) {
    const modal = document.getElementById('repeatFollowModal');
    const promptArea = document.getElementById('repeatPromptArea');
    const praiseBox = document.getElementById('repeatPraiseBox');
    const preview = document.getElementById('repeatCardsPreview');
    const textEl = document.getElementById('repeatSentenceText');
    const micStatus = document.getElementById('repeatMicStatus');
    const avatarEl = document.getElementById('repeatPartnerAvatar');
    if (!modal || !promptArea || !praiseBox) return;

    this.stopAutoVoiceListening();
    this.repeatPraised = false;
    this.repeatRetryCount = 0;
    this.lastRepeatSentence = sentenceText;
    this.lastRepeatCards = cardsSnapshot || [];
    promptArea.style.display = 'block';
    praiseBox.style.display = 'none';
    this.setRepeatWaveVisible(false);
    if (micStatus) micStatus.textContent = '🔊 正在提示跟读，播报结束后将自动开始聆听...';
    if (avatarEl && typeof VIRTUAL_PARTNERS !== 'undefined' && VIRTUAL_PARTNERS.star) {
      avatarEl.innerHTML = VIRTUAL_PARTNERS.star.renderSVG('reaching');
    }

    if (preview) {
      preview.innerHTML = '';
      this.lastRepeatCards.forEach(card => {
        const cEl = this.createCardElement(card, false);
        cEl.style.pointerEvents = 'none';
        preview.appendChild(cEl);
      });
    }
    if (textEl) textEl.textContent = sentenceText;

    modal.classList.add('active');
    setTimeout(() => {
      if (!modal.classList.contains('active')) return;
      this.speakText(`请跟着我说，${sentenceText}`, () => {
        if (modal.classList.contains('active') && !this.repeatPraised) {
          this.startAutoVoiceListening();
        }
      });
    }, 180);
  }

  celebrateRepeatSuccess() {
    if (this.repeatPraised) return;
    this.repeatPraised = true;
    this.stopAutoVoiceListening();

    const modal = document.getElementById('repeatFollowModal');
    const promptArea = document.getElementById('repeatPromptArea');
    const praiseBox = document.getElementById('repeatPraiseBox');
    const praiseText = document.getElementById('repeatPraiseText');
    if (!modal || !promptArea || !praiseBox) return;

    const praises = [
      '你复述得真棒，说得太清楚啦！',
      '太厉害啦，勇敢地说出来了！',
      '哇，声音真好听，给你一个大大的赞！'
    ];
    const msg = praises[Math.floor(Math.random() * praises.length)];
    if (praiseText) praiseText.textContent = msg;

    promptArea.style.display = 'none';
    praiseBox.style.display = 'block';

    // 标记最近一条沟通记录为已复述
    if (this.logs && this.logs.length > 0) {
      this.logs[0].repeated = true;
      this.saveLogs();
      this.refreshStats();
    }

    if (window.PECSFX) {
      window.PECSFX.playTone('success');
      window.PECSFX.launchConfetti(28);
    }
    this.speakText(msg);

    setTimeout(() => {
      modal.classList.remove('active');
    }, 1900);
  }

  startAutoVoiceListening() {
    const modal = document.getElementById('repeatFollowModal');
    const micStatus = document.getElementById('repeatMicStatus');
    if (!modal || !modal.classList.contains('active') || this.repeatPraised) return;

    this.stopAutoVoiceListening();
    this.repeatListeningActive = true;
    this.setRepeatWaveVisible(true);
    if (micStatus) micStatus.textContent = '🎙️ 正在自动聆听识别，请大声复述刚才的句子...';

    // Android APK 走原生 SpeechRecognizer 内容识别
    if (window.AndroidVoice && typeof window.AndroidVoice.startListening === 'function') {
      try {
        window.AndroidVoice.startListening();
        return;
      } catch (e) {}
    }

    // 浏览器端走 SpeechRecognition 内容识别
    this.startBrowserSpeechRecognition();
  }

  startBrowserSpeechRecognition() {
    const micStatus = document.getElementById('repeatMicStatus');
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      this.repeatListeningActive = false;
      this.setRepeatWaveVisible(false);
      if (micStatus) {
        micStatus.textContent = '当前浏览器不支持语音识别，无法自动核验内容，孩子复述后请点「🌟 手动确认夸奖」';
      }
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'zh-CN';
      rec.interimResults = true;
      rec.maxAlternatives = 5;
      this.browserSpeechRec = rec;

      rec.onresult = (event) => {
        const res = event.results[event.results.length - 1];
        if (!res) return;
        if (!res.isFinal) {
          const partial = res[0] ? res[0].transcript : '';
          if (micStatus && partial) micStatus.textContent = `🎙️ 正在识别：「${partial}」`;
          return;
        }
        const candidates = [];
        for (let i = 0; i < res.length; i++) {
          if (res[i] && res[i].transcript) candidates.push(res[i].transcript);
        }
        this.repeatListeningActive = false;
        this.setRepeatWaveVisible(false);
        this.evaluateRepeatTranscript(candidates);
      };

      rec.onerror = () => {
        this.repeatListeningActive = false;
        this.setRepeatWaveVisible(false);
        if (micStatus && !this.repeatPraised) {
          micStatus.textContent = '未识别到有效语音，点击「🎙️ 重新聆听」再试或点「手动确认夸奖」';
        }
      };

      rec.onend = () => {
        if (this.repeatListeningActive) {
          this.repeatListeningActive = false;
          this.setRepeatWaveVisible(false);
        }
      };

      rec.start();
    } catch (e) {
      this.stopAutoVoiceListening();
      if (micStatus && !this.repeatPraised) {
        micStatus.textContent = '未能开启语音识别，请直接点击「🌟 手动确认夸奖」～';
      }
    }
  }

  stopAutoVoiceListening() {
    this.repeatListeningActive = false;
    this.setRepeatWaveVisible(false);

    if (window.AndroidVoice && typeof window.AndroidVoice.stopListening === 'function') {
      try {
        window.AndroidVoice.stopListening();
      } catch (e) {}
    }

    if (this.browserSpeechRec) {
      try {
        this.browserSpeechRec.abort();
      } catch (e) {}
      this.browserSpeechRec = null;
    }
  }

  openExchangeShowcase() {
    if (this.sentence.length === 0) return;
    const modal = document.getElementById('exchangeShowcaseModal');
    const showcase = document.getElementById('exchangeCardsShowcase');
    const textEl = document.getElementById('exchangeSentenceText');
    if (!modal || !showcase) return;

    showcase.innerHTML = '';
    this.sentence.forEach(card => showcase.appendChild(this.createCardElement(card, false)));
    if (textEl) textEl.textContent = this.sentence.map(c => c.text).join(' ');

    modal.classList.add('active');
    this.speakSentence(false);
  }

  confirmExchange(isIndependent) {
    this.logCommunicationEvent(isIndependent);
    const modal = document.getElementById('exchangeShowcaseModal');
    if (modal) modal.classList.remove('active');
    this.resetSentenceToStarter();
    this.updateSentenceStrip();
  }

  recordExternalCommunicationLog(sentenceText, cardIds, contextLabel, independent = true) {
    const stu = this.getActiveStudent();
    const event = {
      id: 'log_' + Date.now() + '_' + Math.floor(Math.random() * 100),
      studentId: stu.id,
      studentName: stu.name,
      timestamp: Date.now(),
      timeStr: new Date().toLocaleTimeString(),
      dateStr: new Date().toLocaleDateString(),
      context: contextLabel || '训练',
      sentenceText,
      cardIds: cardIds || [],
      cardCount: (cardIds || []).length || 1,
      independent
    };
    this.logs.unshift(event);
    if (this.logs.length > 800) this.logs.pop();
    this.saveLogs();
    this.refreshStats();
    this.renderStudentSelector();
  }

  logCommunicationEvent(independent = true) {
    this.recordExternalCommunicationLog(
      this.sentence.map(c => c.text).join(' '),
      this.sentence.map(c => c.id),
      this.currentContext,
      independent
    );
  }

  refreshStats() {
    const totalCountEl = document.getElementById('statTotalCount');
    const todayCountEl = document.getElementById('statTodayCount');
    const indepRateEl = document.getElementById('statIndependentRate');
    const p1ProgEl = document.getElementById('statPhase1Progress');
    const topCardsEl = document.getElementById('statTopCards');
    const logsTbody = document.getElementById('logsTableBody');

    if (!totalCountEl) return;

    const stuLogs = this.getStudentLogs();
    const todayStr = new Date().toLocaleDateString();
    const todayLogs = stuLogs.filter(l => l.dateStr === todayStr);
    const indepCount = stuLogs.filter(l => l.independent !== false).length;
    const indepRate = stuLogs.length > 0 ? Math.round((indepCount / stuLogs.length) * 100) : 100;

    totalCountEl.textContent = stuLogs.length;
    todayCountEl.textContent = todayLogs.length;
    if (indepRateEl) indepRateEl.textContent = `${indepRate}%`;
    if (p1ProgEl && this.trainingEngine) {
      p1ProgEl.textContent = `${this.trainingEngine.getPhase1Count()}/30`;
    }

    const starterIds = STARTER_CARDS.map(s => s.id);
    const cardFrequencies = {};
    stuLogs.forEach(l => {
      if (l.cardIds) {
        l.cardIds.forEach(id => {
          if (!starterIds.includes(id)) cardFrequencies[id] = (cardFrequencies[id] || 0) + 1;
        });
      }
    });

    const topList = Object.entries(cardFrequencies)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, count]) => {
        const found = this.cards.find(c => c.id === id);
        return found ? `${found.text}(${count})` : id;
      });

    if (topCardsEl) topCardsEl.textContent = topList.length > 0 ? topList.join(' · ') : '暂无数据';

    if (logsTbody) {
      logsTbody.innerHTML = '';
      const recentLogs = stuLogs.slice(0, 25);
      if (recentLogs.length === 0) {
        logsTbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:#94a3b8;padding:18px;">该生尚无沟通记录，前往「PECS六阶段训练」或「自由沟通板」完成一次表达后自动保存</td></tr>`;
      } else {
        recentLogs.forEach(l => {
          const tr = document.createElement('tr');
          const modeBadge = l.independent !== false
            ? `<span style="color:#15803D;background:#DCFCE7;padding:2px 6px;border-radius:6px;font-size:11px;font-weight:700;">自主表达</span>`
            : `<span style="color:#B45309;background:#FEF3C7;padding:2px 6px;border-radius:6px;font-size:11px;font-weight:700;">辅助引导</span>`;
          const repeatBadge = l.repeated
            ? ` <span style="color:#0369A1;background:#E0F2FE;padding:2px 6px;border-radius:6px;font-size:11px;font-weight:700;">🗣️ 已复述</span>`
            : '';
          tr.innerHTML = `
            <td>${l.dateStr} ${l.timeStr}</td>
            <td><strong>${l.studentName || this.getActiveStudent().name}</strong></td>
            <td><strong style="color:#0284c7;">${l.sentenceText}</strong></td>
            <td><span class="recommend-tag">${l.context}</span></td>
            <td>${modeBadge}${repeatBadge}</td>
          `;
          logsTbody.appendChild(tr);
        });
      }
    }

    this.renderCharts(stuLogs);
    if (this.assessmentManager && this.assessmentManager.renderGrowthCurve) {
      this.assessmentManager.renderGrowthCurve();
    }
  }

  renderCharts(stuLogs) {
    const trendContainer = document.getElementById('chartTrend');
    if (!trendContainer) return;

    const days = [];
    const counts = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const str = d.toLocaleDateString();
      days.push((d.getMonth() + 1) + '/' + d.getDate());
      counts.push(stuLogs.filter(l => l.dateStr === str).length);
    }

    const maxCount = Math.max(...counts, 8);
    const width = 360;
    const height = 140;
    const padding = 25;

    const points = counts.map((c, i) => {
      const x = padding + (i / 6) * (width - 2 * padding);
      const y = height - padding - (c / maxCount) * (height - 2 * padding);
      return `${x},${y}`;
    }).join(' ');

    let svg = `<svg viewBox="0 0 ${width} ${height}" style="width:100%; height:140px; background:#F8FAFC; border-radius:12px; border:1px solid #E2E8F0;">`;
    svg += `<line x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}" stroke="#CBD5E1" stroke-width="1.5" />`;
    svg += `<polyline fill="none" stroke="#0284C7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="${points}" />`;

    counts.forEach((c, i) => {
      const x = padding + (i / 6) * (width - 2 * padding);
      const y = height - padding - (c / maxCount) * (height - 2 * padding);
      svg += `<circle cx="${x}" cy="${y}" r="4.5" fill="#0284C7" />`;
      svg += `<text x="${x}" y="${height - 6}" font-size="10" fill="#64748B" text-anchor="middle">${days[i]}</text>`;
      if (c > 0) svg += `<text x="${x}" y="${y - 8}" font-size="10" font-weight="bold" fill="#0369A1" text-anchor="middle">${c}</text>`;
    });

    svg += `</svg>`;
    trendContainer.innerHTML = svg;
  }

  bindEvents() {
    // 登录/注册切换
    const btnTabLogin = document.getElementById('btnTabLogin');
    const btnTabReg = document.getElementById('btnTabRegister');
    const regGroup = document.getElementById('regNicknameGroup');
    const btnSubmitAuth = document.getElementById('btnSubmitAuth');
    const loginErr = document.getElementById('loginErrorMsg');

    if (btnTabLogin && btnTabReg) {
      btnTabLogin.addEventListener('click', () => {
        this.authTab = 'login';
        btnTabLogin.classList.add('active');
        btnTabReg.classList.remove('active');
        if (regGroup) regGroup.style.display = 'none';
        if (btnSubmitAuth) btnSubmitAuth.textContent = '🚀 登录并进入工作流';
        if (loginErr) loginErr.textContent = '';
      });
      btnTabReg.addEventListener('click', () => {
        this.authTab = 'register';
        btnTabReg.classList.add('active');
        btnTabLogin.classList.remove('active');
        if (regGroup) regGroup.style.display = 'block';
        if (btnSubmitAuth) btnSubmitAuth.textContent = '✨ 注册家庭账号并建档';
        if (loginErr) loginErr.textContent = '';
      });
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = document.getElementById('inputLoginUser').value.trim();
        const pass = document.getElementById('inputLoginPass').value.trim();
        const childName = document.getElementById('inputRegChildName').value.trim();

        if (!user || !pass) {
          if (loginErr) loginErr.textContent = '请输入账号和密码';
          return;
        }

        if (this.authTab === 'register') {
          if (this.accounts.some(a => a.username === user)) {
            if (loginErr) loginErr.textContent = '该账号已存在，请直接登录';
            return;
          }
          const newAcc = { username: user, password: pass, label: childName ? `${childName}家庭` : user };
          this.accounts.push(newAcc);
          localStorage.setItem('pecs_accounts_v1', JSON.stringify(this.accounts));
          if (childName) {
            const stu = { id: 'stu_' + Date.now(), name: childName, age: 5 };
            this.students.unshift(stu);
            this.activeStudentId = stu.id;
            this.saveStudents();
          }
          this.currentUser = newAcc;
        } else {
          const matched = this.accounts.find(a => a.username === user && a.password === pass);
          if (!matched) {
            if (loginErr) loginErr.textContent = '账号或密码错误（演示账号：13800000001 / 123456）';
            return;
          }
          this.currentUser = matched;
        }

        localStorage.setItem('pecs_current_user_v1', JSON.stringify(this.currentUser));
        this.renderStudentSelector();
        this.applyAuthAndRoleState();
      });
    }

    const btnQuickDemo = document.getElementById('btnQuickDemoLogin');
    if (btnQuickDemo) {
      btnQuickDemo.addEventListener('click', () => {
        this.currentUser = this.accounts[0] || { username: '13800000001', label: '晨晨家庭' };
        localStorage.setItem('pecs_current_user_v1', JSON.stringify(this.currentUser));
        this.applyAuthAndRoleState();
      });
    }

    const btnLogout = document.getElementById('btnLogout');
    if (btnLogout) {
      btnLogout.addEventListener('click', () => {
        this.currentUser = null;
        localStorage.removeItem('pecs_current_user_v1');
        this.applyAuthAndRoleState();
      });
    }

    // 家长/儿童双角色切换
    const btnToggleRole = document.getElementById('btnToggleRole');
    const gateModal = document.getElementById('parentGateModal');
    const btnConfirmGate = document.getElementById('btnConfirmParentGate');
    if (btnToggleRole) {
      btnToggleRole.addEventListener('click', () => {
        if (this.roleMode === 'parent') {
          this.roleMode = 'child';
          localStorage.setItem('pecs_role_mode_v1', 'child');
          this.applyRoleMode();
        } else {
          const a = Math.floor(Math.random() * 5) + 2;
          const b = Math.floor(Math.random() * 5) + 1;
          this.gateAnswer = a + b;
          const qEl = document.getElementById('parentGateQuestion');
          const inp = document.getElementById('inputParentGateAnswer');
          if (qEl) qEl.textContent = `${a} + ${b} = ?`;
          if (inp) inp.value = '';
          if (gateModal) gateModal.classList.add('active');
        }
      });
    }
    if (btnConfirmGate) {
      btnConfirmGate.addEventListener('click', () => {
        const val = parseInt(document.getElementById('inputParentGateAnswer').value, 10);
        if (val === this.gateAnswer) {
          this.roleMode = 'parent';
          localStorage.setItem('pecs_role_mode_v1', 'parent');
          if (gateModal) gateModal.classList.remove('active');
          this.applyRoleMode();
        } else {
          alert('答案不对哦，请重新输入');
        }
      });
    }

    // 统一导航点击（主菜单卡片 + 顶部导航 + 手机底部TabBar）
    document.querySelectorAll('.menu-big-card[data-nav], .nav-pill[data-nav], .tab-item[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.switchView(btn.dataset.nav);
      });
    });

    // 训练结算弹窗快捷跳转
    const btnGoPost = document.getElementById('btnSummaryGoPost');
    if (btnGoPost) {
      btnGoPost.addEventListener('click', () => {
        document.getElementById('trainingSummaryModal').classList.remove('active');
        if (this.roleMode === 'child') {
          alert('当前为儿童模式，请先切回家长模式查看评估量表');
          return;
        }
        this.switchView('records');
        this.openRecordsSubTab('assess', 'post');
      });
    }
    const btnGoReport = document.getElementById('btnSummaryGoReport');
    if (btnGoReport) {
      btnGoReport.addEventListener('click', () => {
        document.getElementById('trainingSummaryModal').classList.remove('active');
        if (this.roleMode === 'child') {
          alert('当前为儿童模式，请先切回家长模式查看成长曲线');
          return;
        }
        this.switchView('records');
        this.openRecordsSubTab('stats');
      });
    }

    // 切换学生档案
    const stuSel = document.getElementById('studentSelect');
    if (stuSel) {
      stuSel.addEventListener('change', (e) => {
        this.activeStudentId = e.target.value;
        this.saveStudents();
        this.renderStudentSelector();
        this.renderWorkflowStepper();
        this.refreshStats();
        this.refreshRecommendations();
        if (this.trainingEngine) this.trainingEngine.renderPhaseSelector();
        if (this.assessmentManager) {
          this.assessmentManager.renderFormValues();
          this.assessmentManager.renderComparisonChart();
          this.assessmentManager.renderProcessHistory();
        }
      });
    }

    // 新增孩子弹窗
    const btnOpenAddStu = document.getElementById('btnOpenAddStudent');
    const addStuModal = document.getElementById('addStudentModal');
    const btnConfirmAddStu = document.getElementById('btnConfirmAddStudent');
    if (btnOpenAddStu && addStuModal) {
      btnOpenAddStu.addEventListener('click', () => {
        document.getElementById('inputNewStudentName').value = '';
        addStuModal.classList.add('active');
      });
    }
    if (btnConfirmAddStu) {
      btnConfirmAddStu.addEventListener('click', () => {
        const name = document.getElementById('inputNewStudentName').value.trim();
        const age = parseInt(document.getElementById('inputNewStudentAge').value, 10) || 5;
        if (!name) return alert('请输入孩子姓名');
        const newStu = { id: 'stu_' + Date.now(), name, age };
        this.students.push(newStu);
        this.activeStudentId = newStu.id;
        this.saveStudents();
        this.renderStudentSelector();
        this.renderWorkflowStepper();
        this.refreshStats();
        addStuModal.classList.remove('active');
      });
    }

    // 记录与评估子页切换
    const btnRecStats = document.getElementById('btnTabRecStats');
    const btnRecAssess = document.getElementById('btnTabRecAssess');
    if (btnRecStats && btnRecAssess) {
      btnRecStats.addEventListener('click', () => this.openRecordsSubTab('stats'));
      btnRecAssess.addEventListener('click', () => this.openRecordsSubTab('assess'));
    }

    // 制卡与词库子页切换
    const btnStCreate = document.getElementById('btnTabStudioCreate');
    const btnStLib = document.getElementById('btnTabStudioLib');
    const subCreate = document.getElementById('studioSub_create');
    const subLib = document.getElementById('studioSub_lib');
    if (btnStCreate && btnStLib) {
      btnStCreate.addEventListener('click', () => {
        btnStCreate.classList.add('active');
        btnStLib.classList.remove('active');
        subCreate.style.display = 'block';
        subLib.style.display = 'none';
      });
      btnStLib.addEventListener('click', () => {
        btnStLib.classList.add('active');
        btnStCreate.classList.remove('active');
        subLib.style.display = 'block';
        subCreate.style.display = 'none';
        this.refreshCardLibraryManager();
      });
    }

    // 句子条与朗读事件
    const btnSpeak = document.getElementById('btnSpeakSentence');
    if (btnSpeak) btnSpeak.addEventListener('click', () => this.speakSentence(true));

    const btnClear = document.getElementById('btnClearSentence');
    if (btnClear) {
      btnClear.addEventListener('click', () => {
        this.resetSentenceToStarter();
        this.updateSentenceStrip();
      });
    }

    const btnBack = document.getElementById('btnBackSentence');
    if (btnBack) {
      btnBack.addEventListener('click', () => {
        if (this.sentence.length > 1) {
          this.sentence.pop();
          this.updateSentenceStrip();
        }
      });
    }

    const btnExchange = document.getElementById('btnExchangeShow');
    if (btnExchange) btnExchange.addEventListener('click', () => this.openExchangeShowcase());

    // 自由沟通板朗读后复述夸奖事件
    const btnRepPraise = document.getElementById('btnRepeatDonePraise');
    if (btnRepPraise) btnRepPraise.addEventListener('click', () => this.celebrateRepeatSuccess());

    const btnRepAgain = document.getElementById('btnRepeatListenAgain');
    if (btnRepAgain) btnRepAgain.addEventListener('click', () => {
      if (this.lastRepeatSentence) {
        this.speakText(this.lastRepeatSentence, () => {
          const modal = document.getElementById('repeatFollowModal');
          if (modal && modal.classList.contains('active') && !this.repeatPraised) {
            this.startAutoVoiceListening();
          }
        });
      }
    });

    const btnRepSpeech = document.getElementById('btnRepeatSpeechCheck');
    if (btnRepSpeech) btnRepSpeech.addEventListener('click', () => this.startAutoVoiceListening());

    const btnSkipRep = document.getElementById('btnSkipRepeat');
    if (btnSkipRep) btnSkipRep.addEventListener('click', () => {
      this.stopAutoVoiceListening();
      const m = document.getElementById('repeatFollowModal');
      if (m) m.classList.remove('active');
    });

    const btnSkipRepTop = document.getElementById('btnSkipRepeatTop');
    if (btnSkipRepTop) btnSkipRepTop.addEventListener('click', () => this.stopAutoVoiceListening());

    const btnExchangeSpeak = document.getElementById('btnExchangeSpeak');
    if (btnExchangeSpeak) btnExchangeSpeak.addEventListener('click', () => this.speakSentence(false));

    const btnConfirmIndep = document.getElementById('btnConfirmIndependent');
    if (btnConfirmIndep) btnConfirmIndep.addEventListener('click', () => this.confirmExchange(true));

    const btnConfirmPrompt = document.getElementById('btnConfirmPrompted');
    if (btnConfirmPrompt) btnConfirmPrompt.addEventListener('click', () => this.confirmExchange(false));

    const stripBoard = document.getElementById('sentenceStripBoard');
    if (stripBoard) {
      stripBoard.addEventListener('dragover', (e) => {
        e.preventDefault();
        stripBoard.classList.add('drag-over');
      });
      stripBoard.addEventListener('dragleave', () => stripBoard.classList.remove('drag-over'));
      stripBoard.addEventListener('drop', (e) => {
        e.preventDefault();
        stripBoard.classList.remove('drag-over');
        try {
          const data = e.dataTransfer.getData('text/plain');
          if (data) {
            const card = JSON.parse(data);
            this.addToSentence(card);
            this.speakSingleCard(card);
          }
        } catch (err) {}
      });
    }

    document.querySelectorAll('.btn-close-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
      });
    });

    const searchInput = document.getElementById('inputSearchLibrary');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => this.refreshCardLibraryManager(e.target.value.trim()));
    }

    this.initCardCreator();
    this.initSettingsEvents();
  }

  initCardCreator() {
    const fileInput = document.getElementById('inputCardPhoto');
    const previewWrap = document.getElementById('cardPhotoPreview');
    const previewImg = document.getElementById('previewImg');
    const textInput = document.getElementById('inputCardText');
    const pinyinInput = document.getElementById('inputCardPinyin');
    const btnSave = document.getElementById('btnSaveNewCard');
    const btnPreviewVoice = document.getElementById('btnPreviewVoice');
    const btnToggleRecord = document.getElementById('btnToggleRecord');
    const btnPlayRecorded = document.getElementById('btnPlayRecorded');
    const btnClearRecord = document.getElementById('btnClearRecord');
    const recordStatusText = document.getElementById('recordStatusText');

    let currentImageDataUrl = '';

    if (textInput && pinyinInput) {
      textInput.addEventListener('input', (e) => {
        const autoPy = autoGeneratePinyin(e.target.value);
        if (autoPy) pinyinInput.value = autoPy;
      });
    }

    if (previewWrap && fileInput) previewWrap.addEventListener('click', () => fileInput.click());

    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = 256;
            canvas.height = 256;
            const ctx = canvas.getContext('2d');
            const size = Math.min(img.width, img.height);
            ctx.drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, 0, 0, 256, 256);
            currentImageDataUrl = canvas.toDataURL('image/jpeg', 0.85);
            if (previewImg) {
              previewImg.src = currentImageDataUrl;
              previewImg.style.display = 'block';
            }
          };
          img.src = event.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    if (btnToggleRecord) {
      btnToggleRecord.addEventListener('click', async () => {
        if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
          this.mediaRecorder.stop();
          btnToggleRecord.textContent = '🎙️ 重新录音';
          return;
        }
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          this.recordedChunks = [];
          this.mediaRecorder = new MediaRecorder(stream);
          this.mediaRecorder.ondataavailable = (ev) => {
            if (ev.data.size > 0) this.recordedChunks.push(ev.data);
          };
          this.mediaRecorder.onstop = () => {
            stream.getTracks().forEach(t => t.stop());
            const blob = new Blob(this.recordedChunks, { type: 'audio/webm' });
            const r = new FileReader();
            r.onloadend = () => {
              this.currentRecordedAudio = r.result;
              if (recordStatusText) recordStatusText.textContent = '✅ 已录制家长专属语音';
              if (btnPlayRecorded) btnPlayRecorded.style.display = 'inline-flex';
              if (btnClearRecord) btnClearRecord.style.display = 'inline-flex';
            };
            r.readAsDataURL(blob);
          };
          this.mediaRecorder.start();
          btnToggleRecord.textContent = '⏹️ 停止录音';
          if (recordStatusText) recordStatusText.textContent = '🔴 正在录音中...';
        } catch (err) {
          alert('无法访问麦克风，请检查权限或直接使用离线TTS');
        }
      });
    }

    if (btnPlayRecorded) {
      btnPlayRecorded.addEventListener('click', () => {
        if (this.currentRecordedAudio) new Audio(this.currentRecordedAudio).play();
      });
    }

    if (btnClearRecord) {
      btnClearRecord.addEventListener('click', () => {
        this.currentRecordedAudio = '';
        if (recordStatusText) recordStatusText.textContent = '未录制自定义语音 (将使用系统TTS)';
        if (btnPlayRecorded) btnPlayRecorded.style.display = 'none';
        if (btnClearRecord) btnClearRecord.style.display = 'none';
      });
    }

    if (btnPreviewVoice) {
      btnPreviewVoice.addEventListener('click', () => {
        const text = textInput.value.trim();
        if (text) this.speakText(text);
        else alert('请先输入卡片词汇名称');
      });
    }

    if (btnSave) {
      btnSave.addEventListener('click', () => {
        const text = textInput.value.trim();
        const pinyin = pinyinInput.value.trim();
        const category = document.getElementById('selectCardCategory').value;
        const tag = document.getElementById('selectCardTag').value;
        if (!text) return alert('请输入词汇汉字！');

        const posMap = { food: 'noun', toy: 'noun', action: 'verb', daily: 'verb', emotion: 'adj', people: 'people', social: 'social' };
        const pos = posMap[category] || 'noun';
        const fz = FITZGERALD_COLORS[pos] || FITZGERALD_COLORS.noun;

        const newCard = {
          id: 'custom_' + Date.now(),
          text,
          pinyin,
          category,
          pos,
          tags: [tag, 'custom'],
          color: fz.bg,
          borderColor: fz.border,
          customImg: currentImageDataUrl || '',
          customAudio: this.currentRecordedAudio || '',
          hidden: false,
          icon: currentImageDataUrl ? '' : `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="${fz.bg}" stroke="${fz.border}" stroke-width="3"/><text x="32" y="40" font-size="22" font-weight="bold" fill="${fz.border}" text-anchor="middle">${text.charAt(0)}</text></svg>`
        };

        this.cards.unshift(newCard);
        this.saveCards();
        this.refreshCardsView();
        this.refreshRecommendations();
        this.refreshCardLibraryManager();
        alert(`成功制作新卡片【${text}】！`);

        textInput.value = '';
        pinyinInput.value = '';
        if (previewImg) previewImg.style.display = 'none';
        currentImageDataUrl = '';
        this.currentRecordedAudio = '';
      });
    }
  }

  refreshCardLibraryManager(searchTerm = '') {
    const listWrap = document.getElementById('cardLibraryList');
    if (!listWrap) return;
    listWrap.innerHTML = '';

    const starterIds = STARTER_CARDS.map(s => s.id);
    const displayCards = this.cards.filter(c => {
      if (starterIds.includes(c.id)) return false;
      if (!searchTerm) return true;
      return c.text.includes(searchTerm) || c.category.includes(searchTerm);
    });

    displayCards.forEach(card => {
      const item = document.createElement('div');
      item.style.cssText = 'display:flex; align-items:center; justify-content:space-between; padding:10px 14px; border:1.5px solid #E2E8F0; border-radius:12px; margin-bottom:8px; background:#fff;';
      item.innerHTML = `
        <div style="display:flex; align-items:center; gap:10px;">
          <span style="width:10px; height:10px; border-radius:50%; background:${card.borderColor || '#94A3B8'};"></span>
          <span style="font-size:15px; font-weight:bold; color:#0F172A;">${card.text}</span>
          <span style="font-size:12px; color:#64748B;">${card.pinyin || ''}</span>
          <span class="recommend-tag">${card.category}</span>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <button type="button" class="btn-action-ghost btn-toggle-vis" style="padding:4px 10px; font-size:12px; ${card.hidden ? 'opacity:0.6;' : 'background:#DCFCE7;color:#15803D;border-color:#86EFAC;'}">
            ${card.hidden ? '已隐藏' : '显示中'}
          </button>
          ${card.id.startsWith('custom_') ? `<button type="button" class="btn-action-ghost btn-del-custom" style="padding:4px 10px; font-size:12px; color:#ef4444; border-color:#fca5a5;">删除</button>` : ''}
        </div>
      `;

      item.querySelector('.btn-toggle-vis').addEventListener('click', () => {
        card.hidden = !card.hidden;
        this.saveCards();
        this.refreshCardsView();
        this.refreshRecommendations();
        this.refreshCardLibraryManager(searchTerm);
      });

      const delBtn = item.querySelector('.btn-del-custom');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          if (confirm(`确认删除卡片【${card.text}】吗？`)) {
            this.cards = this.cards.filter(c => c.id !== card.id);
            this.saveCards();
            this.refreshCardsView();
            this.refreshRecommendations();
            this.refreshCardLibraryManager(searchTerm);
          }
        });
      }
      listWrap.appendChild(item);
    });
  }

  initSettingsEvents() {
    const rateRange = document.getElementById('settingRate');
    const rateValue = document.getElementById('rateValueLabel');
    if (rateRange) {
      rateRange.value = this.settings.rate;
      if (rateValue) rateValue.textContent = this.settings.rate + 'x';
      rateRange.addEventListener('input', (e) => {
        this.settings.rate = parseFloat(e.target.value);
        if (rateValue) rateValue.textContent = this.settings.rate + 'x';
        this.saveSettings();
      });
    }

    const densitySel = document.getElementById('settingGridDensity');
    if (densitySel) {
      densitySel.addEventListener('change', (e) => {
        this.settings.gridDensity = e.target.value;
        this.saveSettings();
        this.applyGridDensity();
      });
    }

    const voiceSelect = document.getElementById('settingVoice');
    if (voiceSelect) {
      voiceSelect.addEventListener('change', (e) => {
        this.settings.voiceName = e.target.value;
        this.saveSettings();
      });
    }

    const fxToggle = document.getElementById('settingEnableFx');
    if (fxToggle) {
      fxToggle.checked = this.settings.enableFx !== false;
      fxToggle.addEventListener('change', (e) => {
        this.settings.enableFx = e.target.checked;
        if (window.PECSFX) window.PECSFX.enabled = this.settings.enableFx;
        this.saveSettings();
      });
    }

    const btnExportCSV = document.getElementById('btnExportLogsCSV');
    if (btnExportCSV) {
      btnExportCSV.addEventListener('click', () => {
        const stu = this.getActiveStudent();
        const stuLogs = this.getStudentLogs();
        if (stuLogs.length === 0) return alert('该生暂无学习记录可导出');
        const header = '\uFEFF学生姓名,日期,时间,表达句子,情境,卡片数,表达方式\n';
        const rows = stuLogs.map(l =>
          `${l.studentName || stu.name},${l.dateStr},${l.timeStr},"${l.sentenceText}",${l.context},${l.cardCount},${l.independent !== false ? '自主表达' : '辅助引导'}`
        ).join('\n');
        const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${stu.name}_学习记录_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      });
    }

    const btnExport = document.getElementById('btnExportPack');
    if (btnExport) {
      btnExport.addEventListener('click', () => {
        const bundle = { version: '3.0', appName: '声动星河电子PECS', exportedAt: new Date().toISOString(), students: this.students, cards: this.cards, logs: this.logs };
        const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `电子PECS_离线卡包_${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
      });
    }

    const btnImport = document.getElementById('btnImportPack');
    const inputImport = document.getElementById('inputImportFile');
    if (btnImport && inputImport) {
      btnImport.addEventListener('click', () => inputImport.click());
      inputImport.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const data = JSON.parse(event.target.result);
            if (data && data.cards && Array.isArray(data.cards)) {
              this.cards = data.cards;
              this.saveCards();
              this.refreshCardsView();
              this.refreshRecommendations();
              this.refreshCardLibraryManager();
              alert(`成功导入卡包！包含 ${data.cards.length} 张沟通卡。`);
            }
          } catch (err) {
            alert('卡包文件解析失败');
          }
        };
        reader.readAsText(file);
      });
    }

    const btnReset = document.getElementById('btnResetDefaults');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        if (confirm('确定要恢复系统默认词库吗？')) {
          this.cards = [...DEFAULT_CARDS];
          this.saveCards();
          this.refreshCardsView();
          this.refreshRecommendations();
          this.refreshCardLibraryManager();
          alert('已恢复默认核心词库！');
        }
      });
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.pecsApp = new PECSApplication();
});
