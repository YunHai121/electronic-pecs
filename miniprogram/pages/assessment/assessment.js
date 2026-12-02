// pages/assessment/assessment.js
const app = getApp();

const ABC_DIMS = [
  { key: 'se', name: '感觉 (SE)', max: 30, ref: '14.5→10.0' },
  { key: 're', name: '交往关系 (RE)', max: 40, ref: '22.0→18.5' },
  { key: 'co', name: '躯体物体 (CO)', max: 35, ref: '20.0→17.0' },
  { key: 'lgg', name: '语言沟通 (LGG)', max: 30, ref: '13.5→9.5' },
  { key: 'ps', name: '社交自理 (PS)', max: 30, ref: '18.5→10.0' }
];

Page({
  data: {
    stageNames: ['📌 事前基线评估 (Pre-Test)', '🎯 事后干预复测 (Post-Test)'],
    stageIdx: 0,
    vinelandNames: ['显著缺损级 (文献1基线)', '轻中度落后', '接近同龄水平'],
    vinelandIdx: 0,
    abcDims: ABC_DIMS,
    abc: { se: 15, re: 22, co: 20, lgg: 14, ps: 19 },
    abcTotal: 90,
    vocScore: null,

    quizActive: false,
    quizItems: [],
    quizIdx: 0,
    quizScore: 0,
    quizTarget: {},
    quizOptions: [],

    preTest: null,
    postTest: null,

    phaseNames: ['Phase I (物理交换)', 'Phase II (距离坚持)', 'Phase III (图片辨别)', 'Phase IV (句子条)', 'Phase V (应答提问)', 'Phase VI (自发评论)'],
    phaseIdx: 3,
    vocalMands: 6,
    aggressiveCount: 1
  },

  onShow() {
    const stored = wx.getStorageSync('pecs_assessments_v1') || {};
    this.setData({
      preTest: stored.preTest || null,
      postTest: stored.postTest || null
    });
    this.calcTotal();
  },

  calcTotal() {
    const a = this.data.abc;
    const total = (a.se || 0) + (a.re || 0) + (a.co || 0) + (a.lgg || 0) + (a.ps || 0);
    this.setData({ abcTotal: total });
  },

  onStageChange(e) {
    this.setData({ stageIdx: parseInt(e.detail.value, 10) });
  },

  onVinelandChange(e) {
    this.setData({ vinelandIdx: parseInt(e.detail.value, 10) });
  },

  onAbcSlider(e) {
    const key = e.currentTarget.dataset.key;
    const val = e.detail.value;
    this.setData({ [`abc.${key}`]: val });
    this.calcTotal();
  },

  startQuiz() {
    const pool = (app.globalData.cards || []).filter(c => c.category === 'food' || c.category === 'toy' || c.category === 'daily');
    if (pool.length < 4) {
      wx.showToast({ title: '词库不足4张', icon: 'none' });
      return;
    }
    const items = [...pool].sort(() => 0.5 - Math.random()).slice(0, 5);
    this.setData({
      quizActive: true,
      quizItems: items,
      quizIdx: 0,
      quizScore: 0
    });
    this.loadQuestion(0);
  },

  loadQuestion(idx) {
    const target = this.data.quizItems[idx];
    const pool = (app.globalData.cards || []).filter(c => c.id !== target.id && (c.category === 'food' || c.category === 'toy' || c.category === 'daily'));
    const distractors = [...pool].sort(() => 0.5 - Math.random()).slice(0, 3);
    const options = [target, ...distractors].sort(() => 0.5 - Math.random());

    this.setData({
      quizTarget: target,
      quizOptions: options
    });
    app.playAudioFeedback(target.text, target.customAudio);
  },

  answerQuiz(e) {
    const chosenId = e.currentTarget.dataset.id;
    let score = this.data.quizScore;
    if (chosenId === this.data.quizTarget.id) {
      score++;
    }
    const nextIdx = this.data.quizIdx + 1;
    if (nextIdx >= this.data.quizItems.length) {
      const pct = Math.round((score / this.data.quizItems.length) * 100);
      this.setData({
        quizActive: false,
        vocScore: pct
      });
      wx.showToast({ title: `词汇测验完成：${pct}%`, icon: 'success' });
    } else {
      this.setData({ quizIdx: nextIdx, quizScore: score });
      this.loadQuestion(nextIdx);
    }
  },

  saveAssessment() {
    const stored = wx.getStorageSync('pecs_assessments_v1') || {};
    const record = {
      abc: this.data.abc,
      abcTotal: this.data.abcTotal,
      vocScore: this.data.vocScore !== null ? this.data.vocScore : (this.data.stageIdx === 0 ? 40 : 80),
      vinelandIdx: this.data.vinelandIdx,
      date: new Date().toLocaleDateString()
    };

    if (this.data.stageIdx === 0) {
      stored.preTest = record;
    } else {
      stored.postTest = record;
    }
    wx.setStorageSync('pecs_assessments_v1', stored);
    this.setData({
      preTest: stored.preTest || null,
      postTest: stored.postTest || null
    });
    wx.showToast({ title: '评估已保存', icon: 'success' });
  },

  onPhaseChange(e) {
    this.setData({ phaseIdx: parseInt(e.detail.value, 10) });
  },

  onVocalInput(e) {
    this.setData({ vocalMands: parseInt(e.detail.value, 10) || 0 });
  },

  onAggInput(e) {
    this.setData({ aggressiveCount: parseInt(e.detail.value, 10) || 0 });
  },

  saveProcess() {
    const logs = wx.getStorageSync('pecs_process_logs') || [];
    logs.unshift({
      phase: this.data.phaseNames[this.data.phaseIdx],
      vocalMands: this.data.vocalMands,
      aggressiveCount: this.data.aggressiveCount,
      time: new Date().toLocaleDateString()
    });
    wx.setStorageSync('pecs_process_logs', logs.slice(0, 50));
    wx.showToast({ title: '过程评估已记录', icon: 'success' });
  }
});
