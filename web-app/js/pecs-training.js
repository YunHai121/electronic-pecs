/**
 * 声动星河 · PECS 六阶段结构化训练引擎 (Phase I - Phase VI)
 * 严格遵循 PECS 六阶段临床规范与 ASD 低感官过载设计
 */

const PECS_PHASE_META = [
  {
    id: 1,
    code: 'I',
    title: '第一阶段 · 物品交换',
    shortName: '物品交换',
    goal: '看见喜欢物品时，无语言提示下自发拿起唯一图卡递交沟通伙伴',
    standard: '不加语言提示，一次只呈现1张图片，使用不同增强物但每次仅1种，累计30次以上交换练习。',
    assistBadge: '🤝 建议真人双人协助（主训+辅训）｜支持虚拟伙伴模拟',
    assistType: 'human_recommended',
    color: '#0284C7',
    bg: '#E0F2FE'
  },
  {
    id: 2,
    code: 'II',
    title: '第二阶段 · 增进自发沟通',
    shortName: '距离坚持',
    goal: '走向沟通簿取下图卡，走近不同距离的伙伴并引起注意后递卡交换',
    standard: '先熟悉把玩物品约10秒，再从沟通簿取卡，逐步拉远伙伴与沟通簿距离（非同一直线）并褪除提示。',
    assistBadge: '🤝 建议真人协助（拉远距离与褪除提示）｜支持虚拟场景模拟',
    assistType: 'human_recommended',
    color: '#0D9488',
    bg: '#CCFBF1'
  },
  {
    id: 3,
    code: 'III',
    title: '第三阶段 · 辨认图卡',
    shortName: '图卡区辨',
    goal: '在2张及以上图卡中准确辨别想要的物品图卡并交换',
    standard: '先练喜欢vs不喜欢/无关（3A），再练喜欢vs喜欢及多卡区辨（3B），卡片数量渐增、尺寸渐小。',
    assistBadge: '🧸 支持虚拟伙伴主导（家长旁观确认）',
    assistType: 'virtual_lead',
    color: '#D97706',
    bg: '#FEF3C7'
  },
  {
    id: 4,
    code: 'IV',
    title: '第四阶段 · 「我要…」句型',
    shortName: '句型结构',
    goal: '先拿「我想要」放在句带左侧，再放物品在右侧，递交并共同注意指读',
    standard: '使用魔鬼粘句带，「我想要」在左、物品卡在右；先拿对「我要」先赞美，交换时一起指读再给增强物。',
    assistBadge: '🧸 虚拟伙伴引导 + 家长共同注意跟读',
    assistType: 'virtual_lead',
    color: '#7C3AED',
    bg: '#EDE9FE'
  },
  {
    id: 5,
    code: 'V',
    title: '第五阶段 · 回答「你想要什么？」',
    shortName: '应答提问',
    goal: '听到「你想要什么？」后自发用「我想要 + 物品」句带作答',
    standard: '提问时指向「我想要」图卡提示，随后按轮次渐进褪除提示，过渡到完全自发回答。',
    assistBadge: '🧸 虚拟伙伴语音提问 + 自动渐进褪除提示',
    assistType: 'virtual_lead',
    color: '#2563EB',
    bg: '#DBEAFE'
  },
  {
    id: 6,
    code: 'VI',
    title: '第六阶段 · 自发陈述与表达',
    shortName: '自发陈述',
    goal: '区分「我想要」与「我看到 / 这是 / 我有」，回应提问并自发陈述',
    standard: '对熟悉但非最喜欢物品用「我看到/这是」陈述；陈述性表达不给实物增强物，仅给社会性赞美与支持。',
    assistBadge: '🧸 虚拟伙伴情境提问 + 社会性增强',
    assistType: 'virtual_lead',
    color: '#059669',
    bg: '#D1FAE5'
  }
];

