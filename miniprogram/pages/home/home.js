// pages/home/home.js
const app = getApp();

Page({
  data: {
    students: [],
    studentNames: [],
    studentIdx: 0,
    activeStudent: { name: '晨晨', age: 5 },
    studentLogCount: 0,
    showAddModal: false,
    newStuName: '',
    newStuAge: '5'
  },

  onShow() {
    this.refreshStudentInfo();
  },

  refreshStudentInfo() {
    const students = app.globalData.students || [{ id: 'stu_default', name: '晨晨', age: 5 }];
    const activeId = app.globalData.activeStudentId || students[0].id;
    const idx = Math.max(0, students.findIndex(s => s.id === activeId));
    const activeStudent = students[idx] || students[0];
    const logs = (app.globalData.logs || []).filter(l => !l.studentId || l.studentId === activeStudent.id);

    this.setData({
      students,
      studentNames: students.map(s => `${s.name} (${s.age}岁)`),
      studentIdx: idx,
      activeStudent,
      studentLogCount: logs.length
    });
  },

  onStudentChange(e) {
    const idx = parseInt(e.detail.value, 10);
    const chosen = this.data.students[idx];
    if (chosen) {
      app.saveStudents(this.data.students, chosen.id);
      this.refreshStudentInfo();
    }
  },

  openAddStudent() {
    this.setData({ showAddModal: true, newStuName: '', newStuAge: '5' });
  },

  closeAddStudent() {
    this.setData({ showAddModal: false });
  },

  onNameInput(e) {
    this.setData({ newStuName: e.detail.value });
  },

  onAgeInput(e) {
    this.setData({ newStuAge: e.detail.value });
  },

  confirmAddStudent() {
    const name = this.data.newStuName.trim();
    if (!name) {
      wx.showToast({ title: '请输入学生姓名', icon: 'none' });
      return;
    }
    const age = parseInt(this.data.newStuAge, 10) || 5;
    const newStu = { id: 'stu_' + Date.now(), name, age };
    const students = [...this.data.students, newStu];
    app.saveStudents(students, newStu.id);
    this.setData({ showAddModal: false });
    this.refreshStudentInfo();
    wx.showToast({ title: `已切换到 ${name}`, icon: 'success' });
  }
});
