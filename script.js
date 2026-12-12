// ==================== SUPABASE CLIENT ====================
const SUPABASE_URL = 'https://wubxcmrzbbvpxuibnrvf.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind1YnhjbXJ6YmJ2cHh1aWJucnZmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5NjI5OTAsImV4cCI6MjA5MDUzODk5MH0.u_2V8N04Q2G_qC0s_j8U6E-cU_7vA2T8F_nJ9W-vA2M';

let supabaseClient = null;
try {
  if (window.supabase && SUPABASE_URL && !SUPABASE_URL.includes('SEU_PROJETO')) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }
} catch (err) {
  console.warn('Supabase client init warning:', err);
}

// ==================== DADOS INICIAIS PADRÃO ====================
const DEFAULT_MATERIAS = [
  { id: 'mat-1', nome: 'Direito Tributário', cor: '#3b82f6', topicos: [] },
  { id: 'mat-2', nome: 'Direito Constitucional', cor: '#8b5cf6', topicos: [] },
  { id: 'mat-3', nome: 'Direito Administrativo', cor: '#10b981', topicos: [] },
  { id: 'mat-4', nome: 'Contabilidade Geral e Avançada', cor: '#f59e0b', topicos: [] },
  { id: 'mat-5', nome: 'Contabilidade Pública (CASP)', cor: '#06b6d4', topicos: [] },
  { id: 'mat-6', nome: 'Administração Financeira e Orçamentária (AFO)', cor: '#ec4899', topicos: [] },
  { id: 'mat-7', nome: 'Auditoria Fiscal e Contábil', cor: '#6366f1', topicos: [] },
  { id: 'mat-8', nome: 'Tecnologia da Informação', cor: '#14b8a6', topicos: [] },
  { id: 'mat-9', nome: 'Língua Portuguesa', cor: '#f97316', topicos: [] },
  { id: 'mat-10', nome: 'Raciocínio Lógico e Estatística', cor: '#a855f7', topicos: [] }
];

