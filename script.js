// ==================== SUPABASE CLIENT ====================
const SUPABASE_URL = 'https://niyvnlrjbwcjglohlwwb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_AYwAeFRkt4LPW9LFniYJbQ_qlMeHCrq';
const ROW_ID = 'dados_auditor';
const LOCAL_KEY = 'auditor_fiscal_safe_v3';
const TAB_KEY = 'auditor_active_tab';
const THEME_KEY = 'auditor_theme_mode';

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
    themeMode: localStorage.getItem(THEME_KEY) || localStorage.getItem('af_theme_mode') || 'light',
    activeTab: (['dashboard', 'materias', 'questoes', 'gargalos'].includes(localStorage.getItem(TAB_KEY)))
      ? localStorage.getItem(TAB_KEY)
      : (localStorage.getItem('af_active_tab') || 'dashboard'),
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
    isLoaded: false,
    _iconRafId: null,
    _scheduleCacheKey: '',
    _scheduleCacheMap: null,

    // Dados Principais
    materias: [],
    questoesRecords: [],
    gargalos: [],
    exams: [],
    pinnedNotes: [],
    flashcardsCE: [],
    ceDashboardCards: null,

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
      startDate: '',
      microcycleDays: 7,
      maxSubjectsPerDay: 3,
      defaultIntervalDays: 7,
      endDate: '',
      selectedMaterias: [],
      customIntervals: {},
      dailyPlanByDate: {}
    },
    cycleOffScheduleAlert: {
      active: false,
      studiedMateria: '',
      date: '',
      targetDate: ''
    },

    // Modais
    showStudyCycleModal: false,
    draftCycle: {
      enabled: true,
      startDate: '',
      microcycleDays: 7,
      maxSubjectsPerDay: 3,
      defaultIntervalDays: 7,
      endDate: '',
      selectedMaterias: [],
      customIntervals: {},
      dailyPlanByDate: {}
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

      if (this.userSession) {
        await this.startAuthenticatedApp();
      }

      setInterval(() => {
        if (this.userSession && this.isLoaded && !document.hidden) {
          this.backgroundSync();
        }
      }, 30000);

      this.refreshIcons();
    },

    async startAuthenticatedApp() {
      this.loadLocalData();
      if (supabaseClient) {
        await this.loadFromSupabase();
      }

      if (!this.selectedMateriaId && this.materias.length > 0) {
        this.selectedMateriaId = this.materias[0].id;
      }

      this.evaluateCycleAlertStatus();
      this.isLoaded = true;
      this.refreshIcons();
    },

    refreshIcons() {
      if (this._iconRafId) return;
      this._iconRafId = requestAnimationFrame(() => {
        this._iconRafId = null;
        if (!window.lucide || typeof window.lucide.createIcons !== 'function') return;
        const pendingIcons = document.querySelectorAll('[data-lucide]');
        if (pendingIcons.length > 0) {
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

        supabaseClient.auth.onAuthStateChange((_event, session) => {
          this.userSession = session;
          if (!session) this.isLoaded = false;
          this.refreshIcons();
        });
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
          await this.startAuthenticatedApp();
          return;
        }
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email: this.loginEmail.trim(),
          password: this.loginPassword
        });
        if (error) throw error;
        this.userSession = data.session;
        this.loginPassword = '';
        await this.startAuthenticatedApp();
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
      this.isLoaded = false;
      this.loginPassword = '';
      this.refreshIcons();
    },

    // ==================== NORMALIZAÇÃO E COMPATIBILIDADE DE DADOS ====================
    normalizeLoadedPayload(loaded) {
      if (!loaded || typeof loaded !== 'object') return;

      if (loaded.themeMode && ['light', 'dark'].includes(loaded.themeMode) && !localStorage.getItem(THEME_KEY)) {
        this.themeMode = loaded.themeMode;
        this.applyTheme();
      }

      if (Array.isArray(loaded.materias) && loaded.materias.length > 0) {
        this.materias = loaded.materias.map(m => ({
          ...m,
          topicos: (m.topicos || []).map(t => ({
            ...t,
            status: t.status || (t.concluido ? 'concluido' : 'pendente')
          }))
        }));
      } else if (this.materias.length === 0) {
        this.materias = JSON.parse(JSON.stringify(DEFAULT_MATERIAS));
      }

      // Mescla questoes / questoesRecords / estudos preservando todos os registros antigos
      const mergedList = [];
      const rawQuestoes = Array.isArray(loaded.questoes)
        ? loaded.questoes
        : (Array.isArray(loaded.questoesRecords) ? loaded.questoesRecords : []);

      rawQuestoes.forEach(q => {
        mergedList.push({
          id: q.id || this.generateId('qst'),
          data: q.data || this.getTodayISO(),
          materia: q.materia || 'Geral',
          tipo: q.tipo || 'Resolução de Questões',
          assunto: q.assunto || '',
          total: Number(q.total) || 0,
          acertos: Number(q.acertos) || 0,
          anotacao: q.anotacao || '',
          gargaloId: q.gargaloId || null,
          importId: q.importId || q.importBatchId || null
        });
      });

      if (Array.isArray(loaded.estudos)) {
        loaded.estudos.forEach(e => {
          const exists = mergedList.some(q => q.id === e.id || (e.questaoId && q.id === e.questaoId));
          if (!exists) {
            mergedList.push({
              id: e.id || this.generateId('est'),
              data: e.data || this.getTodayISO(),
              materia: e.materia || 'Geral',
              tipo: e.tipo || 'Estudo Teórico',
              assunto: e.assunto || '',
              total: Number(e.total) || 0,
              acertos: Number(e.acertos) || 0,
              anotacao: e.anotacao || '',
              gargaloId: e.gargaloId || null,
              importId: e.importId || e.importBatchId || null
            });
          }
        });
      }

      this.questoesRecords = mergedList;

      if (Array.isArray(loaded.gargalos)) {
        this.gargalos = loaded.gargalos;
      }

      if (Array.isArray(loaded.exams)) {
        this.exams = loaded.exams.map(ex => ({
          id: ex.id || this.generateId('exam'),
          title: ex.title || 'Prova',
          date: ex.date || this.getTodayISO(),
          score: ex.score !== undefined ? ex.score : '',
          maxScore: ex.maxScore !== undefined ? ex.maxScore : '100',
          weakPoints: ex.weakPoints || ''
        }));
      }

      if (Array.isArray(loaded.pinnedNotes)) {
        this.pinnedNotes = loaded.pinnedNotes.map(n => {
          if (typeof n === 'string') {
            return { id: this.generateId('note'), type: 'text', title: 'Anotação', text: n, items: [] };
          }
          return n;
        });
      }

      if (Array.isArray(loaded.flashcardsCE)) {
        this.flashcardsCE = loaded.flashcardsCE;
      }
      if (loaded.ceDashboardCards !== undefined) {
        this.ceDashboardCards = loaded.ceDashboardCards;
      }

      if (loaded.studyCycle && typeof loaded.studyCycle === 'object') {
        const safeManualDays = Array.isArray(loaded.studyCycle.manualDays) && loaded.studyCycle.manualDays.length > 0
          ? loaded.studyCycle.manualDays.map(d => Array.isArray(d) ? [...d] : [])
          : [[]];
        this.studyCycle = {
          ...this.studyCycle,
          ...loaded.studyCycle,
          mode: loaded.studyCycle.mode === 'manual' ? 'manual' : 'auto',
          selectedMaterias: Array.isArray(loaded.studyCycle.selectedMaterias) ? loaded.studyCycle.selectedMaterias : [],
          customIntervals: loaded.studyCycle.customIntervals && typeof loaded.studyCycle.customIntervals === 'object' ? loaded.studyCycle.customIntervals : {},
          difficultMaterias: Array.isArray(loaded.studyCycle.difficultMaterias) ? loaded.studyCycle.difficultMaterias : [],
          manualDays: safeManualDays,
          dailyPlanByDate: loaded.studyCycle.dailyPlanByDate && typeof loaded.studyCycle.dailyPlanByDate === 'object' ? loaded.studyCycle.dailyPlanByDate : {}
        };
      }

      if (loaded.cycleOffScheduleAlert && typeof loaded.cycleOffScheduleAlert === 'object') {
        this.cycleOffScheduleAlert = {
          ...this.cycleOffScheduleAlert,
          ...loaded.cycleOffScheduleAlert
        };
      }
    },

    buildStoragePayload() {
      return {
        themeMode: this.themeMode,
        studyCycle: this.studyCycle,
        cycleOffScheduleAlert: this.cycleOffScheduleAlert,
        materias: this.materias,
        questoes: this.questoesRecords,
        questoesRecords: this.questoesRecords,
        estudos: this.questoesRecords,
        gargalos: this.gargalos,
        flashcardsCE: this.flashcardsCE,
        ceDashboardCards: this.ceDashboardCards,
        pinnedNotes: this.pinnedNotes,
        exams: this.exams,
        updatedAt: new Date().toISOString()
      };
    },

    // ==================== PERSISTÊNCIA LOCAL E SUPABASE (dadosauditor / dados_auditor) ====================
    loadLocalData() {
      try {
        const raw = localStorage.getItem(LOCAL_KEY) || localStorage.getItem('af_study_data_v6');
        if (raw) {
          const parsed = JSON.parse(raw);
          this.normalizeLoadedPayload(parsed);
        } else {
          this.materias = JSON.parse(JSON.stringify(DEFAULT_MATERIAS));
        }
      } catch (e) {
        console.error('Erro ao ler dados locais:', e);
        this.materias = JSON.parse(JSON.stringify(DEFAULT_MATERIAS));
      }
    },

    async saveAll() {
      const payload = this.buildStoragePayload();

      try {
        localStorage.setItem(LOCAL_KEY, JSON.stringify(payload));
      } catch (e) {
        console.error('Erro ao salvar no localStorage:', e);
      }

      await this.saveToSupabase(payload);
    },

    async saveToSupabase(payload) {
      if (!supabaseClient || !this.userSession) return;

      this.syncing = true;
      try {
        const { error } = await supabaseClient
          .from('dadosauditor')
          .upsert({ id: ROW_ID, conteudo: payload });

        if (error) throw error;
        this.lastSync = new Date();
      } catch (e) {
        console.warn('Falha na sincronização com nuvem:', e);
        this.lastSync = null;
      } finally {
        this.syncing = false;
      }
    },

    async loadFromSupabase() {
      if (!supabaseClient) return;
      this.syncing = true;
      try {
        const { data, error } = await supabaseClient
          .from('dadosauditor')
          .select('conteudo')
          .eq('id', ROW_ID)
          .single();

        if (error) throw error;

        if (data && data.conteudo) {
          const remote = typeof data.conteudo === 'string' ? JSON.parse(data.conteudo) : data.conteudo;
          this.normalizeLoadedPayload(remote);
          localStorage.setItem(LOCAL_KEY, JSON.stringify(this.buildStoragePayload()));
          this.lastSync = new Date();
          this.evaluateCycleAlertStatus();
        }
      } catch (e) {
        console.warn('Erro ao carregar do Supabase:', e);
        this.lastSync = null;
      } finally {
        this.syncing = false;
        this.refreshIcons();
      }
    },

    async backgroundSync() {
      if (!supabaseClient || this.syncing) return;
      try {
        const { data, error } = await supabaseClient
          .from('dadosauditor')
          .select('conteudo')
          .eq('id', ROW_ID)
          .single();

        if (!error && data && data.conteudo) {
          const remote = typeof data.conteudo === 'string' ? JSON.parse(data.conteudo) : data.conteudo;
          const currentLocal = localStorage.getItem(LOCAL_KEY);
          const remoteStr = JSON.stringify(remote);

          if (currentLocal !== remoteStr && Array.isArray(remote.materias) && remote.materias.length > 0) {
            this.normalizeLoadedPayload(remote);
            localStorage.setItem(LOCAL_KEY, JSON.stringify(this.buildStoragePayload()));
            this.lastSync = new Date();
            this.refreshIcons();
          }
        }
      } catch (e) {}
    },

    // ==================== TEMA E NAVEGAÇÃO ====================
    applyTheme() {
      const html = document.documentElement;
      if (this.themeMode === 'dark') {
        html.classList.add('dark');
      } else {
        this.themeMode = 'light';
        html.classList.remove('dark');
      }
      localStorage.setItem(THEME_KEY, this.themeMode);
      this.refreshIcons();
    },

    toggleTheme() {
      this.themeMode = this.themeMode === 'dark' ? 'light' : 'dark';
      this.applyTheme();
      if (this.isLoaded) this.saveAll();
      if (this.showDetailedStatsModal) {
        this.updateStatsCharts();
      }
    },

    setActiveTab(tabId) {
      if (tabId === 'estudos') tabId = 'questoes';
      if (!['dashboard', 'materias', 'questoes', 'gargalos'].includes(tabId)) {
        tabId = 'dashboard';
      }
      this.activeTab = tabId;
      localStorage.setItem(TAB_KEY, tabId);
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

    normalizeMateriaName(str) {
      if (!str) return '';
      let s = String(str)
        .toUpperCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[.,]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      if (s.includes('CONT') && (s.includes('PUB') || s.includes('PUP'))) {
        return 'CONT PUBLICA';
      }
      return s;
    },

    isSameMateria(matNome, qMateria) {
      if (!matNome || !qMateria) return false;
      const targetNorm = this.normalizeMateriaName(matNome);
      const qNorm = this.normalizeMateriaName(qMateria);
      return qNorm === targetNorm || qNorm.includes(targetNorm) || targetNorm.includes(qNorm);
    },

    getMateriaColor(matName) {
      const found = this.materias.find(m => this.isSameMateria(m.nome, matName));
      return found?.cor || '#6366f1';
    },

    getCustomProgressBarBg(pct) {
      const val = Number(pct) || 0;
      if (val >= 75) return 'bg-emerald-500';
      if (val >= 45) return 'bg-amber-500';
      return 'bg-rose-500';
    },

    getCustomProgressBarText(pct) {
      const val = Number(pct) || 0;
      if (val >= 75) return 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/25';
      if (val >= 45) return 'text-amber-400 bg-amber-500/10 border border-amber-500/25';
      return 'text-rose-400 bg-rose-500/10 border border-rose-500/25';
    },

    // ==================== BUSCA RÁPIDA ====================
    onQuickSearchInput() {
      this.materiaSearchQuery = this.quickSearchQuery;
      this.refreshIcons();
    },

    clearQuickSearch() {
      this.quickSearchQuery = '';
      this.materiaSearchQuery = '';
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
        .filter(r => this.isSameMateria(mat.nome, r.materia))
        .reduce((acc, r) => acc + (Number(r.total) || 0), 0);
    },

    calcMatAccuracy(mat) {
      const recs = this.questoesRecords.filter(r => this.isSameMateria(mat.nome, r.materia));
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
      const weeks = (days / 7).toFixed(1);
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
      return Math.round(((Number(exam.score) / Number(exam.maxScore)) * 100) * 10) / 10;
    },

    openAddExamModal() {
      this.editingExamId = null;
      this.modalExamTitle = '';
      this.modalExamDate = this.getTodayISO();
      this.modalExamScore = '';
      this.modalExamMaxScore = '100';
      this.modalExamWeakPoints = '';
      this.showExamModal = true;
      this.refreshIcons();
    },

    openEditExamModal(exam) {
      this.editingExamId = exam.id;
      this.modalExamTitle = exam.title || '';
      this.modalExamDate = exam.date || '';
      this.modalExamScore = exam.score ?? '';
      this.modalExamMaxScore = exam.maxScore ?? '100';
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
            maxScore: this.modalExamMaxScore || '100',
            weakPoints: this.modalExamWeakPoints
          };
        }
      } else {
        this.exams.push({
          id: this.generateId('exam'),
          title: this.modalExamTitle.trim(),
          date: this.modalExamDate,
          score: this.modalExamScore,
          maxScore: this.modalExamMaxScore || '100',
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
      const q = (this.quickSearchQuery || this.materiaSearchQuery || '').trim().toLowerCase();
      if (!q) return this.materias;
      return this.materias.filter(m =>
        m.nome.toLowerCase().includes(q) ||
        (m.topicos || []).some(t => t.nome.toLowerCase().includes(q))
      );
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
          const oldName = mat.nome;
          mat.nome = nome;
          mat.cor = this.modalMateriaCor;
          this.questoesRecords.forEach(q => { if (q.materia === oldName) q.materia = nome; });
          this.gargalos.forEach(g => { if (g.materia === oldName) g.materia = nome; });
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
          status: 'estudar',
          prioridade: 'media',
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
      const order = ['estudar', 'estudando', 'concluido'];
      const current = topic.status === 'pendente' ? 'estudar' : (topic.status || 'estudar');
      const idx = order.indexOf(current);
      topic.status = order[(idx + 1) % order.length];
      this.saveAll();
    },

    getStatusLabel(status) {
      if (status === 'estudando' || status === 'andamento' || status === 'revisao') return '🟡 Estudando';
      if (status === 'concluido') return '🟢 Concluído';
      return '⚪ Estudar';
    },

    getStatusBadgeClass(status) {
      if (status === 'estudando' || status === 'andamento' || status === 'revisao') {
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      }
      if (status === 'concluido') {
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      }
      return 'bg-slate-800 text-slate-300 border-slate-700';
    },

    cyclePriority(topic) {
      const order = ['alta', 'media', 'baixa'];
      const current = topic.prioridade === 'normal' ? 'media' : (topic.prioridade || 'media');
      const idx = order.indexOf(current);
      topic.prioridade = order[(idx + 1) % order.length];
      this.saveAll();
    },

    getPriorityLabel(prio) {
      if (prio === 'alta') return '🔥 Alta';
      if (prio === 'baixa') return '🔹 Baixa';
      return '⚖️ Média';
    },

    getPriorityBadgeClass(prio) {
      if (prio === 'alta') return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      if (prio === 'baixa') return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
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
        status: 'estudar',
        prioridade: 'media',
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
      const safeManualDays = Array.isArray(this.studyCycle.manualDays) && this.studyCycle.manualDays.length > 0
        ? this.studyCycle.manualDays.map(d => Array.isArray(d) ? [...d] : [])
        : [[]];

      this.draftCycle = JSON.parse(JSON.stringify({
        enabled: this.studyCycle.enabled,
        mode: this.studyCycle.mode === 'manual' ? 'manual' : 'auto',
        startDate: this.studyCycle.startDate || this.getTodayISO(),
        microcycleDays: this.studyCycle.microcycleDays || 7,
        maxSubjectsPerDay: this.studyCycle.maxSubjectsPerDay || 3,
        defaultIntervalDays: this.studyCycle.defaultIntervalDays || 7,
        endDate: this.studyCycle.endDate || '',
        selectedMaterias: Array.isArray(this.studyCycle.selectedMaterias) ? this.studyCycle.selectedMaterias : [],
        customIntervals: this.studyCycle.customIntervals || {},
        difficultMaterias: Array.isArray(this.studyCycle.difficultMaterias) ? this.studyCycle.difficultMaterias : [],
        manualDays: safeManualDays,
        dailyPlanByDate: {}
      }));
      this.showStudyCycleModal = true;
      this.refreshIcons();
    },

    openManualCycleBuilderModal() {
      if (!Array.isArray(this.draftCycle.manualDays) || this.draftCycle.manualDays.length === 0) {
        this.draftCycle.manualDays = [[]];
      }
      this.showManualCycleModal = true;
      this.refreshIcons();
    },

    addManualCycleDay() {
      if (!Array.isArray(this.draftCycle.manualDays)) {
        this.draftCycle.manualDays = [];
      }
      this.draftCycle.manualDays.push([]);
      this.refreshIcons();
    },

    removeManualCycleDay(dayIdx) {
      if (!Array.isArray(this.draftCycle.manualDays) || this.draftCycle.manualDays.length <= 1) return;
      this.draftCycle.manualDays.splice(dayIdx, 1);
      this.refreshIcons();
    },

    addMateriaToManualDay(dayIdx, matName) {
      if (!matName || !Array.isArray(this.draftCycle.manualDays)) return;
      const dayList = this.draftCycle.manualDays[dayIdx];
      if (!Array.isArray(dayList)) return;
      const maxPerDay = Math.max(1, Number(this.draftCycle.maxSubjectsPerDay) || 3);
      if (dayList.length >= maxPerDay) return;
      if (!dayList.includes(matName)) {
        dayList.push(matName);
      }
      this.refreshIcons();
    },

    removeMateriaFromManualDay(dayIdx, matIdx) {
      if (!Array.isArray(this.draftCycle.manualDays)) return;
      const dayList = this.draftCycle.manualDays[dayIdx];
      if (!Array.isArray(dayList)) return;
      dayList.splice(matIdx, 1);
      this.refreshIcons();
    },

    isDraftDifficultMateria(matName) {
      return Array.isArray(this.draftCycle.difficultMaterias) && this.draftCycle.difficultMaterias.includes(matName);
    },

    toggleDraftDifficultMateria(matName) {
      if (!Array.isArray(this.draftCycle.difficultMaterias)) {
        this.draftCycle.difficultMaterias = [];
      }
      const idx = this.draftCycle.difficultMaterias.indexOf(matName);
      if (idx === -1) {
        this.draftCycle.difficultMaterias.push(matName);
      } else {
        this.draftCycle.difficultMaterias.splice(idx, 1);
      }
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
      this.refreshIcons();
    },

    toggleCycleMateria(matName) {
      const idx = this.draftCycle.selectedMaterias.indexOf(matName);
      if (idx === -1) {
        this.draftCycle.selectedMaterias.push(matName);
      } else {
        this.draftCycle.selectedMaterias.splice(idx, 1);
        if (Array.isArray(this.draftCycle.manualDays)) {
          this.draftCycle.manualDays = this.draftCycle.manualDays.map(dayList =>
            Array.isArray(dayList) ? dayList.filter(m => m !== matName) : []
          );
        }
      }
      this.refreshIcons();
    },

    setCustomCycleInterval(matName, val) {
      const num = Math.max(1, parseInt(val, 10) || 1);
      this.draftCycle.customIntervals[matName] = num;
    },

    clearStudyCycle() {
      this.draftCycle.enabled = false;
      this.draftCycle.mode = 'auto';
      this.draftCycle.selectedMaterias = [];
      this.draftCycle.customIntervals = {};
      this.draftCycle.difficultMaterias = [];
      this.draftCycle.manualDays = [[]];
      this.draftCycle.endDate = '';
      this.draftCycle.dailyPlanByDate = {};
      this.saveStudyCycleModal();
    },

    saveStudyCycleModal() {
      this.studyCycle = JSON.parse(JSON.stringify(this.draftCycle));
      this.showStudyCycleModal = false;
      this.showManualCycleModal = false;
      this.evaluateCycleAlertStatus();
      this.saveAll();
      this.refreshIcons();
    },

    getSubjectCycleInterval(matName) {
      return Math.max(1, Number(this.studyCycle.customIntervals?.[matName]) || Number(this.studyCycle.defaultIntervalDays) || 7);
    },

    isDifficultSubject(matName) {
      return Array.isArray(this.studyCycle.difficultMaterias) &&
        this.studyCycle.difficultMaterias.some(d => this.isSameMateria(d, matName));
    },

    isCycleExpired() {
      if (!this.studyCycle.endDate) return false;
      return this.getTodayISO() > this.studyCycle.endDate;
    },

    getLastStudiedDateBefore(matName, targetDateISO) {
      const dates = this.questoesRecords
        .filter(r => this.isSameMateria(matName, r.materia) && r.data && r.data < targetDateISO)
        .map(r => r.data)
        .sort();
      return dates.length ? dates[dates.length - 1] : null;
    },

    isMateriaStudiedOnDate(matName, dateISO) {
      return this.questoesRecords.some(r => this.isSameMateria(matName, r.materia) && r.data === dateISO);
    },

    isSubjectAnticipatedOnDate(matName, dateISO) {
      const today = this.getTodayISO();
      if (dateISO <= today) return false;
      return this.isMateriaStudiedOnDate(matName, today);
    },

    /**
     * Seleciona até maxPerDay matérias a partir de uma lista ordenada `candidates`,
     * evitando colocar mais de 1 matéria difícil no mesmo dia, exceto quando for
     * o mínimo inevitável para não exceder o microciclo (ou quando restam apenas
     * difíceis e há vagas no dia).
     */
    pickSubjectsRespectingDifficulty(candidates, maxPerDay, alreadyChosen = []) {
      const chosen = [...alreadyChosen];
      const remainingSlots = () => Math.max(0, maxPerDay - chosen.length);
      if (remainingSlots() === 0) return chosen;

      const isDiff = (name) => this.isDifficultSubject(name);
      const countDiff = (arr) => arr.filter(isDiff).length;

      const easyPool = candidates.filter(m => !isDiff(m) && !chosen.includes(m));
      const hardPool = candidates.filter(m => isDiff(m) && !chosen.includes(m));

      // Se ainda não há nenhuma matéria difícil no dia, podemos incluir no máximo 1 difícil
      // (a menos que não haja nenhuma fácil disponível e seja o mínimo inevitável)
      if (countDiff(chosen) === 0) {
        if (easyPool.length > 0) {
          chosen.push(easyPool.shift());
        } else if (hardPool.length > 0 && remainingSlots() > 0) {
          // Mínimo inevitável: só há matérias difíceis disponíveis
          chosen.push(hardPool.shift());
        }
      }

      // Preencher vagas restantes preferencialmente com matérias não difíceis
      while (remainingSlots() > 0 && easyPool.length > 0) {
        chosen.push(easyPool.shift());
      }

      // Caso ainda sobrem vagas e só existam matérias difíceis na fila (mínimo inevitável),
      // preenche com difíceis para não desperdiçar o microciclo
      while (remainingSlots() > 0 && hardPool.length > 0) {
        chosen.push(hardPool.shift());
      }

      return chosen;
    },

    getScheduleCacheFingerprint() {
      const sc = this.studyCycle || {};
      const lastRec = this.questoesRecords && this.questoesRecords.length > 0
        ? this.questoesRecords[0]
        : null;
      const recSig = `${this.questoesRecords?.length || 0}:${lastRec?.id || ''}:${lastRec?.data || ''}:${lastRec?.materia || ''}`;
      return [
        sc.enabled ? 1 : 0,
        sc.mode || 'auto',
        sc.startDate || '',
        sc.microcycleDays || 7,
        sc.maxSubjectsPerDay || 3,
        sc.defaultIntervalDays || 7,
        sc.endDate || '',
        JSON.stringify(sc.selectedMaterias || []),
        JSON.stringify(sc.customIntervals || {}),
        JSON.stringify(sc.difficultMaterias || []),
        JSON.stringify(sc.manualDays || []),
        recSig
      ].join('|');
    },

    buildMicrocycleScheduleMap() {
      const fp = this.getScheduleCacheFingerprint();
      if (this._scheduleCacheMap && this._scheduleCacheKey === fp) {
        return this._scheduleCacheMap;
      }

      const map = {};
      if (!this.studyCycle.enabled || !Array.isArray(this.studyCycle.selectedMaterias) || this.studyCycle.selectedMaterias.length === 0) {
        this._scheduleCacheKey = fp;
        this._scheduleCacheMap = map;
        return map;
      }

      const today = this.getTodayISO();
      const totalDays = Math.max(1, Number(this.studyCycle.microcycleDays) || 7);
      const maxPerDay = Math.max(1, Number(this.studyCycle.maxSubjectsPerDay) || 3);
      const mode = this.studyCycle.mode === 'manual' ? 'manual' : 'auto';

      // Modo Manual: repete a sequência base de dias até o fim do microciclo / prazo final
      if (mode === 'manual') {
        const rawDays = Array.isArray(this.studyCycle.manualDays) && this.studyCycle.manualDays.length > 0
          ? this.studyCycle.manualDays
          : [[]];
        const cycleLen = rawDays.length;

        for (let offset = 0; offset < totalDays; offset++) {
          const dateISO = this.addDaysISO(today, offset);
          if (this.studyCycle.endDate && dateISO > this.studyCycle.endDate) {
            map[dateISO] = [];
            continue;
          }

          const templateDay = rawDays[offset % cycleLen] || [];
          const validDaySubjects = templateDay
            .filter(mName => this.studyCycle.selectedMaterias.includes(mName))
            .slice(0, maxPerDay);

          map[dateISO] = validDaySubjects;
        }
        this._scheduleCacheKey = fp;
        this._scheduleCacheMap = map;
        return map;
      }

      // Modo Automático: inspeciona a última ocorrência real de cada matéria anterior ao dia,
      // seleciona as que atingiram seu intervalo e prioriza as mais antigas primeiro,
      // evitando juntar difíceis (permitindo o mínimo inevitável se necessário).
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

        const alreadyStudiedToday = this.studyCycle.selectedMaterias.filter(m => this.isMateriaStudiedOnDate(m, dateISO));

        const eligible = [];
        for (const mName of this.studyCycle.selectedMaterias) {
          if (alreadyStudiedToday.includes(mName)) continue;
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

        // Mais antigas primeiro (maior dias sem estudar; em empate, data mais antiga)
        eligible.sort((a, b) => {
          if (b.daysSince !== a.daysSince) return b.daysSince - a.daysSince;
          return a.lastDate.localeCompare(b.lastDate);
        });

        const orderedCandidates = eligible.map(e => e.nome);
        const chosen = this.pickSubjectsRespectingDifficulty(orderedCandidates, maxPerDay, alreadyStudiedToday);

        for (const mName of chosen) {
          lastOccurrence[mName] = dateISO;
        }

        map[dateISO] = chosen;
      }

      this._scheduleCacheKey = fp;
      this._scheduleCacheMap = map;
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
          isDifficult: this.isDifficultSubject(mName),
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
        const isPlanned = plannedToday.some(m => this.isSameMateria(m, newlyStudiedMateria));
        if (!isPlanned) {
          this.cycleOffScheduleAlert = {
            active: true,
            studiedMateria: newlyStudiedMateria,
            date: today,
            targetDate: today
          };
        }
      } else if (this.cycleOffScheduleAlert.active && (this.cycleOffScheduleAlert.date || this.cycleOffScheduleAlert.targetDate) !== today) {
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

        const linkedGargalo = this.gargalos.find(g =>
          g.id === rec.gargaloId ||
          g.questaoId === rec.id ||
          (rec.anotacao && g.materia === rec.materia && g.descricao === rec.anotacao && g.dataCriacao === rec.data)
        );

        byMateria[mat].items.push({
          ...rec,
          gargaloId: linkedGargalo ? linkedGargalo.id : (rec.gargaloId || null),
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
      const pending = this.getSubjectsForDate(this.modalQuestaoData).filter(m => !this.isMateriaStudiedOnDate(m, this.modalQuestaoData));
      this.modalQuestaoMateria = pending[0] || this.materias[0]?.nome || '';
      this.modalQuestaoItens = [{
        assunto: '',
        total: '',
        acertos: '',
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
      const linkedGargalo = this.gargalos.find(g =>
        g.id === item.gargaloId ||
        g.questaoId === item.id ||
        (item.anotacao && g.materia === item.materia && g.descricao === item.anotacao && g.dataCriacao === item.data)
      );
      this.modalQuestaoItens = [{
        assunto: item.assunto || '',
        total: item.total || '',
        acertos: item.acertos || '',
        anotacao: item.anotacao || '',
        isGargalo: !!linkedGargalo
      }];
      this.showQuestaoModal = true;
      this.refreshIcons();
    },

    addQuestaoModalItem() {
      this.modalQuestaoItens.push({
        assunto: '',
        total: '',
        acertos: '',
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
            this.gargalos.unshift({
              id: gargaloId,
              questaoId: prev.id,
              materia: this.modalQuestaoMateria,
              titulo: it.assunto.trim() ? `Revisão: ${it.assunto.trim()}` : `Dúvida em ${this.modalQuestaoMateria}`,
              descricao: it.anotacao.trim() || 'Marcado como gargalo no registro de estudos.',
              dataCriacao: this.modalQuestaoData,
              resolvido: false,
              dataConclusao: null,
              dataResolucao: null
            });
          } else if (!it.isGargalo && gargaloId) {
            this.gargalos = this.gargalos.filter(g => g.id !== gargaloId && g.questaoId !== prev.id);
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
          const newQId = this.generateId('qst');
          let gargaloId = null;
          if (it.isGargalo) {
            gargaloId = this.generateId('gar');
            this.gargalos.unshift({
              id: gargaloId,
              questaoId: newQId,
              materia: this.modalQuestaoMateria,
              titulo: it.assunto.trim() ? `Revisão: ${it.assunto.trim()}` : `Dúvida em ${this.modalQuestaoMateria}`,
              descricao: it.anotacao.trim() || 'Marcado como gargalo no registro de estudos.',
              dataCriacao: this.modalQuestaoData,
              resolvido: false,
              dataConclusao: null,
              dataResolucao: null
            });
          }

          this.questoesRecords.unshift({
            id: newQId,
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
      this.gargalos = this.gargalos.filter(g => g.questaoId !== id);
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

            this.questoesRecords.unshift({
              id: this.generateId('qst'),
              importId: batchId,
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
      this.questoesRecords = this.questoesRecords.filter(r => r.importId !== this.lastImportId && r.importBatchId !== this.lastImportId);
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
      return this.gargalos.filter(g => !g.resolvido && (g.materia || 'Geral') === this.selectedPopupBottleneckMateria);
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
        const resDate = g.dataConclusao || g.dataResolucao || g.dataCriacao || this.getTodayISO();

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
      this.gargalos.unshift({
        id: this.generateId('gar'),
        materia: this.modalGargaloMateria || 'Geral',
        titulo: this.modalGargaloTitulo.trim(),
        descricao: this.modalGargaloDesc.trim(),
        dataCriacao: this.getTodayISO(),
        resolvido: false,
        dataConclusao: null,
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
        const dt = this.modalResolveData || this.getTodayISO();
        g.resolvido = true;
        g.dataConclusao = dt;
        g.dataResolucao = dt;
        this.saveAll();
      }
      this.showResolveGargaloModal = false;
      this.refreshIcons();
    },

    resolveBottleneckFromCard(id) {
      const g = this.gargalos.find(item => item.id === id);
      if (g) {
        const dt = this.getTodayISO();
        g.resolvido = true;
        g.dataConclusao = dt;
        g.dataResolucao = dt;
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
        recs = recs.filter(r => this.isSameMateria(this.statsSelectedMateria, r.materia));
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

window.appData = appData;
