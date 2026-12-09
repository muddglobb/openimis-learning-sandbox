// ============================================================================
// Workspace UI Controller (Fase 2 — Pure Presentation & Navigation Shell)
// ----------------------------------------------------------------------------
// Mengelola:
//   1. Empat Environment (Learning Hub, Simulasi Kesehatan, Operasional
//      Asuransi, Studio Developer) + Context Breadcrumb.
//   2. Navigasi Kontekstual (collapsible sidebar groups + mobile drawer).
//   3. Sinkronisasi status koneksi & akun nyata pada Learning Hub (tanpa data
//      fiktif).
//   4. Interactive Stepper & Context Strip untuk Alur Rumah Sakit (5 tahap),
//      Mobile JKN (8 tahap), dan P-Care FKTP (9 tahap) melalui MutationObserver
//      tanpa mengubah logic modul simulasi, API, maupun backend.
// ============================================================================
const WorkspaceUI = (function () {
  /** Pemetaan setiap tab ke environment, label, dan default landing tab-nya. */
  const ENVIRONMENTS = {
    hub: {
      key: 'hub',
      label: 'Learning Hub',
      defaultTab: 'learning-hub',
      tabs: ['learning-hub']
    },
    journeys: {
      key: 'journeys',
      label: 'Simulasi Kesehatan',
      defaultTab: 'simulation',
      tabs: ['simulation', 'mobile-jkn', 'pcare', 'architecture']
    },
    operations: {
      key: 'operations',
      label: 'Operasional Asuransi',
      defaultTab: 'claims',
      tabs: [
        'patients', 'families', 'medical', 'pricelist', 'facilities',
        'claims', 'policies', 'finance', 'anomaly', 'tickets'
      ]
    },
    studio: {
      key: 'studio',
      label: 'Studio Developer',
      defaultTab: 'api-explorer',
      tabs: ['api-explorer', 'api-catalog', 'fhir', 'docs']
    }
  };

  /** Metadata breadcrumb untuk seluruh 19 tampilan (1 Learning Hub + 18 modul). */
  const TAB_META = {
    'learning-hub': { label: 'Beranda Belajar', env: 'hub' },
    simulation:     { label: 'Alur Rumah Sakit (E2E)', env: 'journeys' },
    'mobile-jkn':   { label: 'Mobile JKN', env: 'journeys' },
    pcare:          { label: 'P-Care (FKTP)', env: 'journeys' },
    architecture:   { label: 'Peta Konsep', env: 'journeys' },
    patients:       { label: 'Pasien & Peserta', env: 'operations' },
    families:       { label: 'Keluarga (KK)', env: 'operations' },
    medical:        { label: 'Katalog Medis', env: 'operations' },
    pricelist:      { label: 'Pricelist', env: 'operations' },
    facilities:     { label: 'Faskes & Wilayah', env: 'operations' },
    claims:         { label: 'Klaim & Adjudikasi', env: 'operations' },
    policies:       { label: 'Produk & Polis', env: 'operations' },
    finance:        { label: 'Iuran & Premi', env: 'operations' },
    anomaly:        { label: 'Deteksi Anomali Klaim', env: 'operations' },
    tickets:        { label: 'Tiket & Aduan', env: 'operations' },
    'api-explorer': { label: 'GraphQL Playground', env: 'studio' },
    'api-catalog':  { label: 'Katalog API', env: 'studio' },
    fhir:           { label: 'HL7 FHIR R4', env: 'studio' },
    docs:           { label: 'Dokumentasi', env: 'studio' }
  };

  /** Metadata tahapan untuk Interactive Stepper (sinkron 1:1 dengan modul asli). */
  const SIM_STAGES = [
    { step: 1, short: 'Admisi & Polis', actor: 'Front Office', api: 'policyEligibilityByInsuree' },
    { step: 2, short: 'Diagnosa ICD-10', actor: 'Poli Rawat Jalan', api: 'diagnoses' },
    { step: 3, short: 'Tindakan & Obat', actor: 'Farmasi & Kasir', api: 'medicalServices · medicalItems' },
    { step: 4, short: 'Kirim Klaim', actor: 'Manajemen Klaim', api: 'createClaim (Status 2)' },
    { step: 5, short: 'Adjudikasi', actor: 'Penjamin', api: 'submitClaims → processClaims' }
  ];

  const JKN_STAGES = [
    { step: 1, short: 'Login', api: 'insurees(chfId:)' },
    { step: 2, short: 'Status', api: 'policyEligibilityByInsuree' },
    { step: 3, short: 'Manfaat', api: 'policiesByInsuree' },
    { step: 4, short: 'Iuran', api: 'premiums' },
    { step: 5, short: 'FKTP', api: 'updateInsuree' },
    { step: 6, short: 'Antrean', api: 'Simulasi Lokal UI' },
    { step: 7, short: 'Riwayat', api: 'claims' },
    { step: 8, short: 'Pengaduan', api: 'createTicket' }
  ];

  const PCARE_STAGES = [
    { step: 1, short: 'Login FKTP', phase: 'Admisi', api: 'healthFacilities' },
    { step: 2, short: 'Cari Peserta', phase: 'Admisi', api: 'insurees' },
    { step: 3, short: 'Eligibilitas', phase: 'Admisi', api: 'policyEligibilityByInsuree' },
    { step: 4, short: 'Kunjungan', phase: 'Pelayanan', api: 'createClaim' },
    { step: 5, short: 'Tindakan', phase: 'Pelayanan', api: 'updateClaim' },
    { step: 6, short: 'Resep Obat', phase: 'Pelayanan', api: 'updateClaim' },
    { step: 7, short: 'Rujukan RS', phase: 'Rujukan & Klaim', api: 'updateClaim' },
    { step: 8, short: 'Kirim & Proses', phase: 'Rujukan & Klaim', api: 'submitClaims / processClaims' },
    { step: 9, short: 'Ringkasan', phase: 'Rujukan & Klaim', api: 'Rekap Pemetaan' }
  ];

  let initialized = false;
  let lastHealth = null;

  /**
   * Mengembalikan metadata environment untuk sebuah nama tab.
   * @param {string} tabName - Nilai atribut data-tab.
   * @returns {{ label: string, env: string }}
   */
  function resolveTabMeta(tabName) {
    return TAB_META[tabName] || { label: String(tabName || 'Beranda'), env: 'hub' };
  }

  /**
   * Berpindah langsung ke tab default dari salah satu 4 environment utama.
   * @param {string} envKey - 'hub' | 'journeys' | 'operations' | 'studio'
   * @returns {void}
   */
  function switchEnvironment(envKey) {
    try {
      const env = ENVIRONMENTS[envKey];
      if (!env) {
        console.warn('[WorkspaceUI] Environment tidak dikenal:', envKey);
        return;
      }
      if (window.AppRouter && typeof window.AppRouter.navigate === 'function') {
        window.AppRouter.navigate(env.defaultTab);
      }
    } catch (err) {
      console.error('[WorkspaceUI] Gagal berpindah environment:', err.message);
    }
  }

  /**
   * Menyinkronkan tombol switcher environment, breadcrumb konteks, dan grup
   * sidebar yang aktif setiap kali AppRouter.navigate() dipanggil.
   * @param {string} tabName - Nama tab aktif.
   * @returns {void}
   */
  function onNavigate(tabName) {
    try {
      const meta = resolveTabMeta(tabName);
      const env = ENVIRONMENTS[meta.env] || ENVIRONMENTS.hub;

      // 1. Sorot tombol environment di top bar
      document.querySelectorAll('.env-pill').forEach(btn => {
        const isCurrent = btn.getAttribute('data-env') === env.key;
        btn.classList.toggle('active', isCurrent);
        btn.setAttribute('aria-current', isCurrent ? 'page' : 'false');
      });

      // 2. Perluas grup sidebar yang menaungi tab aktif secara otomatis
      if (env.key !== 'hub') {
        setGroupOpen(env.key, true);
      }

      // 3. Perbarui context breadcrumb di atas <main>
      const bar = document.getElementById('workspace-context-bar');
      const envEl = document.getElementById('context-env-label');
      const pageEl = document.getElementById('context-page-label');
      if (bar) {
        bar.classList.toggle('hidden', tabName === 'learning-hub');
      }
      if (envEl) envEl.textContent = env.label;
      if (pageEl) pageEl.textContent = meta.label;

      // 4. Tutup mobile drawer setelah memilih tab
      closeMobileNav();

      // 5. Sinkronisasi stepper saat membuka simulasi
      if (tabName === 'simulation') syncSimStepper();
      else if (tabName === 'mobile-jkn') syncJknStepper();
      else if (tabName === 'pcare') syncPcareStepper();
      else if (tabName === 'learning-hub') syncStatus();
    } catch (err) {
      console.error('[WorkspaceUI] Gagal sinkronisasi navigasi:', err.message);
    }
  }

  /**
   * Membuka atau menutup grup navigasi collapsible di sidebar.
   * @param {string} groupKey - 'journeys' | 'operations' | 'studio'
   * @param {boolean} [forceState] - Jika diisi, memaksa status buka/tutup.
   * @returns {void}
   */
  function setGroupOpen(groupKey, forceState) {
    try {
      const group = document.querySelector(`.nav-group[data-group="${groupKey}"]`);
      if (!group) return;
      const body = group.querySelector('.nav-group-body');
      const btn = group.querySelector('.nav-group-toggle');
      if (!body || !btn) return;

      const currentlyOpen = !body.classList.contains('hidden');
      const nextOpen = typeof forceState === 'boolean' ? forceState : !currentlyOpen;

      body.classList.toggle('hidden', !nextOpen);
      group.classList.toggle('is-open', nextOpen);
      btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    } catch (err) {
      console.error('[WorkspaceUI] Gagal toggle grup sidebar:', err.message);
    }
  }

  /**
   * Handler klik untuk collapsible group di sidebar.
   * @param {string} groupKey
   * @returns {void}
   */
  function toggleGroup(groupKey) {
    setGroupOpen(groupKey);
  }

  /**
   * Membuka atau menutup slide-over sidebar drawer pada layar kecil (< 1024px).
   * @returns {void}
   */
  function toggleMobileNav() {
    try {
      const sidebar = document.getElementById('workspace-sidebar');
      const backdrop = document.getElementById('mobile-nav-backdrop');
      if (!sidebar) return;
      const opening = !sidebar.classList.contains('mobile-open');
      sidebar.classList.toggle('mobile-open', opening);
      if (backdrop) backdrop.classList.toggle('hidden', !opening);
    } catch (err) {
      console.error('[WorkspaceUI] Gagal toggle mobile drawer:', err.message);
    }
  }

  /**
   * Menutup slide-over sidebar drawer mobile.
   * @returns {void}
   */
  function closeMobileNav() {
    const sidebar = document.getElementById('workspace-sidebar');
    const backdrop = document.getElementById('mobile-nav-backdrop');
    if (sidebar) sidebar.classList.remove('mobile-open');
    if (backdrop) backdrop.classList.add('hidden');
  }

  /**
   * Menyinkronkan status koneksi & akun nyata (tanpa angka fiktif) ke Learning Hub.
   * @param {object} [healthPayload] - Opsional payload hasil GET /api/health.
   * @returns {void}
   */
  function syncStatus(healthPayload) {
    try {
      if (healthPayload) lastHealth = healthPayload;

      const connEl = document.getElementById('hub-connection-status');
      const latencyEl = document.getElementById('hub-connection-detail');
      const userEl = document.getElementById('hub-active-user');

      if (connEl) {
        const headerText = (document.getElementById('health-text') || {}).innerText || 'Memeriksa...';
        const isOk = lastHealth
          ? lastHealth.openimis === 'connected'
          : /terhubung/i.test(headerText);
        const isDown = lastHealth
          ? lastHealth.openimis !== 'connected'
          : /terputus/i.test(headerText);

        if (isOk) {
          connEl.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200';
          connEl.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-500"></span><span>OpenIMIS Terhubung</span>';
        } else if (isDown) {
          connEl.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200';
          connEl.innerHTML = '<span class="w-2 h-2 rounded-full bg-red-500"></span><span>OpenIMIS Terputus</span>';
        } else {
          connEl.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200';
          connEl.innerHTML = '<span class="w-2 h-2 rounded-full bg-slate-400"></span><span>Memeriksa koneksi...</span>';
        }
      }

      if (latencyEl) {
        if (lastHealth && lastHealth.openimis === 'connected') {
          const parts = [];
          if (typeof lastHealth.latencyMs === 'number') parts.push(`Latensi ${lastHealth.latencyMs} ms`);
          parts.push(`GraphQL: ${lastHealth.graphql ? 'Aktif' : 'Nonaktif'}`);
          parts.push(`FHIR R4: ${lastHealth.fhir ? 'Aktif' : 'Nonaktif'}`);
          latencyEl.textContent = parts.join(' · ');
        } else if (lastHealth && lastHealth.openimis !== 'connected') {
          latencyEl.textContent = 'Pastikan container Docker openIMIS sedang berjalan.';
        } else {
          latencyEl.textContent = 'Menunggu pemeriksaan endpoint /api/health...';
        }
      }

      if (userEl && window.OpenIMISApi) {
        const u = window.OpenIMISApi.getCurrentUser();
        const label = u
          ? ((u.otherNames || u.lastName) ? `${u.otherNames || ''} ${u.lastName || ''}`.trim() : u.username)
          : 'Belum Login';
        userEl.textContent = label || 'Admin';
      }
    } catch (err) {
      console.error('[WorkspaceUI] Gagal sinkronisasi status Learning Hub:', err.message);
    }
  }

  // --------------------------------------------------------------------------
  // Interactive Steppers (Pure UI Sync via DOM State + MutationObserver)
  // --------------------------------------------------------------------------

  /**
   * Mendeteksi langkah aktif dari sekumpulan kartu tahap berpola id prefix.
   * @param {string} prefix - 'sim-step-' | 'jkn-step-' | 'pcare-step-'
   * @param {string} bodyPrefix - 'sim-content-' | 'jkn-body-' | 'pcare-body-'
   * @param {number} total - Jumlah total tahap.
   * @returns {number} Nomor tahap aktif (1..total).
   */
  function detectActiveStep(prefix, bodyPrefix, total) {
    for (let i = 1; i <= total; i++) {
      const body = document.getElementById(`${bodyPrefix}${i}`);
      if (body && !body.classList.contains('hidden')) return i;
    }
    return 1;
  }

  /**
   * Menentukan status visual tahap ('done' | 'active' | 'upcoming').
   * @param {number} stepNum
   * @param {number} activeStep
   * @returns {'done'|'active'|'upcoming'}
   */
  function stageState(stepNum, activeStep) {
    if (stepNum < activeStep) return 'done';
    if (stepNum === activeStep) return 'active';
    return 'upcoming';
  }

  /** Menyinkronkan Interactive Stepper & Context Actor Bar untuk Alur RS (5 Tahap). */
  function syncSimStepper() {
    try {
      const container = document.getElementById('sim-stepper');
      const actorBar = document.getElementById('sim-actor-bar');
      if (!container) return;

      const active = detectActiveStep('sim-step-', 'sim-content-', SIM_STAGES.length);
      container.innerHTML = SIM_STAGES.map(s => {
        const st = stageState(s.step, active);
        const clickable = st !== 'upcoming';
        const marker = st === 'done' ? '✓' : String(s.step);
        return `<button type="button"
          class="ws-step-pill ws-step-${st}"
          ${clickable ? `onclick="WorkspaceUI.jumpSimStep(${s.step})"` : 'disabled'}
          title="${SandboxUtil.esc(s.actor)} · ${SandboxUtil.esc(s.api)}">
          <span class="ws-step-num">${marker}</span>
          <span class="ws-step-meta">
            <span class="ws-step-title">${SandboxUtil.esc(s.short)}</span>
            <span class="ws-step-sub">${SandboxUtil.esc(s.actor)}</span>
          </span>
        </button>`;
      }).join('');

      if (actorBar) {
        const cur = SIM_STAGES[active - 1] || SIM_STAGES[0];
        actorBar.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-md font-semibold bg-sky-50 text-sky-800 border border-sky-200">Tahap ${cur.step} / ${SIM_STAGES.length}</span>
              <span class="font-semibold text-slate-800">Unit Aktif: ${SandboxUtil.esc(cur.actor)}</span>
            </div>
            <div class="flex items-center gap-2 text-[10.5px] text-slate-500">
              <span>API: <code class="font-mono text-slate-700">${SandboxUtil.esc(cur.api)}</code></span>
              <button type="button" onclick="HospitalSimulation.reset()" class="px-2 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-semibold">Reset</button>
            </div>
          </div>`;
      }
    } catch (err) {
      console.error('[WorkspaceUI] Gagal sinkronisasi stepper RS:', err.message);
    }
  }

  /**
   * Pindah ke tahap Alur RS yang sudah dicapai (aman via HospitalSimulation.setStep).
   * @param {number} stepNum
   * @returns {void}
   */
  function jumpSimStep(stepNum) {
    if (window.HospitalSimulation && typeof window.HospitalSimulation.setStep === 'function') {
      window.HospitalSimulation.setStep(stepNum);
      syncSimStepper();
    }
  }

  /** Menyinkronkan Interactive Stepper 8 Tahap untuk Mobile JKN. */
  function syncJknStepper() {
    try {
      const container = document.getElementById('jkn-stepper');
      const contextBar = document.getElementById('jkn-context-bar');
      if (!container) return;

      const active = detectActiveStep('jkn-step-', 'jkn-body-', JKN_STAGES.length);
      container.innerHTML = JKN_STAGES.map(s => {
        const st = stageState(s.step, active);
        const marker = st === 'done' ? '✓' : String(s.step);
        return `<button type="button"
          class="ws-step-pill ws-step-compact ws-step-${st}"
          ${st !== 'upcoming' ? `onclick="WorkspaceUI.jumpJknStep(${s.step})"` : 'disabled'}
          title="${SandboxUtil.esc(s.api)}">
          <span class="ws-step-num">${marker}</span>
          <span class="ws-step-title">${SandboxUtil.esc(s.short)}</span>
        </button>`;
      }).join('');

      if (contextBar) {
        const cur = JKN_STAGES[active - 1] || JKN_STAGES[0];
        const cardSelect = document.getElementById('jkn-card-input');
        const selectedLabel = cardSelect && cardSelect.selectedOptions && cardSelect.selectedOptions[0]
          ? cardSelect.selectedOptions[0].textContent.trim()
          : 'Pilih peserta pada Tahap 1';
        contextBar.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-md font-semibold bg-sky-50 text-sky-800 border border-sky-200">Tahap ${cur.step} / ${JKN_STAGES.length}</span>
              <span class="font-medium text-slate-700 truncate max-w-md">${SandboxUtil.esc(selectedLabel)}</span>
            </div>
            <span class="text-[10.5px] text-slate-500">Padanan: <code class="font-mono text-slate-700">${SandboxUtil.esc(cur.api)}</code></span>
          </div>`;
      }
    } catch (err) {
      console.error('[WorkspaceUI] Gagal sinkronisasi stepper Mobile JKN:', err.message);
    }
  }

  /**
   * Menavigasi ulang ke tahap Mobile JKN yang sudah dicapai untuk peninjauan.
   * @param {number} stepNum
   * @returns {void}
   */
  function jumpJknStep(stepNum) {
    try {
      for (let i = 1; i <= JKN_STAGES.length; i++) {
        const body = document.getElementById(`jkn-body-${i}`);
        if (body) body.classList.toggle('hidden', i !== stepNum);
      }
      syncJknStepper();
    } catch (err) {
      console.error('[WorkspaceUI] Gagal berpindah tahap Mobile JKN:', err.message);
    }
  }

  /** Menyinkronkan Interactive Stepper 9 Tahap (3 Fase) untuk P-Care FKTP. */
  function syncPcareStepper() {
    try {
      const container = document.getElementById('pcare-stepper');
      const contextBar = document.getElementById('pcare-context-bar');
      if (!container) return;

      const active = detectActiveStep('pcare-step-', 'pcare-body-', PCARE_STAGES.length);
      container.innerHTML = PCARE_STAGES.map(s => {
        const st = stageState(s.step, active);
        const marker = st === 'done' ? '✓' : String(s.step);
        return `<button type="button"
          class="ws-step-pill ws-step-compact ws-step-teal ws-step-${st}"
          ${st !== 'upcoming' ? `onclick="WorkspaceUI.jumpPcareStep(${s.step})"` : 'disabled'}
          title="${SandboxUtil.esc(s.phase)} · ${SandboxUtil.esc(s.api)}">
          <span class="ws-step-num">${marker}</span>
          <span class="ws-step-title">${SandboxUtil.esc(s.short)}</span>
        </button>`;
      }).join('');

      if (contextBar) {
        const cur = PCARE_STAGES[active - 1] || PCARE_STAGES[0];
        contextBar.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded-md font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">${SandboxUtil.esc(cur.phase)} · Tahap ${cur.step} / ${PCARE_STAGES.length}</span>
              <span class="font-medium text-slate-700">${SandboxUtil.esc(cur.short)}</span>
            </div>
            <span class="text-[10.5px] text-slate-500">Operasi: <code class="font-mono text-slate-700">${SandboxUtil.esc(cur.api)}</code></span>
          </div>`;
      }
    } catch (err) {
      console.error('[WorkspaceUI] Gagal sinkronisasi stepper P-Care:', err.message);
    }
  }

  /**
   * Menavigasi ulang ke tahap P-Care yang sudah dicapai untuk peninjauan.
   * @param {number} stepNum
   * @returns {void}
   */
  function jumpPcareStep(stepNum) {
    try {
      for (let i = 1; i <= PCARE_STAGES.length; i++) {
        const body = document.getElementById(`pcare-body-${i}`);
        if (body) body.classList.toggle('hidden', i !== stepNum);
      }
      syncPcareStepper();
    } catch (err) {
      console.error('[WorkspaceUI] Gagal berpindah tahap P-Care:', err.message);
    }
  }

  /** Memasang MutationObserver pasif pada kartu simulasi agar stepper selalu sinkron. */
  function attachStepObservers() {
    if (typeof MutationObserver === 'undefined') return;

    const bind = (viewId, callback) => {
      const root = document.getElementById(viewId);
      if (!root) return;
      let timer = null;
      const obs = new MutationObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(callback, 40);
      });
      obs.observe(root, { attributes: true, subtree: true, attributeFilter: ['class'] });
    };

    bind('view-simulation', syncSimStepper);
    bind('view-mobile-jkn', syncJknStepper);
    bind('view-pcare', syncPcareStepper);
  }

  /** Inisialisasi satu kali saat DOM siap. */
  function init() {
    if (initialized) return;
    initialized = true;

    try {
      attachStepObservers();
      syncSimStepper();
      syncJknStepper();
      syncPcareStepper();
      syncStatus();

      document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeMobileNav();
      });

      const jknCard = document.getElementById('jkn-card-input');
      if (jknCard) {
        jknCard.addEventListener('change', syncJknStepper);
      }
    } catch (err) {
      console.error('[WorkspaceUI] Gagal inisialisasi:', err.message);
    }
  }

  document.addEventListener('DOMContentLoaded', init);

  return {
    init,
    onNavigate,
    switchEnvironment,
    toggleGroup,
    setGroupOpen,
    toggleMobileNav,
    closeMobileNav,
    syncStatus,
    syncSimStepper,
    syncJknStepper,
    syncPcareStepper,
    jumpSimStep,
    jumpJknStep,
    jumpPcareStep
  };
})();

window.WorkspaceUI = WorkspaceUI;