// ==================== APLICAÇÃO PRINCIPAL ALPINE.JS ====================
function appData() {
  return {
    // Autenticação
    authChecking: true,
    userSession: null,
    loginEmail: '',
    loginPassword: '',
    loginLoading: false,
    loginError: '',

    // Tema e Navegação
    themeMode: localStorage.getItem('af_theme_mode') || 'dark',
    activeTab: localStorage.getItem('af_active_tab') || 'dashboard',
    mobileMenuOpen: false,
    tabs: [
      { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
      { id: 'materias', label: 'Matérias e Edital', icon: 'book-open' },
      { id: 'questoes', label: 'Estudos e Questões', icon: 'check-square' },
      { id: 'gargalos', label: 'Gargalos', icon: 'alert-triangle' }
    ],

    // Sincronização
    syncing: false,
    lastSync: null,

    // Dados Principais
    materias: [],
    questoesRecords: [],
    gargalos: [],
    exams: [],
    pinnedNotes: [],

    // Busca Rápida
    quickSearchQuery: '',

    // Dashboard States
    showAccuracyPercent: false,
    hideFinishedExams: false,
    expandedDashboardMateriaId: null,
    draggedNoteIndex: null,

    // Matérias States
    materiaSearchQuery: '',
    selectedMateriaId: null,
    draggedMateriaId: null,
    newTopicText: '',

    // Questões & Timeline States
    timelinePeriod: '15',
    timelineDateStart: '',
    timelineDateEnd: '',
    selectedDateFilter: '',
    lastImportId: null,
    showDailySubjectsPopup: false,
    showRemainingMicrocycleDays: false,

    // Ciclo de Estudo
    studyCycle: {
      enabled: false,
      microcycleDays: 7,
      maxSubjectsPerDay: 3,
      defaultIntervalDays: 3,
      endDate: '',
      selectedMaterias: [],
      customIntervals: {}
    },
    cycleOffScheduleAlert: {
      active: false,
      studiedMateria: '',
      date: ''
    },

    // Modais
    showStudyCycleModal: false,
    draftCycle: {
      enabled: true,
      microcycleDays: 7,
      maxSubjectsPerDay: 3,
      defaultIntervalDays: 3,
      endDate: '',
      selectedMaterias: [],
      customIntervals: {}
    },

    showBottlenecksPopup: false,
    selectedPopupBottleneckMateria: '',

    showExamDetailsModal: false,
    activeExamDetail: null,

    showDetailedStatsModal: false,
    statsPeriod: '30',
    statsSelectedMateria: 'ALL',
    statsMetric: 'both',
    statsGroupBy: 'day',
    evolutionChartInstance: null,

    showResolveGargaloModal: false,
    resolvingGargaloId: null,
    modalResolveData: '',

    showExamModal: false,
    editingExamId: null,
    modalExamTitle: '',
    modalExamDate: '',
    modalExamScore: '',
    modalExamMaxScore: '',
    modalExamWeakPoints: '',

    showNoteModal: false,
    editingNoteId: null,
    modalNoteTitle: '',
    modalNoteType: 'text',
    modalNoteTextContent: '',
    modalNoteChecklistItems: [],
    modalNewCheckItem: '',

    showSubtopicModal: false,
    parentTopicForSubtopic: null,
    modalSubtopicText: '',

    showMateriaModal: false,
    editingMateriaId: null,
    modalMateriaNome: '',
    modalMateriaCor: '#6366f1',

    showEditTopicModal: false,
    editingTopicObj: null,
    modalTopicText: '',

    showQuestaoModal: false,
    editingQuestaoId: null,
    modalQuestaoData: '',
    modalQuestaoTipo: 'Resolução de Questões',
    modalQuestaoMateria: '',
    modalQuestaoItens: [],

    showGargaloModal: false,
    modalGargaloMateria: '',
    modalGargaloTitulo: '',
    modalGargaloDesc: '',

    // ==================== INICIALIZAÇÃO ====================
    async initApp() {
      this.applyTheme();
      this.selectedDateFilter = this.getTodayISO();
      this.setTimelinePeriod('15');

      await this.checkAuthSession();

      this.loadLocalData();
      if (this.userSession && supabaseClient) {
        await this.loadFromSupabase();
      }

      if (!this.selectedMateriaId && this.materias.length > 0) {
        this.selectedMateriaId = this.materias[0].id;
      }

      this.evaluateCycleAlertStatus();
      this.refreshIcons();
    },

    refreshIcons() {
      this.$nextTick(() => {
        if (window.lucide) {
          window.lucide.createIcons();
        }
      });
    },

    // ==================== AUTENTICAÇÃO ====================
    async checkAuthSession() {
      if (!supabaseClient) {
        this.userSession = { user: { email: 'local@auditor.com' } };
        this.authChecking = false;
        return;
      }
      try {
        const { data } = await supabaseClient.auth.getSession();
        this.userSession = data?.session || null;
      } catch (e) {
        console.warn('Erro ao verificar sessão:', e);
        this.userSession = null;
      } finally {
        this.authChecking = false;
        this.refreshIcons();
      }
    },

    async handleLogin() {
      this.loginError = '';
      this.loginLoading = true;
      try {
        if (!supabaseClient) {
          this.userSession = { user: { email: this.loginEmail || 'local@auditor.com' } };
          this.loadLocalData();
          return;
        }
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email: this.loginEmail.trim(),
          password: this.loginPassword
        });
        if (error) throw error;
        this.userSession = data.session;
        await this.loadFromSupabase();
      } catch (err) {
        this.loginError = err.message || 'Falha ao autenticar. Verifique e-mail e senha.';
      } finally {
        this.loginLoading = false;
        this.refreshIcons();
      }
    },

    async handleLogout() {
      if (supabaseClient) {
        await supabaseClient.auth.signOut();
      }
      this.userSession = null;
      this.loginPassword = '';
      this.refreshIcons();
    },

    // ==================== PERSISTÊNCIA LOCAL E SUPABASE ====================
    loadLocalData() {
      try {
        const raw = localStorage.getItem('af_study_data_v6');
        if (raw) {
          const parsed = JSON.parse(raw);
          this.materias = Array.isArray(parsed.materias) && parsed.materias.length ? parsed.materias : JSON.parse(JSON.stringify(DEFAULT_MATERIAS));
          this.questoesRecords = Array.isArray(parsed.questoesRecords) ? parsed.questoesRecords : [];
          this.gargalos = Array.isArray(parsed.gargalos) ? parsed.gargalos : [];
          this.exams = Array.isArray(parsed.exams) ? parsed.exams : [];
          this.pinnedNotes = Array.isArray(parsed.pinnedNotes) ? parsed.pinnedNotes : [];
          if (parsed.studyCycle) {
            this.studyCycle = { ...this.studyCycle, ...parsed.studyCycle };
          }
          if (parsed.cycleOffScheduleAlert) {
            this.cycleOffScheduleAlert = { ...this.cycleOffScheduleAlert, ...parsed.cycleOffScheduleAlert };
          }
        } else {
          this.materias = JSON.parse(JSON.stringify(DEFAULT_MATERIAS));
        }
      } catch (e) {
        console.error('Erro ao ler dados locais:', e);
        this.materias = JSON.parse(JSON.stringify(DEFAULT_MATERIAS));
      }
    },

    async saveAll() {
      const payload = {
        materias: this.materias,
        questoesRecords: this.questoesRecords,
        gargalos: this.gargalos,
        exams: this.exams,
        pinnedNotes: this.pinnedNotes,
        studyCycle: this.studyCycle,
        cycleOffScheduleAlert: this.cycleOffScheduleAlert,
        updatedAt: new Date().toISOString()
      };

      try {
        localStorage.setItem('af_study_data_v6', JSON.stringify(payload));
      } catch (e) {
        console.error('Erro ao salvar no localStorage:', e);
      }

      if (!supabaseClient || !this.userSession?.user?.id) return;

      this.syncing = true;
      try {
        const userId = this.userSession.user.id;
        const { error } = await supabaseClient
          .from('user_study_state')
          .upsert({
            user_id: userId,
            data: payload,
            updated_at: new Date().toISOString()
          }, { onConflict: 'user_id' });

        if (!error) {
          this.lastSync = new Date();
        }
      } catch (e) {
        console.warn('Falha na sincronização com nuvem:', e);
      } finally {
        this.syncing = false;
      }
    },

    async loadFromSupabase() {
      if (!supabaseClient || !this.userSession?.user?.id) return;
      this.syncing = true;
      try {
        const userId = this.userSession.user.id;
        const { data, error } = await supabaseClient
          .from('user_study_state')
          .select('data, updated_at')
          .eq('user_id', userId)
          .maybeSingle();

        if (!error && data?.data) {
          const remote = data.data;
          if (Array.isArray(remote.materias) && remote.materias.length) this.materias = remote.materias;
          if (Array.isArray(remote.questoesRecords)) this.questoesRecords = remote.questoesRecords;
          if (Array.isArray(remote.gargalos)) this.gargalos = remote.gargalos;
          if (Array.isArray(remote.exams)) this.exams = remote.exams;
          if (Array.isArray(remote.pinnedNotes)) this.pinnedNotes = remote.pinnedNotes;
          if (remote.studyCycle) this.studyCycle = { ...this.studyCycle, ...remote.studyCycle };
          if (remote.cycleOffScheduleAlert) this.cycleOffScheduleAlert = { ...this.cycleOffScheduleAlert, ...remote.cycleOffScheduleAlert };

          localStorage.setItem('af_study_data_v6', JSON.stringify(remote));
          this.lastSync = new Date();
          this.evaluateCycleAlertStatus();
        }
      } catch (e) {
        console.warn('Erro ao carregar do Supabase:', e);
      } finally {
        this.syncing = false;
        this.refreshIcons();
      }
    },

    // ==================== TEMA E NAVEGAÇÃO ====================
    applyTheme() {
      const html = document.documentElement;
      if (this.themeMode === 'dark') {
        html.classList.add('dark');
      } else {
        html.classList.remove('dark');
      }
      localStorage.setItem('af_theme_mode', this.themeMode);
      this.refreshIcons();
    },

    toggleTheme() {
      this.themeMode = this.themeMode === 'dark' ? 'light' : 'dark';
      this.applyTheme();
      if (this.showDetailedStatsModal) {
        this.updateStatsCharts();
      }
    },

    setActiveTab(tabId) {
      this.activeTab = tabId;
      localStorage.setItem('af_active_tab', tabId);
      this.refreshIcons();
    },

    // ==================== DATAS E UTILITÁRIOS ====================
    getTodayISO() {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    },

    formatDate(isoStr) {
      if (!isoStr) return '-';
      const clean = String(isoStr).slice(0, 10);
      const parts = clean.split('-');
      if (parts.length !== 3) return isoStr;
      return `${parts[2]}/${parts[1]}/${parts[0].slice(2)}`;
    },

    getDayOfWeekShort(isoStr) {
      if (!isoStr) return '';
      const [y, m, d] = isoStr.slice(0, 10).split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const days = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
      return days[dt.getDay()] || '';
    },

    addDaysISO(isoStr, daysDelta) {
      const [y, m, d] = isoStr.slice(0, 10).split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      dt.setDate(dt.getDate() + daysDelta);
      const ny = dt.getFullYear();
      const nm = String(dt.getMonth() + 1).padStart(2, '0');
      const nd = String(dt.getDate()).padStart(2, '0');
      return `${ny}-${nm}-${nd}`;
    },

    diffDaysISO(dateA, dateB) {
      const [y1, m1, d1] = dateA.slice(0, 10).split('-').map(Number);
      const [y2, m2, d2] = dateB.slice(0, 10).split('-').map(Number);
      const t1 = Date.UTC(y1, m1 - 1, d1);
      const t2 = Date.UTC(y2, m2 - 1, d2);
      return Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
    },

    generateId(prefix = 'id') {
      return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    },

    getMateriaColor(matName) {
      const found = this.materias.find(m => m.nome.toLowerCase() === (matName || '').toLowerCase());
      return found?.cor || '#6366f1';
    },

    getCustomProgressBarBg(pct) {
      const val = Number(pct) || 0;
      if (val >= 75) return 'bg-emerald-500';
      if (val >= 50) return 'bg-amber-500';
      return 'bg-rose-500';
    },

    getCustomProgressBarText(pct) {
      const val = Number(pct) || 0;
      if (val >= 75) return 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
      if (val >= 50) return 'bg-amber-500/20 text-amber-300 border border-amber-500/30';
      return 'bg-rose-500/20 text-rose-300 border border-rose-500/30';
    },

    // ==================== BUSCA RÁPIDA ====================
    onQuickSearchInput() {
      this.refreshIcons();
    },

    clearQuickSearch() {
      this.quickSearchQuery = '';
      this.refreshIcons();
    },

    getQuickSearchResults() {
      const q = (this.quickSearchQuery || '').trim().toLowerCase();
      if (!q) return { topics: [], records: [], gargalos: [] };

      const topics = [];
      for (const mat of this.materias) {
        if (mat.nome.toLowerCase().includes(q)) {
          topics.push({
            id: `mat_${mat.id}`,
            materiaId: mat.id,
            materiaNome: 'Disciplina',
            topicName: mat.nome
          });
        }
        for (const top of (mat.topicos || [])) {
          if (top.nome.toLowerCase().includes(q)) {
            topics.push({
              id: top.id,
              materiaId: mat.id,
              materiaNome: mat.nome,
              topicName: top.nome
            });
          }
        }
      }

      const records = this.questoesRecords.filter(r =>
        (r.materia && r.materia.toLowerCase().includes(q)) ||
        (r.assunto && r.assunto.toLowerCase().includes(q)) ||
        (r.anotacao && r.anotacao.toLowerCase().includes(q))
      ).slice(0, 15);

      const gargalos = this.gargalos.filter(g =>
        (g.materia && g.materia.toLowerCase().includes(q)) ||
        (g.titulo && g.titulo.toLowerCase().includes(q)) ||
        (g.descricao && g.descricao.toLowerCase().includes(q))
      ).slice(0, 15);

      return {
        topics: topics.slice(0, 15),
        records,
        gargalos
      };
    },

    goToQuickSearchResult(tab, materiaId) {
      if (materiaId) {
        this.selectedMateriaId = materiaId;
      }
      this.setActiveTab(tab);
    },

    // ==================== DASHBOARD: MÉTRICAS & CÁLCULOS ====================
    countTotalTopics() {
      return this.materias.reduce((acc, m) => acc + (m.topicos?.length || 0), 0);
    },

    countCompletedTopics() {
      return this.materias.reduce((acc, m) => {
        const done = (m.topicos || []).filter(t => t.status === 'concluido').length;
        return acc + done;
      }, 0);
    },

    calcOverallProgress() {
      const total = this.countTotalTopics();
      if (total === 0) return 0;
      return Math.round((this.countCompletedTopics() / total) * 100);
    },

    calcMateriaCompleted(mat) {
      return (mat.topicos || []).filter(t => t.status === 'concluido').length;
    },

    calcMateriaPercent(mat) {
      const total = (mat.topicos || []).length;
      if (total === 0) return 0;
      return Math.round((this.calcMateriaCompleted(mat) / total) * 100);
    },

    calcTotalQuestions() {
      return this.questoesRecords.reduce((acc, r) => acc + (Number(r.total) || 0), 0);
    },

    calcTotalRights() {
      return this.questoesRecords.reduce((acc, r) => acc + (Number(r.acertos) || 0), 0);
    },

    calcOverallAccuracy() {
      const total = this.calcTotalQuestions();
      if (total === 0) return 0;
      return Math.round((this.calcTotalRights() / total) * 100);
    },

    calcMatQuestions(mat) {
      return this.questoesRecords
        .filter(r => (r.materia || '').toLowerCase() === mat.nome.toLowerCase())
        .reduce((acc, r) => acc + (Number(r.total) || 0), 0);
    },

    calcMatAccuracy(mat) {
      const recs = this.questoesRecords.filter(r => (r.materia || '').toLowerCase() === mat.nome.toLowerCase());
      const total = recs.reduce((acc, r) => acc + (Number(r.total) || 0), 0);
      if (total === 0) return 0;
      const rights = recs.reduce((acc, r) => acc + (Number(r.acertos) || 0), 0);
      return Math.round((rights / total) * 100);
    },

    countActiveBottlenecks() {
      return this.gargalos.filter(g => !g.resolvido).length;
    },

    calcStudyStreak() {
      if (this.questoesRecords.length === 0) {
        return { days: 0, weeks: 0 };
      }
      const dates = this.questoesRecords
        .map(r => r.data)
        .filter(Boolean)
        .sort();
      const firstDate = dates[0];
      const today = this.getTodayISO();
      const days = Math.max(1, this.diffDaysISO(firstDate, today) + 1);
      const weeks = Math.max(1, Math.round(days / 7));
      return { days, weeks };
    },

    toggleDashboardMateria(matId) {
      this.expandedDashboardMateriaId = this.expandedDashboardMateriaId === matId ? null : matId;
      this.refreshIcons();
    },

    // ==================== PROVAS & ANOTAÇÕES ====================
    isExamFinished(exam) {
      if (!exam?.date) return false;
      return exam.date < this.getTodayISO();
    },

    getVisibleExams() {
      const sorted = [...this.exams].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
      if (this.hideFinishedExams) {
        return sorted.filter(ex => !this.isExamFinished(ex));
      }
      return sorted;
    },

    calcCountdown(examDate) {
      if (!examDate) return { days: 0 };
      const diff = this.diffDaysISO(this.getTodayISO(), examDate);
      return { days: Math.max(0, diff) };
    },

    hasExamScore(exam) {
      return exam && exam.score !== '' && exam.score !== null && exam.score !== undefined &&
             exam.maxScore !== '' && exam.maxScore !== null && exam.maxScore !== undefined && Number(exam.maxScore) > 0;
    },

    formatScore(val) {
      const num = Number(val);
      return Number.isNaN(num) ? '-' : num.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
    },

    calcExamPercent(exam) {
      if (!this.hasExamScore(exam)) return 0;
      return Math.round((Number(exam.score) / Number(exam.maxScore)) * 100);
    },

    openAddExamModal() {
      this.editingExamId = null;
      this.modalExamTitle = '';
      this.modalExamDate = '';
      this.modalExamScore = '';
      this.modalExamMaxScore = '';
      this.modalExamWeakPoints = '';
      this.showExamModal = true;
      this.refreshIcons();
    },

    openEditExamModal(exam) {
      this.editingExamId = exam.id;
      this.modalExamTitle = exam.title || '';
      this.modalExamDate = exam.date || '';
      this.modalExamScore = exam.score ?? '';
      this.modalExamMaxScore = exam.maxScore ?? '';
      this.modalExamWeakPoints = exam.weakPoints || '';
      this.showExamModal = true;
      this.refreshIcons();
    },

    saveExamModal() {
      if (!this.modalExamTitle.trim() || !this.modalExamDate) return;
      if (this.editingExamId) {
        const idx = this.exams.findIndex(e => e.id === this.editingExamId);
        if (idx !== -1) {
          this.exams[idx] = {
            ...this.exams[idx],
            title: this.modalExamTitle.trim(),
            date: this.modalExamDate,
            score: this.modalExamScore,
            maxScore: this.modalExamMaxScore,
            weakPoints: this.modalExamWeakPoints
          };
        }
      } else {
        this.exams.push({
          id: this.generateId('exam'),
          title: this.modalExamTitle.trim(),
          date: this.modalExamDate,
          score: this.modalExamScore,
          maxScore: this.modalExamMaxScore,
          weakPoints: this.modalExamWeakPoints
        });
      }
      this.showExamModal = false;
      this.saveAll();
      this.refreshIcons();
    },

    deleteExam(id) {
      this.exams = this.exams.filter(e => e.id !== id);
      this.saveAll();
      this.refreshIcons();
    },

    openExamDetailsModal(exam) {
      this.activeExamDetail = exam;
      this.showExamDetailsModal = true;
      this.refreshIcons();
    },

    openAddNoteModal() {
      this.editingNoteId = null;
      this.modalNoteTitle = '';
      this.modalNoteType = 'text';
      this.modalNoteTextContent = '';
      this.modalNoteChecklistItems = [];
      this.modalNewCheckItem = '';
      this.showNoteModal = true;
      this.refreshIcons();
    },

    openEditNoteModal(note) {
      this.editingNoteId = note.id;
      this.modalNoteTitle = note.title || '';
      this.modalNoteType = note.type || 'text';
      this.modalNoteTextContent = note.text || '';
      this.modalNoteChecklistItems = Array.isArray(note.items) ? JSON.parse(JSON.stringify(note.items)) : [];
      this.modalNewCheckItem = '';
      this.showNoteModal = true;
      this.refreshIcons();
    },

    addChecklistItem() {
      const txt = this.modalNewCheckItem.trim();
      if (!txt) return;
      this.modalNoteChecklistItems.push({ text: txt, done: false });
      this.modalNewCheckItem = '';
      this.refreshIcons();
    },

    saveNoteModal() {
      const payload = {
        id: this.editingNoteId || this.generateId('note'),
        title: this.modalNoteTitle.trim() || 'Anotação',
        type: this.modalNoteType,
        text: this.modalNoteType === 'text' ? this.modalNoteTextContent : '',
        items: this.modalNoteType === 'checklist' ? this.modalNoteChecklistItems : []
      };

      if (this.editingNoteId) {
        const idx = this.pinnedNotes.findIndex(n => n.id === this.editingNoteId);
        if (idx !== -1) this.pinnedNotes[idx] = payload;
      } else {
        this.pinnedNotes.push(payload);
      }

      this.showNoteModal = false;
      this.saveAll();
      this.refreshIcons();
    },

    removePinnedNote(id) {
      this.pinnedNotes = this.pinnedNotes.filter(n => n.id !== id);
      this.saveAll();
      this.refreshIcons();
    },

    dropNote(targetIndex) {
      if (this.draggedNoteIndex === null || this.draggedNoteIndex === targetIndex) return;
      const moved = this.pinnedNotes.splice(this.draggedNoteIndex, 1)[0];
      this.pinnedNotes.splice(targetIndex, 0, moved);
      this.draggedNoteIndex = null;
      this.saveAll();
      this.refreshIcons();
    },

    // ==================== GERENCIADOR DE MATÉRIAS E TÓPICOS ====================
    getFilteredMateriasGrid() {
      const q = (this.materiaSearchQuery || '').trim().toLowerCase();
      if (!q) return this.materias;
      return this.materias.filter(m => m.nome.toLowerCase().includes(q));
    },

    selectMateria(id) {
      this.selectedMateriaId = id;
      this.refreshIcons();
    },

    getSelectedMateria() {
      return this.materias.find(m => m.id === this.selectedMateriaId) || null;
    },

    dropMateria(targetId) {
      if (!this.draggedMateriaId || this.draggedMateriaId === targetId) return;
      const fromIdx = this.materias.findIndex(m => m.id === this.draggedMateriaId);
      const toIdx = this.materias.findIndex(m => m.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return;
      const [moved] = this.materias.splice(fromIdx, 1);
      this.materias.splice(toIdx, 0, moved);
      this.draggedMateriaId = null;
      this.saveAll();
      this.refreshIcons();
    },

    openAddMateriaModal() {
      this.editingMateriaId = null;
      this.modalMateriaNome = '';
      this.modalMateriaCor = '#6366f1';
      this.showMateriaModal = true;
      this.refreshIcons();
    },

    openEditMateriaModal(mat) {
      this.editingMateriaId = mat.id;
      this.modalMateriaNome = mat.nome;
      this.modalMateriaCor = mat.cor || '#6366f1';
      this.showMateriaModal = true;
      this.refreshIcons();
    },

    saveMateriaModal() {
      const nome = this.modalMateriaNome.trim();
      if (!nome) return;
      if (this.editingMateriaId) {
        const mat = this.materias.find(m => m.id === this.editingMateriaId);
        if (mat) {
          mat.nome = nome;
          mat.cor = this.modalMateriaCor;
        }
      } else {
        const newMat = {
          id: this.generateId('mat'),
          nome,
          cor: this.modalMateriaCor,
          topicos: []
        };
        this.materias.push(newMat);
        this.selectedMateriaId = newMat.id;
      }
      this.showMateriaModal = false;
      this.saveAll();
      this.refreshIcons();
    },

    deleteMateria(id) {
      this.materias = this.materias.filter(m => m.id !== id);
      if (this.selectedMateriaId === id) {
        this.selectedMateriaId = this.materias[0]?.id || null;
      }
      this.saveAll();
      this.refreshIcons();
    },

    parseBulkTopics(rawText) {
      return rawText
        .split(/\.(?=\s|$)|\n/)
        .map(s => s.trim())
        .filter(Boolean);
    },

    addTopicToSelectedMateria() {
      const mat = this.getSelectedMateria();
      if (!mat || !this.newTopicText.trim()) return;
      const items = this.parseBulkTopics(this.newTopicText);
      if (!Array.isArray(mat.topicos)) mat.topicos = [];

      for (const itemName of items) {
        const isSub = /^\d+\.\d+/.test(itemName);
        mat.topicos.push({
          id: this.generateId('top'),
          nome: itemName,
          status: 'pendente',
          prioridade: 'normal',
          eSubtopico: isSub,
          expandido: true
        });
      }
      this.newTopicText = '';
      this.saveAll();
      this.refreshIcons();
    },

    getGroupedTopics(mat) {
      if (!mat || !Array.isArray(mat.topicos)) return [];
      const groups = [];
      let currentGroup = null;

      for (const top of mat.topicos) {
        if (!top.eSubtopico) {
          currentGroup = { parent: top, children: [] };
          groups.push(currentGroup);
        } else {
          if (!currentGroup) {
            currentGroup = { parent: null, children: [] };
            groups.push(currentGroup);
          }
          currentGroup.children.push(top);
        }
      }
      return groups;
    },

    expandAllTopics(state) {
      const mat = this.getSelectedMateria();
      if (!mat) return;
      for (const t of (mat.topicos || [])) {
        t.expandido = state;
      }
      this.saveAll();
    },

    cycleStatus(topic) {
      const order = ['pendente', 'andamento', 'revisao', 'concluido'];
      const idx = order.indexOf(topic.status || 'pendente');
      topic.status = order[(idx + 1) % order.length];
      this.saveAll();
    },

    getStatusLabel(status) {
      const map = {
        pendente: 'Pendente',
        andamento: 'Em Estudo',
        revisao: 'Revisão',
        concluido: 'Concluído'
      };
      return map[status] || 'Pendente';
    },

    getStatusBadgeClass(status) {
      const map = {
        pendente: 'bg-slate-800 text-slate-300 border-slate-700',
        andamento: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
        revisao: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        concluido: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
      };
      return map[status] || map.pendente;
    },

    cyclePriority(topic) {
      const order = ['normal', 'alta', 'baixa'];
      const idx = order.indexOf(topic.prioridade || 'normal');
      topic.prioridade = order[(idx + 1) % order.length];
      this.saveAll();
    },

    getPriorityLabel(prio) {
      const map = { normal: 'Normal', alta: 'Alta Prioridade', baixa: 'Baixa' };
      return map[prio] || 'Normal';
    },

    getPriorityBadgeClass(prio) {
      const map = {
        normal: 'bg-slate-800/80 text-slate-400 border-slate-700',
        alta: 'bg-rose-500/20 text-rose-300 border-rose-500/40 font-bold',
        baixa: 'bg-slate-900 text-slate-500 border-slate-800'
      };
      return map[prio] || map.normal;
    },

    openAddSubtopicModal(parentTopic) {
      this.parentTopicForSubtopic = parentTopic;
      this.modalSubtopicText = '';
      this.showSubtopicModal = true;
      this.refreshIcons();
    },

    saveSubtopicsModal() {
      const mat = this.getSelectedMateria();
      if (!mat || !this.parentTopicForSubtopic || !this.modalSubtopicText.trim()) return;
      const items = this.parseBulkTopics(this.modalSubtopicText);
      const pIdx = mat.topicos.findIndex(t => t.id === this.parentTopicForSubtopic.id);
      if (pIdx === -1) return;

      let insertIdx = pIdx + 1;
      while (insertIdx < mat.topicos.length && mat.topicos[insertIdx].eSubtopico) {
        insertIdx++;
      }

      const newSubs = items.map(name => ({
        id: this.generateId('top'),
        nome: name,
        status: 'pendente',
        prioridade: 'normal',
        eSubtopico: true,
        expandido: true
      }));

      mat.topicos.splice(insertIdx, 0, ...newSubs);
      this.parentTopicForSubtopic.expandido = true;
      this.showSubtopicModal = false;
      this.saveAll();
      this.refreshIcons();
    },

    openEditTopicModal(topic) {
      this.editingTopicObj = topic;
      this.modalTopicText = topic.nome;
      this.showEditTopicModal = true;
      this.refreshIcons();
    },

    saveEditedTopic() {
      if (this.editingTopicObj && this.modalTopicText.trim()) {
        this.editingTopicObj.nome = this.modalTopicText.trim();
        this.saveAll();
      }
      this.showEditTopicModal = false;
      this.refreshIcons();
    },

    toggleTopicType(topicId) {
      const mat = this.getSelectedMateria();
      if (!mat) return;
      const top = mat.topicos.find(t => t.id === topicId);
      if (top) {
        top.eSubtopico = !top.eSubtopico;
        this.saveAll();
        this.refreshIcons();
      }
    },

    deleteTopic(topicId) {
      const mat = this.getSelectedMateria();
      if (!mat) return;
      mat.topicos = mat.topicos.filter(t => t.id !== topicId);
      this.saveAll();
      this.refreshIcons();
    },

    moveGroup(parentId, direction) {
      const mat = this.getSelectedMateria();
      if (!mat) return;
      const groups = this.getGroupedTopics(mat);
      const gIdx = groups.findIndex(g => g.parent && g.parent.id === parentId);
      if (gIdx === -1) return;
      const targetIdx = direction === 'up' ? gIdx - 1 : gIdx + 1;
      if (targetIdx < 0 || targetIdx >= groups.length) return;

      const [movedGroup] = groups.splice(gIdx, 1);
      groups.splice(targetIdx, 0, movedGroup);

      const rebuilt = [];
      for (const g of groups) {
        if (g.parent) rebuilt.push(g.parent);
        rebuilt.push(...g.children);
      }
      mat.topicos = rebuilt;
      this.saveAll();
      this.refreshIcons();
    },

    moveSubtopic(subId, direction) {
      const mat = this.getSelectedMateria();
      if (!mat) return;
      const idx = mat.topicos.findIndex(t => t.id === subId);
      if (idx === -1) return;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= mat.topicos.length) return;
      if (!mat.topicos[targetIdx].eSubtopico) return;

      const [moved] = mat.topicos.splice(idx, 1);
      mat.topicos.splice(targetIdx, 0, moved);
      this.saveAll();
      this.refreshIcons();
    },

    // ==================== CICLO DE ESTUDO E MICROCICLO ====================
    openStudyCycleModal() {
      this.draftCycle = JSON.parse(JSON.stringify({
        enabled: this.studyCycle.enabled,
        microcycleDays: this.studyCycle.microcycleDays || 7,
        maxSubjectsPerDay: this.studyCycle.maxSubjectsPerDay || 3,
        defaultIntervalDays: this.studyCycle.defaultIntervalDays || 3,
        endDate: this.studyCycle.endDate || '',
        selectedMaterias: Array.isArray(this.studyCycle.selectedMaterias) ? this.studyCycle.selectedMaterias : [],
        customIntervals: this.studyCycle.customIntervals || {}
      }));
      this.showStudyCycleModal = true;
      this.refreshIcons();
    },

    areAllCycleMateriasSelected() {
      if (this.materias.length === 0) return false;
      return this.materias.every(m => this.draftCycle.selectedMaterias.includes(m.nome));
    },

    toggleSelectAllCycleMaterias() {
      if (this.areAllCycleMateriasSelected()) {
        this.draftCycle.selectedMaterias = [];
      } else {
        this.draftCycle.selectedMaterias = this.materias.map(m => m.nome);
      }
    },

    toggleCycleMateria(matName) {
      const idx = this.draftCycle.selectedMaterias.indexOf(matName);
      if (idx === -1) {
        this.draftCycle.selectedMaterias.push(matName);
      } else {
        this.draftCycle.selectedMaterias.splice(idx, 1);
      }
    },

    setCustomCycleInterval(matName, val) {
      const num = Math.max(1, parseInt(val, 10) || 1);
      this.draftCycle.customIntervals[matName] = num;
    },

    clearStudyCycle() {
      this.draftCycle.enabled = false;
      this.draftCycle.selectedMaterias = [];
      this.draftCycle.customIntervals = {};
      this.draftCycle.endDate = '';
      this.saveStudyCycleModal();
    },

    saveStudyCycleModal() {
      this.studyCycle = JSON.parse(JSON.stringify(this.draftCycle));
      this.showStudyCycleModal = false;
      this.evaluateCycleAlertStatus();
      this.saveAll();
      this.refreshIcons();
    },

    getSubjectCycleInterval(matName) {
      return Math.max(1, Number(this.studyCycle.customIntervals?.[matName]) || Number(this.studyCycle.defaultIntervalDays) || 3);
    },

    isCycleExpired() {
      if (!this.studyCycle.endDate) return false;
      return this.getTodayISO() > this.studyCycle.endDate;
    },

    getLastStudiedDateBefore(matName, targetDateISO) {
      const targetLower = (matName || '').toLowerCase();
      const dates = this.questoesRecords
        .filter(r => (r.materia || '').toLowerCase() === targetLower && r.data && r.data < targetDateISO)
        .map(r => r.data)
        .sort();
      return dates.length ? dates[dates.length - 1] : null;
    },

    isMateriaStudiedOnDate(matName, dateISO) {
      const targetLower = (matName || '').toLowerCase();
      return this.questoesRecords.some(r => (r.materia || '').toLowerCase() === targetLower && r.data === dateISO);
    },

    isSubjectAnticipatedOnDate(matName, dateISO) {
      const today = this.getTodayISO();
      if (dateISO <= today) return false;
      return this.isMateriaStudiedOnDate(matName, today);
    },

    buildMicrocycleScheduleMap() {
      const map = {};
      if (!this.studyCycle.enabled || !Array.isArray(this.studyCycle.selectedMaterias) || this.studyCycle.selectedMaterias.length === 0) {
        return map;
      }

      const today = this.getTodayISO();
      const totalDays = Math.max(1, Number(this.studyCycle.microcycleDays) || 7);
      const maxPerDay = Math.max(1, Number(this.studyCycle.maxSubjectsPerDay) || 3);

      // Rastrea a última ocorrência simulada (partindo dos registros reais anteriores a hoje)
      const lastOccurrence = {};
      for (const mName of this.studyCycle.selectedMaterias) {
        lastOccurrence[mName] = this.getLastStudiedDateBefore(mName, today);
      }

      for (let offset = 0; offset < totalDays; offset++) {
        const dateISO = this.addDaysISO(today, offset);
        if (this.studyCycle.endDate && dateISO > this.studyCycle.endDate) {
          map[dateISO] = [];
          continue;
        }

        // Identifica matérias já registradas neste dia
        const alreadyStudiedToday = this.studyCycle.selectedMaterias.filter(m => this.isMateriaStudiedOnDate(m, dateISO));
        const chosen = [...alreadyStudiedToday];

        // Candidatas que atingiram seu intervalo
        const eligible = [];
        for (const mName of this.studyCycle.selectedMaterias) {
          if (chosen.includes(mName)) continue;
          const interval = this.getSubjectCycleInterval(mName);
          const last = lastOccurrence[mName];
          const daysSince = last ? this.diffDaysISO(last, dateISO) : 9999;

          if (daysSince >= interval) {
            eligible.push({
              nome: mName,
              daysSince,
              lastDate: last || '0000-00-00'
            });
          }
        }

        // Prioriza as mais antigas (maior tempo sem estudar)
        eligible.sort((a, b) => {
          if (b.daysSince !== a.daysSince) return b.daysSince - a.daysSince;
          return a.lastDate.localeCompare(b.lastDate);
        });

        for (const cand of eligible) {
          if (chosen.length >= maxPerDay) break;
          chosen.push(cand.nome);
        }

        for (const mName of chosen) {
          lastOccurrence[mName] = dateISO;
        }

        map[dateISO] = chosen;
      }

      return map;
    },

    getSubjectsForDate(dateISO) {
      const scheduleMap = this.buildMicrocycleScheduleMap();
      return scheduleMap[dateISO] || [];
    },

    getTodayCycleSubjects() {
      const today = this.getTodayISO();
      const planned = this.getSubjectsForDate(today);
      return planned.filter(mName => !this.isMateriaStudiedOnDate(mName, today));
    },

    getPendingTodayCycleSubjects() {
      return this.getTodayCycleSubjects();
    },

    getRemainingMicrocycleDays() {
      const today = this.getTodayISO();
      const totalDays = Math.max(1, Number(this.studyCycle.microcycleDays) || 7);
      const scheduleMap = this.buildMicrocycleScheduleMap();
      const list = [];

      for (let offset = 0; offset < totalDays; offset++) {
        const dateStr = this.addDaysISO(today, offset);
        if (this.studyCycle.endDate && dateStr > this.studyCycle.endDate) break;

        const subjs = (scheduleMap[dateStr] || []).map(mName => ({
          nome: mName,
          cor: this.getMateriaColor(mName),
          interval: this.getSubjectCycleInterval(mName),
          studied: this.isMateriaStudiedOnDate(mName, dateStr)
        }));

        list.push({
          dateStr,
          formattedDate: this.formatDate(dateStr),
          dayOfWeek: this.getDayOfWeekShort(dateStr),
          isToday: offset === 0,
          subjects: subjs
        });
      }

      return list;
    },

    evaluateCycleAlertStatus(newlyStudiedMateria = null, recordDate = null) {
      const today = this.getTodayISO();
      if (!this.studyCycle.enabled || this.isCycleExpired()) {
        this.cycleOffScheduleAlert.active = false;
        return;
      }

      const plannedToday = this.getSubjectsForDate(today);
      const pendingToday = this.getTodayCycleSubjects();

      if (pendingToday.length === 0) {
        this.cycleOffScheduleAlert.active = false;
        this.cycleOffScheduleAlert.studiedMateria = '';
        return;
      }

      if (newlyStudiedMateria && recordDate === today) {
        const isPlanned = plannedToday.some(m => m.toLowerCase() === newlyStudiedMateria.toLowerCase());
        if (!isPlanned) {
          this.cycleOffScheduleAlert = {
            active: true,
            studiedMateria: newlyStudiedMateria,
            date: today
          };
        }
      } else if (this.cycleOffScheduleAlert.active && this.cycleOffScheduleAlert.date !== today) {
        this.cycleOffScheduleAlert.active = false;
      }
    },

    // ==================== LINHA DO TEMPO & ESTUDOS/QUESTÕES ====================
    setTimelinePeriod(period) {
      this.timelinePeriod = period;
      if (period !== 'range') {
        const days = parseInt(period, 10) || 15;
        const today = this.getTodayISO();
        this.timelineDateEnd = today;
        this.timelineDateStart = this.addDaysISO(today, -(days - 1));
      }
    },

    getTimelineMiniCards() {
      const today = this.getTodayISO();
      let start = this.timelineDateStart || this.addDaysISO(today, -14);
      let end = this.timelineDateEnd || today;
      if (start > end) [start, end] = [end, start];

      const diff = Math.min(29, Math.max(0, this.diffDaysISO(start, end)));
      const cards = [];

      for (let i = 0; i <= diff; i++) {
        const dateStr = this.addDaysISO(start, i);
        const dayRecords = this.questoesRecords.filter(r => r.data === dateStr);
        const materiasSet = [...new Set(dayRecords.map(r => r.materia).filter(Boolean))];

        const activeBottlenecksToday = this.gargalos.filter(g => !g.resolvido && g.dataCriacao === dateStr);
        const bottleneckMaterias = [...new Set(activeBottlenecksToday.map(g => g.materia))];

        cards.push({
          dateStr,
          formattedDate: this.formatDate(dateStr),
          dayOfWeek: this.getDayOfWeekShort(dateStr),
          isToday: dateStr === today,
          hasRecords: dayRecords.length > 0,
          materias: materiasSet,
          hasActiveBottleneck: activeBottlenecksToday.length > 0,
          bottleneckMaterias
        });
      }

      return cards;
    },

    changeSelectedDate(deltaDays) {
      const base = this.selectedDateFilter || this.getTodayISO();
      this.selectedDateFilter = this.addDaysISO(base, deltaDays);
      this.refreshIcons();
    },

    getSelectedDayDetailCards() {
      const targetDate = this.selectedDateFilter || this.getTodayISO();
      const records = this.questoesRecords.filter(r => r.data === targetDate);
      if (records.length === 0) return [];

      const byMateria = {};
      let dayTotalQuestions = 0;
      let dayTotalRights = 0;

      for (const rec of records) {
        const mat = rec.materia || 'Geral';
        if (!byMateria[mat]) {
          byMateria[mat] = {
            materia: mat,
            totalQuestoes: 0,
            totalAcertos: 0,
            acc: 0,
            items: []
          };
        }

        const qTot = Number(rec.total) || 0;
        const qAcc = Number(rec.acertos) || 0;

        dayTotalQuestions += qTot;
        dayTotalRights += qAcc;
        byMateria[mat].totalQuestoes += qTot;
        byMateria[mat].totalAcertos += qAcc;

        const linkedGargalo = rec.gargaloId ? this.gargalos.find(g => g.id === rec.gargaloId) : null;
        byMateria[mat].items.push({
          ...rec,
          bottleneckResolved: linkedGargalo ? !!linkedGargalo.resolvido : false
        });
      }

      const materiaGroups = Object.values(byMateria).map(mg => {
        mg.acc = mg.totalQuestoes > 0 ? Math.round((mg.totalAcertos / mg.totalQuestoes) * 100) : 0;
        return mg;
      });

      const dayAccuracy = dayTotalQuestions > 0 ? Math.round((dayTotalRights / dayTotalQuestions) * 100) : 0;

      return [{
        date: targetDate,
        dayOfWeek: this.getDayOfWeekShort(targetDate),
        dayTotalQuestions,
        dayAccuracy,
        materiaGroups
      }];
    },

    calcItemPercent(item) {
      const tot = Number(item.total) || 0;
      if (tot === 0) return 0;
      return Math.round(((Number(item.acertos) || 0) / tot) * 100);
    },

    openAddQuestaoModal() {
      this.openAddQuestaoModalForDate(this.selectedDateFilter || this.getTodayISO());
    },

    openAddQuestaoModalForDate(dateISO) {
      this.editingQuestaoId = null;
      this.modalQuestaoData = dateISO || this.getTodayISO();
      this.modalQuestaoTipo = 'Resolução de Questões';
      this.modalQuestaoMateria = this.materias[0]?.nome || '';
      this.modalQuestaoItens = [{
        assunto: '',
        total: 0,
        acertos: 0,
        anotacao: '',
        isGargalo: false
      }];
      this.showQuestaoModal = true;
      this.refreshIcons();
    },

    openEditQuestaoModal(item) {
      this.editingQuestaoId = item.id;
      this.modalQuestaoData = item.data || this.getTodayISO();
      this.modalQuestaoTipo = item.tipo || 'Resolução de Questões';
      this.modalQuestaoMateria = item.materia || this.materias[0]?.nome || '';
      this.modalQuestaoItens = [{
        assunto: item.assunto || '',
        total: Number(item.total) || 0,
        acertos: Number(item.acertos) || 0,
        anotacao: item.anotacao || '',
        isGargalo: !!item.gargaloId
      }];
      this.showQuestaoModal = true;
      this.refreshIcons();
    },

    addQuestaoModalItem() {
      this.modalQuestaoItens.push({
        assunto: '',
        total: 0,
        acertos: 0,
        anotacao: '',
        isGargalo: false
      });
      this.refreshIcons();
    },

    removeQuestaoModalItem(idx) {
      if (this.modalQuestaoItens.length <= 1) return;
      this.modalQuestaoItens.splice(idx, 1);
      this.refreshIcons();
    },

    saveQuestaoModal() {
      if (!this.modalQuestaoMateria || !this.modalQuestaoData) return;

      if (this.editingQuestaoId) {
        const idx = this.questoesRecords.findIndex(r => r.id === this.editingQuestaoId);
        const it = this.modalQuestaoItens[0];
        if (idx !== -1 && it) {
          const prev = this.questoesRecords[idx];
          let gargaloId = prev.gargaloId || null;

          if (it.isGargalo && !gargaloId) {
            gargaloId = this.generateId('gar');
            this.gargalos.push({
              id: gargaloId,
              materia: this.modalQuestaoMateria,
              titulo: it.assunto.trim() || 'Revisão de Estudo',
              descricao: it.anotacao.trim() || 'Marcado como gargalo no registro de estudos.',
              dataCriacao: this.modalQuestaoData,
              resolvido: false,
              dataResolucao: null
            });
          } else if (!it.isGargalo && gargaloId) {
            this.gargalos = this.gargalos.filter(g => g.id !== gargaloId);
            gargaloId = null;
          }

          this.questoesRecords[idx] = {
            ...prev,
            data: this.modalQuestaoData,
            tipo: this.modalQuestaoTipo,
            materia: this.modalQuestaoMateria,
            assunto: it.assunto.trim() || 'Geral',
            total: this.modalQuestaoTipo === 'Estudo Teórico' ? 0 : (Number(it.total) || 0),
            acertos: this.modalQuestaoTipo === 'Estudo Teórico' ? 0 : (Number(it.acertos) || 0),
            anotacao: it.anotacao.trim(),
            gargaloId
          };
        }
      } else {
        for (const it of this.modalQuestaoItens) {
          let gargaloId = null;
          if (it.isGargalo) {
            gargaloId = this.generateId('gar');
            this.gargalos.push({
              id: gargaloId,
              materia: this.modalQuestaoMateria,
              titulo: it.assunto.trim() || 'Revisão de Estudo',
              descricao: it.anotacao.trim() || 'Marcado como gargalo no registro de estudos.',
              dataCriacao: this.modalQuestaoData,
              resolvido: false,
              dataResolucao: null
            });
          }

          this.questoesRecords.push({
            id: this.generateId('qst'),
            data: this.modalQuestaoData,
            tipo: this.modalQuestaoTipo,
            materia: this.modalQuestaoMateria,
            assunto: it.assunto.trim() || 'Geral',
            total: this.modalQuestaoTipo === 'Estudo Teórico' ? 0 : (Number(it.total) || 0),
            acertos: this.modalQuestaoTipo === 'Estudo Teórico' ? 0 : (Number(it.acertos) || 0),
            anotacao: it.anotacao.trim(),
            gargaloId
          });
        }
      }

      this.selectedDateFilter = this.modalQuestaoData;
      this.evaluateCycleAlertStatus(this.modalQuestaoMateria, this.modalQuestaoData);
      this.showQuestaoModal = false;
      this.saveAll();
      this.refreshIcons();
    },

    deleteQuestaoRecord(id) {
      this.questoesRecords = this.questoesRecords.filter(r => r.id !== id);
      this.evaluateCycleAlertStatus();
      this.saveAll();
      this.refreshIcons();
    },

    // ==================== IMPORTAÇÃO / EXPORTAÇÃO EXCEL ====================
    downloadExcelTemplate() {
      if (!window.XLSX) return;
      const sample = [
        {
          Data: this.getTodayISO(),
          Materia: this.materias[0]?.nome || 'Direito Tributário',
          Assunto: 'Código Tributário Nacional',
          Tipo: 'Resolução de Questões',
          Total: 20,
          Acertos: 17,
          Anotacao: 'Revisar prazos de decadência'
        }
      ];
      const ws = XLSX.utils.json_to_sheet(sample);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Registros');
      XLSX.writeFile(wb, 'modelo_estudos_auditor.xlsx');
    },

    importExcelFile(event) {
      const file = event.target.files?.[0];
      if (!file || !window.XLSX) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json(firstSheet);

          const batchId = this.generateId('imp');
          let count = 0;

          for (const row of rows) {
            const rawDate = String(row.Data || row.data || this.getTodayISO()).trim().slice(0, 10);
            const materia = String(row.Materia || row.Matéria || row.materia || '').trim();
            if (!materia) continue;

            this.questoesRecords.push({
              id: this.generateId('qst'),
              importBatchId: batchId,
              data: rawDate,
              materia,
              assunto: String(row.Assunto || row.assunto || 'Geral').trim(),
              tipo: String(row.Tipo || row.tipo || 'Resolução de Questões').trim(),
              total: Number(row.Total || row.total || 0) || 0,
              acertos: Number(row.Acertos || row.acertos || 0) || 0,
              anotacao: String(row.Anotacao || row.Anotação || row.anotacao || '').trim(),
              gargaloId: null
            });
            count++;
          }

          if (count > 0) {
            this.lastImportId = batchId;
            this.saveAll();
            this.refreshIcons();
          }
        } catch (err) {
          console.error('Erro ao importar planilha:', err);
        } finally {
          event.target.value = '';
        }
      };
      reader.readAsArrayBuffer(file);
    },

    undoLastImport() {
      if (!this.lastImportId) return;
      this.questoesRecords = this.questoesRecords.filter(r => r.importBatchId !== this.lastImportId);
      this.lastImportId = null;
      this.saveAll();
      this.refreshIcons();
    },

    // ==================== GARGALOS ====================
    openBottlenecksPopup() {
      const groups = this.getActiveBottleneckSubjects();
      this.selectedPopupBottleneckMateria = groups[0]?.materia || '';
      this.showBottlenecksPopup = true;
      this.refreshIcons();
    },

    getActiveBottleneckSubjects() {
      return this.getGargalosGroupedByMateria(false);
    },

    getSelectedPopupBottlenecks() {
      if (!this.selectedPopupBottleneckMateria) return [];
      return this.gargalos.filter(g => !g.resolvido && g.materia === this.selectedPopupBottleneckMateria);
    },

    getGargalosGroupedByMateria(resolvedState) {
      const filtered = this.gargalos.filter(g => Boolean(g.resolvido) === resolvedState);
      const map = {};

      for (const g of filtered) {
        const mat = g.materia || 'Geral';
        if (!map[mat]) {
          map[mat] = {
            materia: mat,
            cor: this.getMateriaColor(mat),
            items: []
          };
        }
        map[mat].items.push(g);
      }

      return Object.values(map);
    },

    getResolvedGargalosGroupedByMateriaAndDate() {
      const resolved = this.gargalos.filter(g => g.resolvido);
      const map = {};

      for (const g of resolved) {
        const mat = g.materia || 'Geral';
        const resDate = g.dataResolucao || g.dataCriacao || this.getTodayISO();

        if (!map[mat]) {
          map[mat] = {
            materia: mat,
            cor: this.getMateriaColor(mat),
            datesMap: {}
          };
        }
        if (!map[mat].datesMap[resDate]) {
          map[mat].datesMap[resDate] = {
            date: resDate,
            dayOfWeek: this.getDayOfWeekShort(resDate),
            items: []
          };
        }
        map[mat].datesMap[resDate].items.push(g);
      }

      return Object.values(map).map(m => ({
        materia: m.materia,
        cor: m.cor,
        dateGroups: Object.values(m.datesMap).sort((a, b) => b.date.localeCompare(a.date))
      }));
    },

    openAddGargaloModal() {
      this.modalGargaloMateria = this.materias[0]?.nome || '';
      this.modalGargaloTitulo = '';
      this.modalGargaloDesc = '';
      this.showGargaloModal = true;
      this.refreshIcons();
    },

    saveNewGargalo() {
      if (!this.modalGargaloTitulo.trim()) return;
      this.gargalos.push({
        id: this.generateId('gar'),
        materia: this.modalGargaloMateria || 'Geral',
        titulo: this.modalGargaloTitulo.trim(),
        descricao: this.modalGargaloDesc.trim(),
        dataCriacao: this.getTodayISO(),
        resolvido: false,
        dataResolucao: null
      });
      this.showGargaloModal = false;
      this.saveAll();
      this.refreshIcons();
    },

    openResolveGargaloModal(id) {
      this.resolvingGargaloId = id;
      this.modalResolveData = this.getTodayISO();
      this.showResolveGargaloModal = true;
      this.refreshIcons();
    },

    confirmResolveGargalo() {
      const g = this.gargalos.find(item => item.id === this.resolvingGargaloId);
      if (g) {
        g.resolvido = true;
        g.dataResolucao = this.modalResolveData || this.getTodayISO();
        this.saveAll();
      }
      this.showResolveGargaloModal = false;
      this.refreshIcons();
    },

    resolveBottleneckFromCard(id) {
      const g = this.gargalos.find(item => item.id === id);
      if (g) {
        g.resolvido = true;
        g.dataResolucao = this.getTodayISO();
        this.saveAll();
      }
      const remaining = this.getActiveBottleneckSubjects();
      if (!remaining.some(grp => grp.materia === this.selectedPopupBottleneckMateria)) {
        this.selectedPopupBottleneckMateria = remaining[0]?.materia || '';
      }
      this.refreshIcons();
    },

    deleteGargalo(id) {
      this.gargalos = this.gargalos.filter(g => g.id !== id);
      this.saveAll();
      this.refreshIcons();
    },

    // ==================== ESTATÍSTICAS DETALHADAS & GRÁFICOS ====================
    openDetailedStatsModal() {
      this.showDetailedStatsModal = true;
      this.refreshIcons();
      this.$nextTick(() => {
        this.updateStatsCharts();
      });
    },

    setStatsPeriod(period) {
      this.statsPeriod = period;
      if (!this.canGroupByWeek()) {
        this.statsGroupBy = 'day';
      }
      this.updateStatsCharts();
    },

    canGroupByWeek() {
      return this.statsPeriod === 'all' || this.statsPeriod === '30' || this.statsPeriod === '15';
    },

    getFilteredStatsRecords() {
      let recs = this.questoesRecords.filter(r => (Number(r.total) || 0) > 0);
      if (this.statsSelectedMateria !== 'ALL') {
        recs = recs.filter(r => (r.materia || '').toLowerCase() === this.statsSelectedMateria.toLowerCase());
      }
      if (this.statsPeriod !== 'all') {
        const days = parseInt(this.statsPeriod, 10) || 30;
        const cutoff = this.addDaysISO(this.getTodayISO(), -(days - 1));
        recs = recs.filter(r => r.data >= cutoff);
      }
      return recs;
    },

    getFilteredStatsSummary() {
      const recs = this.getFilteredStatsRecords();
      const total = recs.reduce((acc, r) => acc + (Number(r.total) || 0), 0);
      const acertos = recs.reduce((acc, r) => acc + (Number(r.acertos) || 0), 0);
      const erros = Math.max(0, total - acertos);
      const pct = total > 0 ? Math.round((acertos / total) * 100) : 0;
      return { total, acertos, erros, pct };
    },

    getDetailedMateriaStats() {
      const recs = this.getFilteredStatsRecords();
      const map = {};

      for (const r of recs) {
        const mat = r.materia || 'Geral';
        if (!map[mat]) {
          map[mat] = {
            materia: mat,
            cor: this.getMateriaColor(mat),
            total: 0,
            acertos: 0,
            pct: 0
          };
        }
        map[mat].total += Number(r.total) || 0;
        map[mat].acertos += Number(r.acertos) || 0;
      }

      return Object.values(map)
        .map(m => ({
          ...m,
          pct: m.total > 0 ? Math.round((m.acertos / m.total) * 100) : 0
        }))
        .sort((a, b) => b.total - a.total);
    },

    getWeekKey(isoStr) {
      const [y, m, d] = isoStr.slice(0, 10).split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const day = dt.getDay();
      dt.setDate(dt.getDate() - day);
      const wy = dt.getFullYear();
      const wm = String(dt.getMonth() + 1).padStart(2, '0');
      const wd = String(dt.getDate()).padStart(2, '0');
      return `${wy}-${wm}-${wd}`;
    },

    updateStatsCharts() {
      const canvas = document.getElementById('evolutionChartCanvas');
      if (!canvas || !window.Chart) return;

      if (this.evolutionChartInstance) {
        this.evolutionChartInstance.destroy();
        this.evolutionChartInstance = null;
      }

      const recs = this.getFilteredStatsRecords().sort((a, b) => a.data.localeCompare(b.data));
      const buckets = {};

      for (const r of recs) {
        const key = this.statsGroupBy === 'week' ? this.getWeekKey(r.data) : r.data;
        if (!buckets[key]) {
          buckets[key] = { total: 0, acertos: 0 };
        }
        buckets[key].total += Number(r.total) || 0;
        buckets[key].acertos += Number(r.acertos) || 0;
      }

      const sortedKeys = Object.keys(buckets).sort();
      const labels = sortedKeys.map(k => (this.statsGroupBy === 'week' ? `Sem ${this.formatDate(k)}` : this.formatDate(k)));
      const questionsData = sortedKeys.map(k => buckets[k].total);
      const accuracyData = sortedKeys.map(k => (buckets[k].total > 0 ? Math.round((buckets[k].acertos / buckets[k].total) * 100) : 0));

      const isDark = this.themeMode === 'dark';
      const textColor = isDark ? '#93c5fd' : '#475569';
      const gridColor = isDark ? 'rgba(59, 130, 246, 0.15)' : 'rgba(148, 163, 184, 0.25)';

      const datasets = [];
      if (this.statsMetric === 'both' || this.statsMetric === 'questions') {
        datasets.push({
          type: 'bar',
          label: 'Questões',
          data: questionsData,
          backgroundColor: 'rgba(59, 130, 246, 0.65)',
          borderColor: '#3b82f6',
          borderWidth: 1,
          borderRadius: 6,
          yAxisID: 'y'
        });
      }
      if (this.statsMetric === 'both' || this.statsMetric === 'accuracy') {
        datasets.push({
          type: 'line',
          label: '% Acerto',
          data: accuracyData,
          borderColor: '#10b981',
          backgroundColor: '#10b981',
          tension: 0.3,
          pointRadius: 4,
          yAxisID: 'y1'
        });
      }

      this.evolutionChartInstance = new Chart(canvas, {
        data: { labels, datasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { labels: { color: textColor, font: { size: 11 } } }
          },
          scales: {
            x: {
              ticks: { color: textColor, font: { size: 10 } },
              grid: { color: gridColor }
            },
            y: {
              type: 'linear',
              position: 'left',
              beginAtZero: true,
              display: this.statsMetric !== 'accuracy',
              ticks: { color: textColor, font: { size: 10 } },
              grid: { color: gridColor }
            },
            y1: {
              type: 'linear',
              position: 'right',
              min: 0,
              max: 100,
              display: this.statsMetric !== 'questions',
              ticks: { color: '#10b981', font: { size: 10 }, callback: v => v + '%' },
              grid: { drawOnChartArea: false }
            }
          }
        }
      });
    }
  };
}