class PECSTrainingEngine {
  constructor(app) {
    this.app = app;
    this.sessions = {}; // keyed by studentId -> array of session records
    this.phase1Counts = {}; // keyed by studentId -> cumulative Phase I exchanges (target 30)
    this.activePhase = 1;
    this.targetRounds = 5;
    this.mode = 'virtual'; // 'virtual' | 'human'
    this.partnerId = 'star';
    this.phase3Sub = '3A'; // '3A' (liked vs disliked) | '3B' (liked vs liked, shrinking)

    this.sessionState = null;
    this.phase2Timer = null;
    this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem('pecs_training_sessions_v1');
      if (raw) this.sessions = JSON.parse(raw);
      const p1 = localStorage.getItem('pecs_phase1_counts_v1');
      if (p1) this.phase1Counts = JSON.parse(p1);
    } catch (e) {
      console.error('加载训练记录失败', e);
    }
  }

  save() {
    localStorage.setItem('pecs_training_sessions_v1', JSON.stringify(this.sessions));
    localStorage.setItem('pecs_phase1_counts_v1', JSON.stringify(this.phase1Counts));
  }

  getStudentSessions(studentId = null) {
    const sid = studentId || this.app.activeStudentId || 'stu_default';
    return this.sessions[sid] || [];
  }

  getPhase1Count(studentId = null) {
    const sid = studentId || this.app.activeStudentId || 'stu_default';
    return this.phase1Counts[sid] || 0;
  }

  getReinforcerPool() {
    const visible = (this.app.cards || []).filter(
      c => !c.hidden && (c.category === 'food' || c.category === 'toy')
    );
    return visible.length > 0 ? visible : DEFAULT_CARDS.filter(c => c.category === 'food' || c.category === 'toy');
  }

  initUI() {
    this.renderPhaseSelector();
    this.bindSetupEvents();
    this.showSetupView();
  }

  renderPhaseSelector() {
    const grid = document.getElementById('phaseSelectGrid');
    if (!grid) return;
    grid.innerHTML = '';

    const p1Total = this.getPhase1Count();
    const stuSessions = this.getStudentSessions();

    PECS_PHASE_META.forEach(meta => {
      const completedCount = stuSessions.filter(s => s.phase === meta.id).length;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `phase-select-card ${this.activePhase === meta.id ? 'active' : ''}`;
      card.style.setProperty('--phase-color', meta.color);
      card.style.setProperty('--phase-bg', meta.bg);

      const extraProgress = meta.id === 1
        ? `<div class="phase-p1-bar"><div class="phase-p1-fill" style="width:${Math.min(100, Math.round((p1Total / 30) * 100))}%"></div></div><span class="phase-mini-stat">累计 ${p1Total}/30 次</span>`
        : `<span class="phase-mini-stat">已完成 ${completedCount} 组练习</span>`;

      card.innerHTML = `
        <div class="phase-card-top">
          <span class="phase-badge" style="background:${meta.bg};color:${meta.color};">Phase ${meta.code}</span>
          ${extraProgress}
        </div>
        <div class="phase-card-title">${meta.title}</div>
        <div class="phase-card-goal">${meta.goal}</div>
        <div class="phase-assist-pill ${meta.assistType}">${meta.assistBadge}</div>
      `;

      card.addEventListener('click', () => {
        this.activePhase = meta.id;
        this.renderPhaseSelector();
        this.updateSetupDetail();
      });
      grid.appendChild(card);
    });

    this.updateSetupDetail();
  }

  updateSetupDetail() {
    const meta = PECS_PHASE_META.find(m => m.id === this.activePhase) || PECS_PHASE_META[0];
    const detailBox = document.getElementById('phaseSetupDetail');
    const p3Wrap = document.getElementById('phase3SubSelector');
    if (p3Wrap) {
      p3Wrap.style.display = this.activePhase === 3 ? 'flex' : 'none';
    }
    if (!detailBox) return;

    detailBox.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
        <strong style="font-size:16px;color:#0F172A;">${meta.title}</strong>
        <span class="phase-assist-pill ${meta.assistType}">${meta.assistBadge}</span>
      </div>
      <p style="font-size:13px;color:#475569;line-height:1.55;margin-bottom:6px;">
        <strong>临床参照标准：</strong>${meta.standard}
      </p>
    `;
  }

  bindSetupEvents() {
    document.querySelectorAll('.round-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.round-chip').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.targetRounds = parseInt(btn.dataset.rounds, 10) || 5;
      });
    });

    document.querySelectorAll('.mode-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-chip').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.mode = btn.dataset.mode || 'virtual';
      });
    });

    document.querySelectorAll('.phase3-sub-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.phase3-sub-chip').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.phase3Sub = btn.dataset.sub || '3A';
      });
    });

    const btnStart = document.getElementById('btnStartTrainingSession');
    if (btnStart) {
      btnStart.addEventListener('click', () => this.startSession());
    }

    const btnExit = document.getElementById('btnExitTrainingStage');
    if (btnExit) {
      btnExit.addEventListener('click', () => {
        this.clearTimers();
        this.showSetupView();
      });
    }
  }

  showSetupView() {
    this.clearTimers();
    const setupEl = document.getElementById('trainingSetupPanel');
    const stageEl = document.getElementById('trainingActiveStage');
    if (setupEl) setupEl.style.display = 'block';
    if (stageEl) stageEl.style.display = 'none';
    this.renderPhaseSelector();
  }

  clearTimers() {
    if (this.phase2Timer) {
      clearInterval(this.phase2Timer);
      this.phase2Timer = null;
    }
  }

  startSession(overridePhase = null) {
    if (overridePhase) this.activePhase = overridePhase;
    const pool = this.getReinforcerPool();
    const initialReinforcer = pool[0];

    this.sessionState = {
      phase: this.activePhase,
      totalRounds: this.targetRounds,
      currentRound: 1,
      independentCount: 0,
      promptedCount: 0,
      correctFirstTry: 0,
      wrongAttempts: 0,
      startTime: Date.now(),
      reinforcer: initialReinforcer,
      // Phase II step: 'play' (10s) -> 'pick_book' -> 'attention_give'
      p2Step: 'play',
      p2Picked: false,
      p2Attention: false,
      // Phase IV-VI strip
      stripCards: [],
      p4JointReading: false,
      p6PromptType: 'see' // 'see' | 'this' | 'want'
    };

    const setupEl = document.getElementById('trainingSetupPanel');
    const stageEl = document.getElementById('trainingActiveStage');
    if (setupEl) setupEl.style.display = 'none';
    if (stageEl) stageEl.style.display = 'block';

    this.prepareRound();
  }

  prepareRound() {
    this.clearTimers();
    const st = this.sessionState;
    if (!st) return;

    const pool = this.getReinforcerPool();
    if (!st.reinforcer || st.phase >= 3) {
      st.reinforcer = pool[(st.currentRound - 1) % pool.length];
    }

    st.p2Step = 'play';
    st.p2Picked = false;
    st.p2Attention = false;
    st.stripCards = [];
    st.p4JointReading = false;
    st.roundHadError = false;

    if (st.phase === 6) {
      const types = ['see', 'this', 'want'];
      st.p6PromptType = types[(st.currentRound - 1) % types.length];
      if (st.p6PromptType !== 'want') {
        st.targetCommentCard = FAMILIAR_COMMENT_CARDS[(st.currentRound - 1) % FAMILIAR_COMMENT_CARDS.length];
      }
    }

    this.renderActiveStage();
  }

  renderActiveStage() {
    const st = this.sessionState;
    const meta = PECS_PHASE_META.find(m => m.id === st.phase);
    const headerTitle = document.getElementById('stagePhaseTitle');
    const roundLabel = document.getElementById('stageRoundLabel');
    const assistBadge = document.getElementById('stageAssistBadge');
    const progressFill = document.getElementById('stageProgressFill');
    const stageBody = document.getElementById('trainingStageBody');

    if (headerTitle) headerTitle.textContent = meta.title;
    if (roundLabel) roundLabel.textContent = `第 ${st.currentRound} / ${st.totalRounds} 轮`;
    if (assistBadge) {
      assistBadge.textContent = this.mode === 'human'
        ? `👨‍👩‍👧 真人协助模式 · ${meta.assistBadge}`
        : meta.assistBadge;
    }
    if (progressFill) {
      progressFill.style.width = `${Math.round(((st.currentRound - 1) / st.totalRounds) * 100)}%`;
    }

    if (!stageBody) return;
    stageBody.innerHTML = '';
    stageBody.classList.remove('stage-round-enter');
    void stageBody.offsetWidth;
    stageBody.classList.add('stage-round-enter');

    switch (st.phase) {
      case 1: this.renderPhase1(stageBody); break;
      case 2: this.renderPhase2(stageBody); break;
      case 3: this.renderPhase3(stageBody); break;
      case 4: this.renderPhase4(stageBody); break;
      case 5: this.renderPhase5(stageBody); break;
      case 6: this.renderPhase6(stageBody); break;
    }
  }

  renderCardVisualHTML(card, emojiClass = 'train-emoji-icon') {
    if (card.customImg) {
      return `<img src="${card.customImg}" alt="${card.text}" style="width:100%;height:100%;object-fit:cover;border-radius:12px;">`;
    }
    if (card.icon && String(card.icon).trim().startsWith('<svg')) {
      return card.icon;
    }
    return `<span class="${emojiClass}">${card.icon || '🖼️'}</span>`;
  }

  createCartoonCardHTML(card, sizeClass = 'train-card-lg') {
    const imgHtml = this.renderCardVisualHTML(card, 'train-emoji-icon');
    return `
      <div class="train-card ${sizeClass}" data-card-id="${card.id}" style="background:${card.color || '#FFF7ED'};border-color:${card.borderColor || '#F97316'};">
        <div class="train-card-pinyin">${card.pinyin || ''}</div>
        <div class="train-card-icon">${imgHtml}</div>
        <div class="train-card-text">${card.text}</div>
      </div>
    `;
  }

  renderPartnerZone(bubbleText, mood = 'waiting', itemCard = null, distanceStage = 'near') {
    const partner = VIRTUAL_PARTNERS[this.partnerId] || VIRTUAL_PARTNERS.star;
    const itemHtml = itemCard
      ? `<div class="partner-held-item">
          <div class="held-item-icon">${this.renderCardVisualHTML(itemCard, 'held-emoji-icon')}</div>
          <span>${itemCard.text}</span>
         </div>`
      : '';
    return `
      <div class="partner-stage distance-${distanceStage}" id="partnerDropZone">
        <div class="partner-avatar-box">
          <div class="partner-svg">${partner.renderSVG(mood)}</div>
          <div class="partner-name-tag">${partner.name}</div>
        </div>
        <div class="partner-bubble-wrap">
          <div class="partner-speech-bubble">${bubbleText}</div>
          ${itemHtml}
        </div>
      </div>
    `;
  }

  // ========================================================
  // Phase I: 无语言提示，单一图卡交换，每次仅一种增强物，累计30次进度
  // ========================================================
  renderPhase1(container) {
    const st = this.sessionState;
    const p1Total = this.getPhase1Count();
    const pool = this.getReinforcerPool();

    container.innerHTML = `
      <div class="phase-rule-banner">
        <span>🤫 <strong>无语言提示规则：</strong>不发出语言催促，等孩子看见喜欢物品后自发拿起下方唯一图卡交给伙伴</span>
        <div class="p1-counter-pill">累计练习：<strong>${p1Total}</strong> / 30 次</div>
      </div>

      ${this.renderPartnerZone('（微笑等待中，手中拿着孩子喜欢的物品，请勿语言提示）', 'reaching', st.reinforcer)}

      <div class="phase-toolbar-row">
        <span style="font-size:13px;color:#64748B;font-weight:700;">每次只用一种增强物（可更换）：</span>
        <div class="reinforcer-pills">
          ${pool.slice(0, 6).map(c => `
            <button type="button" class="reinforcer-chip ${c.id === st.reinforcer.id ? 'active' : ''}" data-rid="${c.id}">
              ${c.text}
            </button>
          `).join('')}
        </div>
      </div>

      <div class="phase-single-card-arena">
        <div id="p1DraggableCard" draggable="true" style="cursor:pointer;">
          ${this.createCartoonCardHTML(st.reinforcer, 'train-card-xl')}
        </div>
        <div class="arena-hint">👆 点击图卡或拖拽到上方伙伴手中完成交换</div>
      </div>

      <div class="human-assist-bar">
        <button type="button" id="btnP1Indep" class="btn-assist-ok">✅ 自主拿起并交换 (记录一次)</button>
        <button type="button" id="btnP1Prompt" class="btn-assist-help">🤝 协助者肢体辅助完成</button>
      </div>
    `;

    container.querySelectorAll('.reinforcer-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const found = pool.find(c => c.id === btn.dataset.rid);
        if (found) {
          st.reinforcer = found;
          this.renderActiveStage();
        }
      });
    });

    const cardWrap = document.getElementById('p1DraggableCard');
    const dropZone = document.getElementById('partnerDropZone');

    if (cardWrap) {
      cardWrap.addEventListener('click', () => {
        if (window.PECSFX) window.PECSFX.playTone('pop');
        if (window.PECSFX && dropZone) {
          dropZone.classList.add('fx-partner-jump');
          window.PECSFX.flyCard(cardWrap, dropZone, () => {
            this.completeRound(true, st.reinforcer.text, [st.reinforcer.id]);
          });
        } else {
          this.completeRound(true, st.reinforcer.text, [st.reinforcer.id]);
        }
      });
      cardWrap.addEventListener('dragstart', (e) => e.dataTransfer.setData('text/plain', 'p1_card'));
    }
    if (dropZone) {
      dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drop-highlight'); });
      dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drop-highlight'));
      dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drop-highlight');
        this.completeRound(true, st.reinforcer.text, [st.reinforcer.id]);
      });
    }

    const btnIndep = document.getElementById('btnP1Indep');
    const btnPrompt = document.getElementById('btnP1Prompt');
    if (btnIndep) btnIndep.addEventListener('click', () => this.completeRound(true, st.reinforcer.text, [st.reinforcer.id]));
    if (btnPrompt) btnPrompt.addEventListener('click', () => this.completeRound(false, st.reinforcer.text, [st.reinforcer.id]));
  }

  // ========================================================
  // Phase II: 把玩10秒 -> 沟通簿取卡 -> 跨距离引起伙伴注意并交换
  // ========================================================
  renderPhase2(container) {
    const st = this.sessionState;
    const distMap = ['near', 'medium', 'far'];
    const distLabels = { near: '近距离', medium: '中距离（非同一直线）', far: '远距离（跨区坚持）' };
    const currentDist = distMap[(st.currentRound - 1) % 3];

    if (st.p2Step === 'play') {
      let sec = 10;
      container.innerHTML = `
        <div class="phase-rule-banner">
          <span>🧸 <strong>步骤 1/3 · 先熟悉把玩增强物（约10秒）：</strong>让孩子先体验物品，再把物品放到拿不到的地方</span>
        </div>
        <div class="p2-play-box">
          <div class="p2-play-item">${this.createCartoonCardHTML(st.reinforcer, 'train-card-lg')}</div>
          <div class="p2-countdown">把玩熟悉倒计时：<strong id="p2TimerNum">${sec}</strong> 秒</div>
          <button type="button" id="btnP2SkipPlay" class="btn-speak" style="margin-top:10px;">
            <span>➡️</span> <span>已熟悉，放回远处并开始沟通簿取卡</span>
          </button>
        </div>
      `;
      this.phase2Timer = setInterval(() => {
        sec--;
        const numEl = document.getElementById('p2TimerNum');
        if (numEl) numEl.textContent = Math.max(0, sec);
        if (sec <= 0) {
          this.clearTimers();
          st.p2Step = 'exchange';
          this.renderActiveStage();
        }
      }, 1000);

      document.getElementById('btnP2SkipPlay').addEventListener('click', () => {
        this.clearTimers();
        st.p2Step = 'exchange';
        this.renderActiveStage();
      });
      return;
    }

    container.innerHTML = `
      <div class="phase-rule-banner">
        <span>🚶 <strong>步骤 2-3 · 走向沟通簿取卡 ➔ 唤起伙伴注意 ➔ 递卡交换</strong>（当前：${distLabels[currentDist]}）</span>
      </div>

      <div class="p2-spatial-arena">
        ${this.renderPartnerZone(
          st.p2Attention ? '我注意到你啦！请把图卡放在我手里吧 🤝' : '（伙伴在稍远处，请先点击「唤起注意」再递卡）',
          st.p2Attention ? 'reaching' : 'waiting',
          st.reinforcer,
          currentDist
        )}

        <div class="p2-actions-row">
          <div class="comm-book-box ${st.p2Picked ? 'picked' : ''}">
            <div class="comm-book-title">📘 个人沟通簿</div>
            ${st.p2Picked
              ? `<div class="book-picked-badge">✅ 已从沟通簿取下【${st.reinforcer.text}】</div>`
              : `<div id="btnP2PickCard" style="cursor:pointer;">${this.createCartoonCardHTML(st.reinforcer, 'train-card-md')}</div>
                 <div class="arena-hint">1. 点击从沟通簿取下图卡</div>`
            }
          </div>

          <div class="p2-step-controls">
            <button type="button" id="btnP2Attention" class="btn-action-ghost ${st.p2Attention ? 'done-step' : ''}" style="padding:12px 18px;font-size:15px;">
              ${st.p2Attention ? '✅ 已唤起伙伴注意' : '👋 2. 拍拍伙伴引起注意'}
            </button>
            <button type="button" id="btnP2Deliver" class="btn-speak" ${!(st.p2Picked && st.p2Attention) ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
              <span>🤝</span> <span>3. 把图卡放到伙伴手里</span>
            </button>
          </div>
        </div>
      </div>

      <div class="human-assist-bar">
        <button type="button" id="btnP2Indep" class="btn-assist-ok">✅ 自主完成远距离交换</button>
        <button type="button" id="btnP2Prompt" class="btn-assist-help">🤝 协助者辅助完成</button>
      </div>
    `;

    const pickBtn = document.getElementById('btnP2PickCard');
    if (pickBtn) {
      pickBtn.addEventListener('click', () => {
        if (window.PECSFX) {
          window.PECSFX.playTone('snap');
          window.PECSFX.spawnSparklesAtElement(pickBtn, 10);
        }
        st.p2Picked = true;
        setTimeout(() => this.renderActiveStage(), 220);
      });
    }
    const attBtn = document.getElementById('btnP2Attention');
    if (attBtn) {
      attBtn.addEventListener('click', () => {
        if (window.PECSFX) {
          window.PECSFX.playTone('attention');
          window.PECSFX.triggerRipple(attBtn);
        }
        st.p2Attention = true;
        this.app.speakText('我看向你啦');
        setTimeout(() => this.renderActiveStage(), 240);
      });
    }
    const delBtn = document.getElementById('btnP2Deliver');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        if (st.p2Picked && st.p2Attention) {
          this.completeRound(true, st.reinforcer.text, [st.reinforcer.id]);
        }
      });
    }
    document.getElementById('btnP2Indep').addEventListener('click', () => this.completeRound(true, st.reinforcer.text, [st.reinforcer.id]));
    document.getElementById('btnP2Prompt').addEventListener('click', () => this.completeRound(false, st.reinforcer.text, [st.reinforcer.id]));
  }

  // ========================================================
  // Phase III: 3A 喜欢vs不喜欢/无关；3B 喜欢vs喜欢，卡片渐增、尺寸渐小
  // ========================================================
  renderPhase3(container) {
    const st = this.sessionState;
    const pool = this.getReinforcerPool();
    const target = st.reinforcer;

    let options = [target];
    let sizeClass = 'train-card-lg';
    let ruleHint = '';

    if (this.phase3Sub === '3A') {
      const dist = NON_PREFERRED_CARDS[(st.currentRound - 1) % NON_PREFERRED_CARDS.length];
      options.push(dist);
      sizeClass = 'train-card-lg';
      ruleHint = '3A 喜欢 vs 无关物品区辨：伙伴手里拿着喜欢的物品，请从 2 张图卡中选出对应的那一张';
    } else {
      const count = st.currentRound <= 2 ? 2 : (st.currentRound <= 4 ? 3 : 4);
      sizeClass = count === 2 ? 'train-card-lg' : (count === 3 ? 'train-card-md' : 'train-card-sm');
      const others = pool.filter(c => c.id !== target.id).sort(() => 0.5 - Math.random()).slice(0, count - 1);
      options = [target, ...others];
      ruleHint = `3B 多图卡区辨（当前 ${count} 张，卡片逐步缩小）：观察孩子是否真正选出他想要的【${target.text}】`;
    }

    options.sort(() => 0.5 - Math.random());

    container.innerHTML = `
      <div class="phase-rule-banner">
        <span>🔍 <strong>${ruleHint}</strong></span>
        <div style="display:flex;gap:6px;">
          <button type="button" class="phase3-inline-btn ${this.phase3Sub === '3A' ? 'active' : ''}" data-s="3A">3A 喜欢vs无关</button>
          <button type="button" class="phase3-inline-btn ${this.phase3Sub === '3B' ? 'active' : ''}" data-s="3B">3B 渐进多卡缩小</button>
        </div>
      </div>

      ${this.renderPartnerZone(`我手里拿着【${target.text}】，你能找出正确的图卡给我吗？`, 'reaching', target)}

      <div class="phase3-cards-grid" id="p3OptionsGrid">
        ${options.map(card => `
          <div class="p3-option-wrap" data-cid="${card.id}" style="cursor:pointer;">
            ${this.createCartoonCardHTML(card, sizeClass)}
          </div>
        `).join('')}
      </div>
      <div id="p3FeedbackMsg" class="p3-feedback-msg"></div>
    `;

    container.querySelectorAll('.phase3-inline-btn').forEach(b => {
      b.addEventListener('click', () => {
        this.phase3Sub = b.dataset.s;
        this.renderActiveStage();
      });
    });

    container.querySelectorAll('.p3-option-wrap').forEach(el => {
      el.addEventListener('click', () => {
        const cid = el.dataset.cid;
        const msgEl = document.getElementById('p3FeedbackMsg');
        if (cid === target.id) {
          if (window.PECSFX) {
            window.PECSFX.playTone('snap');
            window.PECSFX.spawnSparklesAtElement(el, 12);
          }
          this.app.speakText(target.text);
          this.completeRound(!st.roundHadError, target.text, [target.id]);
        } else {
          if (window.PECSFX) window.PECSFX.playTone('gentle');
          st.roundHadError = true;
          st.wrongAttempts++;
          el.classList.add('gentle-shake');
          setTimeout(() => el.classList.remove('gentle-shake'), 500);
          if (msgEl) {
            msgEl.textContent = `💡 再看看伙伴手里的【${target.text}】，试试找出同一张图卡哦`;
          }
        }
      });
    });
  }

  // ========================================================
  // Phase IV: 「我要…」句型结构 + 魔鬼粘句带 + 共同注意指读
  // ========================================================
  renderPhase4(container) {
    const st = this.sessionState;
    const wantCard = STARTER_CARDS.find(c => c.id === 'core_want');
    const pool = this.getReinforcerPool().slice(0, 6);
    const hasWant = st.stripCards.length >= 1 && st.stripCards[0].id === 'core_want';
    const hasItem = st.stripCards.length >= 2;

    if (st.p4JointReading) {
      const itemCard = st.stripCards[1];
      container.innerHTML = `
        <div class="phase-rule-banner">
          <span>🗣️ <strong>共同注意与指读环节：</strong>和孩子一边指着句带一边朗读，读完再给予增强物</span>
        </div>
        ${this.renderPartnerZone('我们一起指着句带念出来吧！点一点卡片跟着说~', 'happy', itemCard)}
        <div class="velcro-strip-board joint-mode">
          <div class="velcro-slot filled joint-card" data-say="${wantCard.text}">${this.createCartoonCardHTML(wantCard, 'train-card-md')}</div>
          <span class="strip-plus">+</span>
          <div class="velcro-slot filled joint-card" data-say="${itemCard.text}">${this.createCartoonCardHTML(itemCard, 'train-card-md')}</div>
        </div>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:16px;">
          <button type="button" id="btnP4SpeakAll" class="btn-speak"><span>🔊</span> <span>逐卡高亮朗读整句</span></button>
          <button type="button" id="btnP4FinishReward" class="btn-assist-ok" style="padding:12px 22px;font-size:15px;">🎁 指读完成，发放增强物</button>
        </div>
      `;

      container.querySelectorAll('.joint-card').forEach(el => {
        el.addEventListener('click', () => {
          el.classList.add('highlight-playing');
          this.app.speakText(el.dataset.say);
          setTimeout(() => el.classList.remove('highlight-playing'), 800);
        });
      });

      document.getElementById('btnP4SpeakAll').addEventListener('click', () => {
        this.app.speakText(`${wantCard.text} ${itemCard.text}`);
      });

      document.getElementById('btnP4FinishReward').addEventListener('click', () => {
        this.completeRound(true, `${wantCard.text} ${itemCard.text}`, [wantCard.id, itemCard.id]);
      });
      return;
    }

    container.innerHTML = `
      <div class="phase-rule-banner">
        <span>🧩 <strong>魔鬼粘句带结构训练：</strong>先拿左侧【我想要】，再选右侧想要的物品（先拿对“我想要”立刻给予赞美）</span>
      </div>

      ${this.renderPartnerZone(
        hasWant
          ? (hasItem ? '太棒了！点击「递交句带」一起指读吧！' : '真棒，拿对了「我想要」！现在选一个想要的物品放在右边~')
          : '先点击下方蓝色【我想要】字卡放到句带左边哦',
        hasWant ? 'happy' : 'waiting',
        st.reinforcer
      )}

      <div class="velcro-strip-board">
        <div class="velcro-slot ${hasWant ? 'filled' : 'empty-target'}">
          ${hasWant ? this.createCartoonCardHTML(wantCard, 'train-card-sm') : '<span>1. 先放「我想要」</span>'}
        </div>
        <span class="strip-plus">+</span>
        <div class="velcro-slot ${hasItem ? 'filled' : ''}">
          ${hasItem ? this.createCartoonCardHTML(st.stripCards[1], 'train-card-sm') : '<span>2. 再放物品卡</span>'}
        </div>
        <button type="button" id="btnP4SubmitStrip" class="btn-speak" ${!hasItem ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
          <span>🤝</span> <span>递交句带给伙伴</span>
        </button>
      </div>

      <div class="phase-board-columns">
        <div class="board-col-starter">
          <div class="col-label">句首字卡</div>
          <div id="p4PickWant" class="${!hasWant ? 'pulse-guide' : ''}" style="cursor:pointer;">
            ${this.createCartoonCardHTML(wantCard, 'train-card-md')}
          </div>
        </div>
        <div class="board-col-items">
          <div class="col-label">分类物品词库</div>
          <div class="phase-items-mini-grid">
            ${pool.map(c => `<div class="p4-item-pick" data-cid="${c.id}" style="cursor:pointer;">${this.createCartoonCardHTML(c, 'train-card-sm')}</div>`).join('')}
          </div>
        </div>
      </div>
    `;

    document.getElementById('p4PickWant').addEventListener('click', (e) => {
      if (!hasWant) {
        if (window.PECSFX) {
          window.PECSFX.playTone('snap');
          window.PECSFX.spawnSparklesAtElement(e.currentTarget, 8);
        }
        st.stripCards = [wantCard];
        this.app.speakText('真棒，我想要');
        this.renderActiveStage();
      }
    });

    container.querySelectorAll('.p4-item-pick').forEach(el => {
      el.addEventListener('click', () => {
        if (!hasWant) {
          if (window.PECSFX) window.PECSFX.playTone('gentle');
          this.app.speakText('先拿我想要');
          return;
        }
        const found = pool.find(c => c.id === el.dataset.cid);
        if (found) {
          if (window.PECSFX) {
            window.PECSFX.playTone('snap');
            window.PECSFX.spawnSparklesAtElement(el, 8);
          }
          st.stripCards = [wantCard, found];
          this.app.speakText(found.text);
          this.renderActiveStage();
        }
      });
    });

    const btnSub = document.getElementById('btnP4SubmitStrip');
    if (btnSub) {
      btnSub.addEventListener('click', () => {
        if (hasWant && hasItem) {
          st.p4JointReading = true;
          this.app.speakText(`${wantCard.text} ${st.stripCards[1].text}`);
          this.renderActiveStage();
        }
      });
    }
  }

  // ========================================================
  // Phase V: 回答「你想要什么？」+ 自动渐进褪除提示
  // ========================================================
  renderPhase5(container) {
    const st = this.sessionState;
    const wantCard = STARTER_CARDS.find(c => c.id === 'core_want');
    let pool = this.getReinforcerPool().slice(0, 6);
    if (!pool.some(c => c.id === st.reinforcer.id)) {
      pool = [st.reinforcer, ...pool.slice(0, 5)];
    }

    // 3 级自动褪除提示：1-2轮强提示，3轮弱提示，4轮及以后无提示
    const promptLevel = st.currentRound <= 2 ? 'strong' : (st.currentRound === 3 ? 'weak' : 'none');
    const promptLabel = promptLevel === 'strong'
      ? '👆 提示等级 1/3：强视觉指向「我想要」'
      : (promptLevel === 'weak' ? '✨ 提示等级 2/3：弱高亮提示' : '🌟 提示等级 3/3：提示已完全褪除（自主回答）');

    const hasWant = st.stripCards.length >= 1 && st.stripCards[0].id === 'core_want';
    const hasItem = st.stripCards.length >= 2;

    container.innerHTML = `
      <div class="phase-rule-banner">
        <span>💬 <strong>提问应答训练：</strong>伙伴问「你想要什么？」，逐步褪除对「我想要」的指向提示</span>
        <span class="prompt-level-tag level-${promptLevel}">${promptLabel}</span>
      </div>

      ${this.renderPartnerZone(
        '❓ 「你想要什么？」 <button type="button" id="btnP5AskAgain" class="btn-mini-speak">🔊 再问一遍</button>',
        'reaching',
        st.reinforcer
      )}

      <div class="velcro-strip-board">
        <div class="velcro-slot ${hasWant ? 'filled' : ''}">
          ${hasWant ? this.createCartoonCardHTML(wantCard, 'train-card-sm') : '<span>我想要</span>'}
        </div>
        <span class="strip-plus">+</span>
        <div class="velcro-slot ${hasItem ? 'filled' : ''}">
          ${hasItem ? this.createCartoonCardHTML(st.stripCards[1], 'train-card-sm') : '<span>想要的物品</span>'}
        </div>
        <button type="button" id="btnP5Submit" class="btn-speak" ${!hasItem ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
          <span>🗣️</span> <span>回答并交换</span>
        </button>
      </div>

      <div class="phase-board-columns">
        <div class="board-col-starter">
          <div class="col-label">句首字卡</div>
          <div id="p5PickWant" class="${!hasWant && promptLevel === 'strong' ? 'pulse-guide-strong' : (!hasWant && promptLevel === 'weak' ? 'pulse-guide' : '')}" style="cursor:pointer;">
            ${this.createCartoonCardHTML(wantCard, 'train-card-md')}
          </div>
        </div>
        <div class="board-col-items">
          <div class="col-label">物品词库（请找出伙伴手中的【${st.reinforcer.text}】）</div>
          <div class="phase-items-mini-grid">
            ${pool.map(c => `<div class="p5-item-pick" data-cid="${c.id}" style="cursor:pointer;">${this.createCartoonCardHTML(c, 'train-card-sm')}</div>`).join('')}
          </div>
        </div>
      </div>
      <div id="p5HintMsg" class="p3-feedback-msg"></div>
    `;

    if (!hasWant && !hasItem) {
      this.app.speakText('你想要什么？');
    }

    document.getElementById('btnP5AskAgain').addEventListener('click', () => this.app.speakText('你想要什么？'));
    document.getElementById('p5PickWant').addEventListener('click', (e) => {
      if (!hasWant) {
        if (window.PECSFX) {
          window.PECSFX.playTone('snap');
          window.PECSFX.spawnSparklesAtElement(e.currentTarget, 8);
        }
        st.stripCards = [wantCard];
        this.app.speakText(wantCard.text);
        this.renderActiveStage();
      }
    });
    container.querySelectorAll('.p5-item-pick').forEach(el => {
      el.addEventListener('click', () => {
        const hintEl = document.getElementById('p5HintMsg');
        if (!hasWant) {
          if (window.PECSFX) window.PECSFX.playTone('gentle');
          if (hintEl) hintEl.textContent = '💡 请先点击左边的【我想要】放到句带哦！';
          this.app.speakText('先拿我想要');
          return;
        }
        const found = pool.find(c => c.id === el.dataset.cid);
        if (!found) return;
        if (found.id !== st.reinforcer.id) {
          st.roundHadError = true;
          el.classList.add('gentle-shake');
          setTimeout(() => el.classList.remove('gentle-shake'), 500);
          if (window.PECSFX) window.PECSFX.playTone('gentle');
          if (hintEl) hintEl.textContent = `💡 看看伙伴手里拿着的是【${st.reinforcer.text}】哦，再找找【${st.reinforcer.text}】吧！`;
          this.app.speakText(`再找找${st.reinforcer.text}`);
          return;
        }
        if (window.PECSFX) {
          window.PECSFX.playTone('snap');
          window.PECSFX.spawnSparklesAtElement(el, 8);
        }
        st.stripCards = [wantCard, found];
        this.app.speakText(found.text);
        this.renderActiveStage();
      });
    });
    document.getElementById('btnP5Submit').addEventListener('click', () => {
      if (hasWant && hasItem && st.stripCards[1].id === st.reinforcer.id) {
        const text = `${wantCard.text} ${st.stripCards[1].text}`;
        this.app.speakText(text);
        this.completeRound(promptLevel === 'none' || !st.roundHadError, text, [wantCard.id, st.stripCards[1].id]);
      }
    });
  }

  // ========================================================
  // Phase VI: 自发性陈述与表达（「我看到」「这是」「我有」+ 社会性增强）
  // ========================================================
  renderPhase6(container) {
    const st = this.sessionState;
    const starters = STARTER_CARDS.filter(c => ['core_want', 'core_see', 'core_this', 'core_have'].includes(c.id));

    const isRequest = st.p6PromptType === 'want';
    const expectedStarterId = isRequest ? 'core_want' : (st.p6PromptType === 'see' ? 'core_see' : 'core_this');
    const questionText = isRequest
      ? '你想要什么？'
      : (st.p6PromptType === 'see' ? '你看到什么？' : '这是什么？');
    const displayObj = isRequest ? st.reinforcer : st.targetCommentCard;

    const itemPool = isRequest
      ? this.getReinforcerPool().slice(0, 4)
      : FAMILIAR_COMMENT_CARDS;

    const pickedStarter = st.stripCards[0] || null;
    const pickedItem = st.stripCards[1] || null;

    container.innerHTML = `
      <div class="phase-rule-banner">
        <span>🌟 <strong>陈述与要求区分训练：</strong>「我看到/这是」为陈述性表达，<strong>不发实物增强物，仅给予社会性赞美与支持</strong></span>
      </div>

      ${this.renderPartnerZone(
        `❓ 「${questionText}」 <button type="button" id="btnP6Ask" class="btn-mini-speak">🔊 播报问题</button>`,
        'waiting',
        displayObj
      )}

      <div class="velcro-strip-board">
        <div class="velcro-slot ${pickedStarter ? 'filled' : ''}">
          ${pickedStarter ? this.createCartoonCardHTML(pickedStarter, 'train-card-sm') : '<span>选择起始句卡</span>'}
        </div>
        <span class="strip-plus">+</span>
        <div class="velcro-slot ${pickedItem ? 'filled' : ''}">
          ${pickedItem ? this.createCartoonCardHTML(pickedItem, 'train-card-sm') : '<span>选择物品卡</span>'}
        </div>
        <button type="button" id="btnP6Submit" class="btn-speak" ${!pickedItem ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
          <span>💬</span> <span>完成表达</span>
        </button>
      </div>

      <div class="phase-board-columns">
        <div class="board-col-starter" style="min-width:220px;">
          <div class="col-label">句式起始卡（请求 vs 陈述）</div>
          <div class="phase-items-mini-grid">
            ${starters.map(s => `<div class="p6-starter-pick" data-sid="${s.id}" style="cursor:pointer;">${this.createCartoonCardHTML(s, 'train-card-sm')}</div>`).join('')}
          </div>
        </div>
        <div class="board-col-items">
          <div class="col-label">${isRequest ? '喜欢物品' : '熟悉日常物品（非最喜欢）'}</div>
          <div class="phase-items-mini-grid">
            ${itemPool.map(c => `<div class="p6-item-pick" data-cid="${c.id}" style="cursor:pointer;">${this.createCartoonCardHTML(c, 'train-card-sm')}</div>`).join('')}
          </div>
        </div>
      </div>
      <div id="p6HintMsg" class="p3-feedback-msg"></div>
    `;

    if (!pickedStarter && !pickedItem) {
      this.app.speakText(questionText);
    }

    document.getElementById('btnP6Ask').addEventListener('click', () => this.app.speakText(questionText));

    container.querySelectorAll('.p6-starter-pick').forEach(el => {
      el.addEventListener('click', () => {
        const sid = el.dataset.sid;
        const found = starters.find(s => s.id === sid);
        if (!found) return;
        // 若是陈述题，提示不要选「我想要」
        if (!isRequest && sid === 'core_want') {
          st.roundHadError = true;
          document.getElementById('p6HintMsg').textContent = '💡 这个问题是观察和陈述哦，试试【我看到】或【这是】！';
          return;
        }
        if (isRequest && sid !== 'core_want') {
          st.roundHadError = true;
          document.getElementById('p6HintMsg').textContent = '💡 想要东西时，可以用【我想要】哦！';
          return;
        }
        st.stripCards = [found];
        this.app.speakText(found.text);
        this.renderActiveStage();
      });
    });

    container.querySelectorAll('.p6-item-pick').forEach(el => {
      el.addEventListener('click', () => {
        const hintEl = document.getElementById('p6HintMsg');
        if (!pickedStarter) {
          if (window.PECSFX) window.PECSFX.playTone('gentle');
          if (hintEl) hintEl.textContent = '💡 请先选左边的句式起始卡哦！';
          return;
        }
        const found = itemPool.find(c => c.id === el.dataset.cid);
        if (!found) return;
        if (found.id !== displayObj.id) {
          st.roundHadError = true;
          el.classList.add('gentle-shake');
          setTimeout(() => el.classList.remove('gentle-shake'), 500);
          if (window.PECSFX) window.PECSFX.playTone('gentle');
          if (hintEl) hintEl.textContent = `💡 看看伙伴展示的是【${displayObj.text}】哦，再找找【${displayObj.text}】吧！`;
          this.app.speakText(`再找找${displayObj.text}`);
          return;
        }
        if (window.PECSFX) {
          window.PECSFX.playTone('snap');
          window.PECSFX.spawnSparklesAtElement(el, 8);
        }
        st.stripCards = [pickedStarter, found];
        this.app.speakText(found.text);
        this.renderActiveStage();
      });
    });

    document.getElementById('btnP6Submit').addEventListener('click', () => {
      if (pickedStarter && pickedItem && pickedItem.id === displayObj.id) {
        const text = `${pickedStarter.text} ${pickedItem.text}`;
        this.app.speakText(text);
        const socialOnly = pickedStarter.id !== 'core_want';
        this.completeRound(!st.roundHadError, text, [pickedStarter.id, pickedItem.id], socialOnly);
      }
    });
  }

  // ========================================================
  // 单轮完成奖励 & 整组训练结算
  // ========================================================
  completeRound(isIndependent, sentenceText, cardIds, socialRewardOnly = false) {
    const st = this.sessionState;
    if (!st) return;

    if (isIndependent) st.independentCount++;
    else st.promptedCount++;

    if (!st.roundHadError) st.correctFirstTry++;

    if (st.phase === 1) {
      const sid = this.app.activeStudentId || 'stu_default';
      this.phase1Counts[sid] = (this.phase1Counts[sid] || 0) + 1;
      this.save();
    }

    // 同步记入学生沟通日志
    this.app.recordExternalCommunicationLog(sentenceText, cardIds, `Phase ${st.phase}`, isIndependent);

    if (window.PECSFX) {
      window.PECSFX.playTone('success');
      window.PECSFX.launchConfetti(20);
    }

    // 柔和激励反馈浮层
    const rewardOverlay = document.getElementById('roundRewardOverlay');
    const rewardTitle = document.getElementById('roundRewardTitle');
    const rewardDesc = document.getElementById('roundRewardDesc');
    if (rewardOverlay && rewardTitle && rewardDesc) {
      rewardTitle.textContent = socialRewardOnly ? '👏 太棒了！观察真仔细！' : '🌟 交换成功！';
      rewardDesc.textContent = socialRewardOnly
        ? `你用「${sentenceText}」表达了自己的观察！（社会性赞美支持，不发实物增强物）`
        : `你成功表达了「${sentenceText}」，获得喜欢的【${st.reinforcer.text}】！`;
      rewardOverlay.classList.add('active');
    }

    if (socialRewardOnly) {
      setTimeout(() => this.app.speakText('你说得真棒，观察真仔细！'), 350);
    }

    setTimeout(() => {
      if (rewardOverlay) rewardOverlay.classList.remove('active');
      if (st.currentRound >= st.totalRounds) {
        this.finishSession();
      } else {
        st.currentRound++;
        this.prepareRound();
      }
    }, 1350);
  }

  finishSession() {
    const st = this.sessionState;
    const durationSec = Math.max(1, Math.round((Date.now() - st.startTime) / 1000));
    const indepRate = Math.round((st.independentCount / st.totalRounds) * 100);
    const accRate = Math.round((st.correctFirstTry / st.totalRounds) * 100);

    const sid = this.app.activeStudentId || 'stu_default';
    if (!this.sessions[sid]) this.sessions[sid] = [];
    this.sessions[sid].unshift({
      id: 'sess_' + Date.now(),
      phase: st.phase,
      phaseCode: PECS_PHASE_META.find(m => m.id === st.phase).code,
      totalRounds: st.totalRounds,
      independentCount: st.independentCount,
      promptedCount: st.promptedCount,
      indepRate,
      accRate,
      durationSec,
      dateStr: new Date().toLocaleDateString(),
      timeStr: new Date().toLocaleTimeString().slice(0, 5),
      timestamp: Date.now()
    });
    if (this.sessions[sid].length > 100) this.sessions[sid].pop();
    this.save();

    // 刷新工作流和统计
    if (this.app.renderWorkflowStepper) this.app.renderWorkflowStepper();
    if (this.app.refreshStats) this.app.refreshStats();

    // 展示结算弹窗
    const modal = document.getElementById('trainingSummaryModal');
    const body = document.getElementById('trainingSummaryBody');
    const btnNext = document.getElementById('btnSummaryNextPhase');
    if (body) {
      const meta = PECS_PHASE_META.find(m => m.id === st.phase);
      body.innerHTML = `
        <div class="summary-badge">${meta.title} · 本轮达标</div>
        <div class="summary-metrics-grid">
          <div class="summary-metric"><span>完成轮数</span><strong>${st.totalRounds} 轮</strong></div>
          <div class="summary-metric"><span>自主表达率</span><strong style="color:#059669;">${indepRate}%</strong></div>
          <div class="summary-metric"><span>首次正确率</span><strong style="color:#0284C7;">${accRate}%</strong></div>
          <div class="summary-metric"><span>用时</span><strong>${durationSec} 秒</strong></div>
        </div>
      `;
    }
    if (btnNext) {
      if (st.phase < 6) {
        btnNext.style.display = 'inline-flex';
        btnNext.textContent = `➡️ 进入第 ${st.phase + 1} 阶段`;
        btnNext.onclick = () => {
          modal.classList.remove('active');
          this.activePhase = st.phase + 1;
          this.startSession(this.activePhase);
        };
      } else {
        btnNext.style.display = 'none';
      }
    }
    if (modal) modal.classList.add('active');
    if (window.PECSFX) {
      window.PECSFX.playTone('success');
      window.PECSFX.launchConfetti(32);
    }
    this.showSetupView();
  }
}
