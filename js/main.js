/* ==========================================================================
   Southwestern Reformed Seminary (SRS) - Main Interactions & Supabase Auth
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const ROLE_RANK = {
    guest: 0,
    student: 1,
    faculty: 2,
    admin: 3
  };

  const PORTAL_META = {
    lms: {
      iconClass: 'fa-solid fa-chalkboard-user',
      titleKey: 'quick_lms',
      subKey: 'quick_lms_desc',
      descKey: 'portal_modal_lms_desc',
      minRole: 'student'
    },
    records: {
      iconClass: 'fa-solid fa-id-card-clip',
      titleKey: 'quick_records',
      subKey: 'quick_records_desc',
      descKey: 'portal_modal_records_desc',
      minRole: 'student'
    },
    library: {
      iconClass: 'fa-solid fa-book-bookmark',
      titleKey: 'quick_library',
      subKey: 'quick_library_desc',
      descKey: 'portal_modal_library_desc',
      minRole: 'student'
    },
    admin: {
      iconClass: 'fa-solid fa-shield-halved',
      titleKey: 'quick_admin',
      subKey: 'quick_admin_desc',
      descKey: 'portal_modal_admin_desc',
      minRole: 'faculty'
    }
  };

  const t = (key) => (typeof window.t === 'function' ? window.t(key) : key);
  const supabaseClient = window.supabaseClient || null;

  // Auth State
  let currentSession = null;
  let currentRole = 'guest';
  let currentApprovalStatus = 'pending'; // 'pending' | 'approved' | 'rejected'
  let currentDisplayName = '';
  let currentAuthView = 'login';
  let currentPortalAction = null;
  let lastAuthNotice = null; // { text, key, type }
  let isRecoveryMode = false;

  // Elements: Navigation
  const mobileToggle = document.getElementById('mobileToggle');
  const mainNav = document.getElementById('mainNav');

  // Elements: Auth Modal
  const loginModal = document.getElementById('studentLoginModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const authModalTitle = document.getElementById('authModalTitle');
  const authModalSub = document.getElementById('authModalSub');
  const authTabs = document.getElementById('authTabs');
  const authTabBtns = document.querySelectorAll('.auth-tab[data-auth-tab]');
  const authMessage = document.getElementById('authMessage');

  const views = {
    login: document.getElementById('loginView'),
    signup: document.getElementById('signupView'),
    reset: document.getElementById('resetView'),
    updatePassword: document.getElementById('updatePasswordView')
  };

  const forms = {
    login: document.getElementById('studentLoginForm'),
    signup: document.getElementById('signupForm'),
    reset: document.getElementById('resetForm'),
    updatePassword: document.getElementById('updatePasswordForm')
  };

  // Elements: Portal Access Modal
  const portalModal = document.getElementById('portalAccessModal');
  const closePortalModalBtn = document.getElementById('closePortalModalBtn');
  const portalModalConfirmBtn = document.getElementById('portalModalConfirmBtn');
  const portalAccessIcon = document.getElementById('portalAccessIcon');
  const portalAccessTitle = document.getElementById('portalAccessTitle');
  const portalAccessSub = document.getElementById('portalAccessSub');
  const portalAccessRoleBadge = document.getElementById('portalAccessRoleBadge');
  const portalAccessUser = document.getElementById('portalAccessUser');
  const portalAccessDesc = document.getElementById('portalAccessDesc');

  // Elements: LMS Classroom Modal
  const lmsModal = document.getElementById('lmsClassroomModal');
  const closeLmsModalBtn = document.getElementById('closeLmsModalBtn');
  const lmsRoleBadge = document.getElementById('lmsRoleBadge');
  const lmsMessage = document.getElementById('lmsMessage');
  const lmsCategoryFilter = document.getElementById('lmsCategoryFilter');
  const lmsClassroomLayout = document.getElementById('lmsClassroomLayout');
  const lmsMindmapView = document.getElementById('lmsMindmapView');
  const lmsMindmapBranches = document.getElementById('lmsMindmapBranches');
  const toggleLmsMindmapBtn = document.getElementById('toggleLmsMindmapBtn');
  const lmsCourseList = document.getElementById('lmsCourseList');
  const lmsActiveCourseTitle = document.getElementById('lmsActiveCourseTitle');
  const lmsActiveCourseDesc = document.getElementById('lmsActiveCourseDesc');
  const lmsPlayerEmpty = document.getElementById('lmsPlayerEmpty');
  const lmsVideoFrame = document.getElementById('lmsVideoFrame');
  const lmsLectureList = document.getElementById('lmsLectureList');
  const toggleAddCourseBtn = document.getElementById('toggleAddCourseBtn');
  const lmsAddCourseForm = document.getElementById('lmsAddCourseForm');
  const toggleAddLectureBtn = document.getElementById('toggleAddLectureBtn');
  const lmsAddLectureForm = document.getElementById('lmsAddLectureForm');

  let lmsCourses = [];
  let lmsLectures = [];
  let activeCategory = 'ALL';
  let activeCourseId = null;
  let activeLectureId = null;
  let isMindmapOpen = false;

  // Elements: Header & Portal Status
  const topPortalLink = document.getElementById('topPortalLink');
  const topPortalIcon = document.getElementById('topPortalIcon');
  const topUserBadge = document.getElementById('topUserBadge');
  const headerRoleBadge = document.getElementById('headerRoleBadge');
  const headerUserName = document.getElementById('headerUserName');
  const portalStatusBadge = document.getElementById('portalStatusBadge');
  const portalUserEmail = document.getElementById('portalUserEmail');

  // =========================================================================
  // Helpers
  // =========================================================================
  function getRoleLabel(role) {
    if (role === 'admin') return t('role_admin');
    if (role === 'faculty') return t('role_faculty');
    if (role === 'student') return t('role_student');
    return t('role_guest');
  }

  function applyRoleBadgeClass(el, badgeType) {
    if (!el) return;
    el.classList.remove('role-guest', 'role-student', 'role-faculty', 'role-admin', 'role-pending', 'role-rejected');
    const valid = ['guest', 'student', 'faculty', 'admin', 'pending', 'rejected'];
    el.classList.add(`role-${valid.includes(badgeType) ? badgeType : 'guest'}`);
  }

  function getRedirectUrl() {
    return `${window.location.origin}${window.location.pathname}`;
  }

  function showAuthMessage(message, type = 'info', i18nKey = null) {
    if (!authMessage) return;
    if (!message) {
      authMessage.classList.add('hidden');
      authMessage.textContent = '';
      authMessage.classList.remove('success', 'error', 'info');
      lastAuthNotice = null;
      return;
    }
    authMessage.textContent = message;
    authMessage.classList.remove('hidden', 'success', 'error', 'info');
    authMessage.classList.add(type);
    lastAuthNotice = { text: message, key: i18nKey, type };
  }

  function translateAuthError(error) {
    const raw = (error && error.message ? error.message : '').toLowerCase();
    if (raw.includes('invalid login credentials')) return t('auth_err_invalid_creds');
    if (raw.includes('email not confirmed')) return t('auth_err_email_not_confirmed');
    if (raw.includes('already registered') || raw.includes('user already exists')) {
      return t('auth_err_user_exists');
    }
    if (raw.includes('password') && (raw.includes('at least') || raw.includes('short') || raw.includes('6'))) {
      return t('auth_err_pw_short');
    }
    return (error && error.message) || t('auth_err_generic');
  }

  function setButtonLoading(button, isLoading) {
    if (!button) return;
    const labelSpan = button.querySelector('span');
    if (isLoading) {
      if (labelSpan) {
        button.dataset.origLabel = labelSpan.textContent;
        labelSpan.textContent = t('auth_loading');
      } else {
        button.dataset.origLabel = button.textContent;
        button.textContent = t('auth_loading');
      }
      button.disabled = true;
    } else {
      if (button.dataset.origLabel !== undefined) {
        if (labelSpan) {
          labelSpan.textContent = button.dataset.origLabel;
        } else {
          button.textContent = button.dataset.origLabel;
        }
        delete button.dataset.origLabel;
      }
      button.disabled = false;
    }
  }

  function syncBodyScrollLock() {
    const anyOpen =
      (loginModal && loginModal.classList.contains('active')) ||
      (portalModal && portalModal.classList.contains('active')) ||
      (lmsModal && lmsModal.classList.contains('active'));
    document.body.style.overflow = anyOpen ? 'hidden' : '';
  }

  // =========================================================================
  // Auth Modal Views
  // =========================================================================
  function updateAuthModalHeader(view) {
    if (!authModalTitle || !authModalSub) return;
    if (view === 'signup') {
      authModalTitle.textContent = t('auth_signup_title');
      authModalSub.textContent = t('auth_signup_sub');
    } else if (view === 'reset') {
      authModalTitle.textContent = t('auth_reset_title');
      authModalSub.textContent = t('auth_reset_sub');
    } else if (view === 'updatePassword') {
      authModalTitle.textContent = t('auth_update_pw_title');
      authModalSub.textContent = t('auth_update_pw_sub');
    } else {
      authModalTitle.textContent = t('modal_title');
      authModalSub.textContent = t('modal_sub');
    }
  }

  function switchAuthView(view, options = {}) {
    currentAuthView = views[view] ? view : 'login';

    Object.entries(views).forEach(([name, el]) => {
      if (el) el.classList.toggle('hidden', name !== currentAuthView);
    });

    const showTabs = currentAuthView === 'login' || currentAuthView === 'signup';
    if (authTabs) authTabs.classList.toggle('hidden', !showTabs);

    authTabBtns.forEach((btn) => {
      const active = btn.getAttribute('data-auth-tab') === currentAuthView;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    updateAuthModalHeader(currentAuthView);

    if (!options.preserveMessage) {
      showAuthMessage('', 'info');
    }

    if (options.focusInput) {
      setTimeout(() => {
        const activeView = views[currentAuthView];
        const firstInput = activeView ? activeView.querySelector('input') : null;
        if (firstInput) firstInput.focus();
      }, 160);
    }
  }

  function openAuthModal(view = 'login', noticeMessage = '', noticeType = 'info', noticeKey = null) {
    if (!loginModal) return;
    switchAuthView(view, { preserveMessage: false, focusInput: true });
    if (noticeMessage) {
      showAuthMessage(noticeMessage, noticeType, noticeKey);
    }
    loginModal.classList.add('active');
    syncBodyScrollLock();
  }

  function closeAuthModal() {
    if (!loginModal) return;
    loginModal.classList.remove('active');
    syncBodyScrollLock();
  }

  // =========================================================================
  // Portal Access Modal
  // =========================================================================
  function renderPortalModalContent(action) {
    const meta = PORTAL_META[action];
    if (!meta || !currentSession || !currentSession.user) return;

    if (portalAccessIcon) {
      portalAccessIcon.innerHTML = `<i class="${meta.iconClass}"></i>`;
    }
    if (portalAccessTitle) portalAccessTitle.textContent = t(meta.titleKey);
    if (portalAccessSub) portalAccessSub.textContent = t(meta.subKey);
    if (portalAccessRoleBadge) {
      portalAccessRoleBadge.textContent = getRoleLabel(currentRole);
      applyRoleBadgeClass(portalAccessRoleBadge, currentRole);
    }
    if (portalAccessUser) {
      const email = currentSession.user.email || '';
      portalAccessUser.textContent = currentDisplayName
        ? `${currentDisplayName} (${email})`
        : email;
    }
    if (portalAccessDesc) portalAccessDesc.textContent = t(meta.descKey);
  }

  function openPortalModal(action) {
    if (action === 'lms') {
      openLmsModal();
      return;
    }
    if (!portalModal || !PORTAL_META[action]) return;
    currentPortalAction = action;
    renderPortalModalContent(action);
    portalModal.classList.add('active');
    syncBodyScrollLock();
  }

  function closePortalModal() {
    if (!portalModal) return;
    portalModal.classList.remove('active');
    currentPortalAction = null;
    syncBodyScrollLock();
  }

  // =========================================================================
  // LMS Classroom (Course Folders + Bunny Video Player)
  // =========================================================================
  function isLmsManager() {
    return (
      Boolean(currentSession && currentSession.user) &&
      currentApprovalStatus === 'approved' &&
      (currentRole === 'faculty' || currentRole === 'admin')
    );
  }

  function showLmsMessage(message, type = 'error') {
    if (!lmsMessage) return;
    if (!message) {
      lmsMessage.classList.add('hidden');
      lmsMessage.textContent = '';
      lmsMessage.classList.remove('success', 'error', 'info');
      return;
    }
    lmsMessage.textContent = message;
    lmsMessage.classList.remove('hidden', 'success', 'error', 'info');
    lmsMessage.classList.add(type);
  }

  function extractEmbedUrl(rawInput) {
    const trimmed = (rawInput || '').trim();
    const srcMatch = trimmed.match(/src=["'](https:\/\/[^"']+)["']/i);
    const candidate = srcMatch ? srcMatch[1] : trimmed;
    if (/^https:\/\/[a-z0-9.-]+/i.test(candidate)) {
      return candidate;
    }
    return null;
  }

  function renderLmsPlayer() {
    const lecture = lmsLectures.find((l) => l.id === activeLectureId);
    if (!lecture) {
      if (lmsVideoFrame) {
        lmsVideoFrame.src = '';
        lmsVideoFrame.classList.add('hidden');
      }
      if (lmsPlayerEmpty) lmsPlayerEmpty.classList.remove('hidden');
      return;
    }
    if (lmsPlayerEmpty) lmsPlayerEmpty.classList.add('hidden');
    if (lmsVideoFrame) {
      lmsVideoFrame.src = lecture.embed_url;
      lmsVideoFrame.classList.remove('hidden');
    }
  }

  function renderLmsLectures() {
    if (!lmsLectureList) return;
    const courseLectures = lmsLectures.filter((l) => l.course_id === activeCourseId);
    lmsLectureList.innerHTML = '';

    if (courseLectures.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'lms-empty-text';
      empty.textContent = t('lms_no_lectures');
      lmsLectureList.appendChild(empty);
      renderLmsPlayer();
      return;
    }

    const canManage = isLmsManager();
    courseLectures.forEach((lecture) => {
      const item = document.createElement('div');
      item.className = `lms-lecture-item${lecture.id === activeLectureId ? ' active' : ''}`;

      const left = document.createElement('div');
      left.className = 'lms-lecture-left';
      left.innerHTML = '<i class="fa-solid fa-circle-play"></i>';
      const titleSpan = document.createElement('span');
      titleSpan.textContent = lecture.title;
      left.appendChild(titleSpan);
      item.appendChild(left);

      if (canManage) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'lms-delete-btn';
        delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
        delBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          await deleteLmsLecture(lecture.id);
        });
        item.appendChild(delBtn);
      }

      item.addEventListener('click', () => {
        activeLectureId = lecture.id;
        renderLmsLectures();
        renderLmsPlayer();
      });

      lmsLectureList.appendChild(item);
    });

    renderLmsPlayer();
  }

  function setMindmapMode(open) {
    isMindmapOpen = Boolean(open);
    if (lmsMindmapView) lmsMindmapView.classList.toggle('hidden', !isMindmapOpen);
    if (lmsClassroomLayout) lmsClassroomLayout.classList.toggle('hidden', isMindmapOpen);
    if (toggleLmsMindmapBtn) {
      const span = toggleLmsMindmapBtn.querySelector('span');
      if (span) span.textContent = isMindmapOpen ? t('lms_classroom_btn') : t('lms_mindmap_btn');
    }
    if (isMindmapOpen) {
      renderLmsMindmap();
    }
  }

  function renderLmsMindmap() {
    if (!lmsMindmapBranches) return;
    lmsMindmapBranches.innerHTML = '';

    const grouped = new Map();
    lmsCourses.forEach((course) => {
      const cat = (course.category || '기타').trim();
      if (!grouped.has(cat)) grouped.set(cat, []);
      grouped.get(cat).push(course);
    });

    grouped.forEach((courses, cat) => {
      const branch = document.createElement('div');
      branch.className = 'lms-mindmap-branch';

      const header = document.createElement('div');
      header.className = 'lms-mindmap-branch-title';
      const titleSpan = document.createElement('span');
      titleSpan.textContent = cat;
      const countSpan = document.createElement('span');
      countSpan.className = 'lms-mindmap-count';
      countSpan.textContent = `${courses.length}`;
      header.appendChild(titleSpan);
      header.appendChild(countSpan);
      branch.appendChild(header);

      const nodesWrap = document.createElement('div');
      nodesWrap.className = 'lms-mindmap-nodes';

      courses.forEach((course) => {
        const lecCount = lmsLectures.filter((l) => l.course_id === course.id).length;
        const node = document.createElement('button');
        node.type = 'button';
        node.className = `lms-mindmap-node${course.id === activeCourseId ? ' active' : ''}`;

        const nameSpan = document.createElement('span');
        nameSpan.textContent = course.title;
        node.appendChild(nameSpan);

        if (lecCount > 0) {
          const badge = document.createElement('span');
          badge.className = 'lms-mindmap-lec-badge';
          badge.textContent = `${lecCount}`;
          node.appendChild(badge);
        }

        node.addEventListener('click', () => {
          activeCategory = cat;
          activeCourseId = course.id;
          activeLectureId = null;
          setMindmapMode(false);
          renderLmsCategories();
          renderLmsCourses();
        });

        nodesWrap.appendChild(node);
      });

      branch.appendChild(nodesWrap);
      lmsMindmapBranches.appendChild(branch);
    });
  }

  function renderLmsCategories() {
    if (!lmsCategoryFilter) return;
    lmsCategoryFilter.innerHTML = '';

    const categories = ['ALL'];
    lmsCourses.forEach((c) => {
      const cat = (c.category || '').trim();
      if (cat && !categories.includes(cat)) {
        categories.push(cat);
      }
    });

    if (activeCategory !== 'ALL' && !categories.includes(activeCategory)) {
      activeCategory = 'ALL';
    }

    categories.forEach((cat) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `lms-cat-pill${activeCategory === cat ? ' active' : ''}`;
      pill.textContent = cat === 'ALL' ? t('lms_cat_all') : cat;
      pill.addEventListener('click', () => {
        activeCategory = cat;
        activeCourseId = null;
        activeLectureId = null;
        renderLmsCategories();
        renderLmsCourses();
      });
      lmsCategoryFilter.appendChild(pill);
    });
  }

  function renderLmsCourses() {
    if (!lmsCourseList) return;
    lmsCourseList.innerHTML = '';

    const filteredCourses =
      activeCategory === 'ALL'
        ? lmsCourses
        : lmsCourses.filter((c) => (c.category || '').trim() === activeCategory);

    if (filteredCourses.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'lms-empty-text';
      empty.textContent = t('lms_no_courses');
      lmsCourseList.appendChild(empty);
      if (lmsActiveCourseTitle) lmsActiveCourseTitle.textContent = '-';
      if (lmsActiveCourseDesc) lmsActiveCourseDesc.textContent = '';
      renderLmsLectures();
      return;
    }

    if (!activeCourseId || !filteredCourses.some((c) => c.id === activeCourseId)) {
      activeCourseId = filteredCourses[0].id;
    }

    const activeCourse = filteredCourses.find((c) => c.id === activeCourseId);
    if (lmsActiveCourseTitle) lmsActiveCourseTitle.textContent = activeCourse ? activeCourse.title : '-';
    if (lmsActiveCourseDesc) lmsActiveCourseDesc.textContent = activeCourse ? activeCourse.description || '' : '';

    const canManage = isLmsManager();
    filteredCourses.forEach((course) => {
      const item = document.createElement('div');
      item.className = `lms-course-item${course.id === activeCourseId ? ' active' : ''}`;

      const left = document.createElement('div');
      left.className = 'lms-course-item-title';
      left.innerHTML = '<i class="fa-solid fa-folder"></i>';
      const span = document.createElement('span');
      span.textContent = course.title;
      left.appendChild(span);
      item.appendChild(left);

      if (canManage) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'lms-delete-btn';
        delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
        delBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          await deleteLmsCourse(course.id);
        });
        item.appendChild(delBtn);
      }

      item.addEventListener('click', () => {
        activeCourseId = course.id;
        activeLectureId = null;
        renderLmsCourses();
        renderLmsLectures();
      });

      lmsCourseList.appendChild(item);
    });

    renderLmsLectures();
  }

  async function loadLmsData() {
    if (!supabaseClient) return;
    showLmsMessage('');

    try {
      const [coursesRes, lecturesRes] = await Promise.all([
        supabaseClient.from('courses').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
        supabaseClient.from('lectures').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true })
      ]);

      if (coursesRes.error || lecturesRes.error) {
        showLmsMessage(t('lms_err_setup_required'), 'error');
        lmsCourses = [];
        lmsLectures = [];
      } else {
        lmsCourses = coursesRes.data || [];
        lmsLectures = lecturesRes.data || [];
      }
    } catch (_) {
      showLmsMessage(t('lms_err_setup_required'), 'error');
    }

    renderLmsCategories();
    renderLmsCourses();
    if (isMindmapOpen) renderLmsMindmap();
  }

  async function deleteLmsCourse(courseId) {
    if (!supabaseClient || !isLmsManager()) return;
    const { error } = await supabaseClient.from('courses').delete().eq('id', courseId);
    if (error) {
      showLmsMessage(error.message, 'error');
      return;
    }
    if (activeCourseId === courseId) {
      activeCourseId = null;
      activeLectureId = null;
    }
    await loadLmsData();
  }

  async function deleteLmsLecture(lectureId) {
    if (!supabaseClient || !isLmsManager()) return;
    const { error } = await supabaseClient.from('lectures').delete().eq('id', lectureId);
    if (error) {
      showLmsMessage(error.message, 'error');
      return;
    }
    if (activeLectureId === lectureId) activeLectureId = null;
    await loadLmsData();
  }

  function openLmsModal() {
    if (!lmsModal) return;
    if (lmsRoleBadge) {
      lmsRoleBadge.textContent = getRoleLabel(currentRole);
      applyRoleBadgeClass(lmsRoleBadge, currentRole);
    }
    lmsModal.classList.add('active');
    syncBodyScrollLock();
    loadLmsData();
  }

  function closeLmsModal() {
    if (!lmsModal) return;
    lmsModal.classList.remove('active');
    if (lmsVideoFrame) {
      lmsVideoFrame.src = '';
      lmsVideoFrame.classList.add('hidden');
    }
    if (lmsPlayerEmpty) lmsPlayerEmpty.classList.remove('hidden');
    syncBodyScrollLock();
  }

  // =========================================================================
  // Role Resolution & UI Synchronization
  // =========================================================================
  async function resolveUserProfile(user) {
    const fallbackName =
      (user.user_metadata && user.user_metadata.full_name) ||
      (user.email ? user.email.split('@')[0] : '');
    const metaRole = user.user_metadata && user.user_metadata.role;
    const fallbackRole =
      metaRole === 'student' || metaRole === 'faculty' || metaRole === 'admin'
        ? metaRole
        : 'student';

    if (!supabaseClient) {
      return { role: fallbackRole, status: 'pending', fullName: fallbackName };
    }

    try {
      const { data, error } = await supabaseClient
        .from('profiles')
        .select('role, status, full_name')
        .eq('id', user.id)
        .maybeSingle();

      if (error || !data) {
        return { role: fallbackRole, status: 'pending', fullName: fallbackName };
      }

      const dbRole =
        data.role === 'student' || data.role === 'faculty' || data.role === 'admin'
          ? data.role
          : fallbackRole;
      const dbStatus =
        data.status === 'approved' || data.status === 'rejected' || data.status === 'pending'
          ? data.status
          : 'pending';

      return {
        role: dbRole,
        status: dbStatus,
        fullName: data.full_name || fallbackName
      };
    } catch (_) {
      return { role: fallbackRole, status: 'pending', fullName: fallbackName };
    }
  }

  function renderAuthUI() {
    const isAuthenticated = Boolean(currentSession && currentSession.user);
    const isApproved = isAuthenticated && currentApprovalStatus === 'approved';
    const effectiveRole = isApproved ? currentRole : 'guest';
    const userRank = ROLE_RANK[effectiveRole] || 0;
    const roleLabel = isAuthenticated
      ? isApproved
        ? getRoleLabel(effectiveRole)
        : currentApprovalStatus === 'rejected'
          ? t('role_rejected')
          : t('role_pending')
      : t('role_guest');
    const badgeStyleKey = isAuthenticated
      ? isApproved
        ? effectiveRole
        : currentApprovalStatus === 'rejected'
          ? 'rejected'
          : 'pending'
      : 'guest';
    const userEmail = isAuthenticated ? currentSession.user.email || '' : '';

    document.body.dataset.authState = isAuthenticated ? 'authenticated' : 'guest';
    document.body.dataset.userRole = effectiveRole;
    document.body.dataset.approvalStatus = isAuthenticated ? currentApprovalStatus : 'guest';

    // Guest-only / Auth-only visibility
    document.querySelectorAll('[data-guest-only]').forEach((el) => {
      el.classList.toggle('hidden', isAuthenticated);
    });
    document.querySelectorAll('[data-auth-only]').forEach((el) => {
      el.classList.toggle('hidden', !isAuthenticated);
    });

    // Minimum-role gated elements
    document.querySelectorAll('[data-min-role]').forEach((el) => {
      const requiredRole = el.getAttribute('data-min-role') || 'student';
      const requiredRank = ROLE_RANK[requiredRole] || 1;
      el.classList.toggle('hidden', !isAuthenticated || userRank < requiredRank);
    });

    // Top Utility Bar
    if (topPortalLink) {
      topPortalLink.classList.toggle('authenticated', isAuthenticated);
    }
    if (topPortalIcon) {
      topPortalIcon.className = isAuthenticated
        ? 'fa-solid fa-lock-open'
        : 'fa-solid fa-lock';
    }
    if (topUserBadge) {
      topUserBadge.classList.toggle('hidden', !isAuthenticated);
      topUserBadge.textContent = isAuthenticated ? roleLabel : '';
    }

    // Main Header User Chip
    if (headerRoleBadge) {
      headerRoleBadge.textContent = roleLabel;
      applyRoleBadgeClass(headerRoleBadge, badgeStyleKey);
    }
    if (headerUserName) {
      headerUserName.textContent = isAuthenticated
        ? currentDisplayName || userEmail
        : '';
      headerUserName.title = userEmail;
    }

    // Hero Portal Card Status Bar
    if (portalStatusBadge) {
      applyRoleBadgeClass(portalStatusBadge, badgeStyleKey);
      if (!isAuthenticated) {
        portalStatusBadge.textContent = t('portal_status_guest');
      } else if (isApproved) {
        portalStatusBadge.textContent = `${t('portal_status_auth')} · ${roleLabel}`;
      } else {
        portalStatusBadge.textContent = t('portal_status_pending');
      }
    }
    if (portalUserEmail) {
      portalUserEmail.classList.toggle('hidden', !isAuthenticated);
      portalUserEmail.textContent = userEmail;
      portalUserEmail.title = userEmail;
    }

    // Quick Link Items Lock / Unlock State
    document.querySelectorAll('.quick-link-item[data-portal-action]').forEach((item) => {
      const action = item.getAttribute('data-portal-action');
      const meta = PORTAL_META[action];
      const requiredRank = meta ? ROLE_RANK[meta.minRole] || 1 : 1;
      const unlocked = isAuthenticated && userRank >= requiredRank;

      item.classList.toggle('unlocked', unlocked);
      const badge = item.querySelector('.portal-lock-badge');
      if (badge) {
        badge.classList.toggle('unlocked', unlocked);
        badge.classList.toggle('locked', !unlocked);
        badge.innerHTML = unlocked
          ? '<i class="fa-solid fa-arrow-up-right-from-square"></i>'
          : '<i class="fa-solid fa-lock"></i>';
      }
    });

    // Update open modals if language changes
    updateAuthModalHeader(currentAuthView);
    if (lastAuthNotice && lastAuthNotice.key) {
      showAuthMessage(t(lastAuthNotice.key), lastAuthNotice.type, lastAuthNotice.key);
    }
    if (currentPortalAction && portalModal && portalModal.classList.contains('active')) {
      renderPortalModalContent(currentPortalAction);
    }
  }

  async function applyAuthState(session) {
    currentSession = session || null;
    if (currentSession && currentSession.user) {
      const profile = await resolveUserProfile(currentSession.user);
      currentRole = profile.role;
      currentApprovalStatus = profile.status;
      currentDisplayName = profile.fullName;
    } else {
      currentRole = 'guest';
      currentApprovalStatus = 'pending';
      currentDisplayName = '';
      closePortalModal();
      closeLmsModal();
    }
    renderAuthUI();
  }

  // Exposed for i18n.js when user switches KR / EN / JP / ES
  window.refreshAuthUI = renderAuthUI;

  // =========================================================================
  // Event Bindings: Navigation & Modals
  // =========================================================================
  if (mobileToggle && mainNav) {
    mobileToggle.addEventListener('click', () => {
      mainNav.classList.toggle('mobile-active');
      const isExpanded = mainNav.classList.contains('mobile-active');
      mobileToggle.setAttribute('aria-expanded', isExpanded);
    });
  }

  // Open login / portal triggers
  document.querySelectorAll('.open-login-modal').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (currentSession && currentSession.user && !btn.matches('#headerLoginBtn')) {
        openPortalModal('lms');
      } else {
        openAuthModal('login');
      }
    });
  });

  document.querySelectorAll('.open-signup-modal').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openAuthModal('signup');
    });
  });

  document.querySelectorAll('.open-password-modal').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openAuthModal('updatePassword');
    });
  });

  // Tab switchers
  authTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-auth-tab');
      switchAuthView(targetTab, { focusInput: true });
    });
  });

  const showResetViewBtn = document.getElementById('showResetViewBtn');
  if (showResetViewBtn) {
    showResetViewBtn.addEventListener('click', () => {
      const loginEmailVal = document.getElementById('loginEmail')?.value.trim();
      const resetEmailInput = document.getElementById('resetEmail');
      if (loginEmailVal && resetEmailInput && !resetEmailInput.value) {
        resetEmailInput.value = loginEmailVal;
      }
      switchAuthView('reset', { focusInput: true });
    });
  }

  const backToLoginBtn = document.getElementById('backToLoginBtn');
  if (backToLoginBtn) {
    backToLoginBtn.addEventListener('click', () => {
      switchAuthView('login', { focusInput: true });
    });
  }

  // Close modal controls
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeAuthModal);
  if (loginModal) {
    loginModal.addEventListener('click', (e) => {
      if (e.target === loginModal) closeAuthModal();
    });
  }

  if (closePortalModalBtn) closePortalModalBtn.addEventListener('click', closePortalModal);
  if (portalModalConfirmBtn) portalModalConfirmBtn.addEventListener('click', closePortalModal);
  if (portalModal) {
    portalModal.addEventListener('click', (e) => {
      if (e.target === portalModal) closePortalModal();
    });
  }

  if (closeLmsModalBtn) closeLmsModalBtn.addEventListener('click', closeLmsModal);
  if (toggleLmsMindmapBtn) {
    toggleLmsMindmapBtn.addEventListener('click', () => {
      setMindmapMode(!isMindmapOpen);
    });
  }
  if (lmsModal) {
    lmsModal.addEventListener('click', (e) => {
      if (e.target === lmsModal) closeLmsModal();
    });
  }

  if (toggleAddCourseBtn && lmsAddCourseForm) {
    toggleAddCourseBtn.addEventListener('click', () => {
      lmsAddCourseForm.classList.toggle('hidden');
    });
  }

  if (toggleAddLectureBtn && lmsAddLectureForm) {
    toggleAddLectureBtn.addEventListener('click', () => {
      lmsAddLectureForm.classList.toggle('hidden');
    });
  }

  if (lmsAddCourseForm) {
    lmsAddCourseForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient || !isLmsManager()) return;
      const category = (document.getElementById('lmsCourseCategoryInput').value || '').trim() || '조직신학';
      const title = document.getElementById('lmsCourseTitleInput').value.trim();
      const description = document.getElementById('lmsCourseDescInput').value.trim();
      if (!title) return;

      const { data, error } = await supabaseClient
        .from('courses')
        .insert([{ title, description, category, sort_order: lmsCourses.length + 1 }])
        .select()
        .single();

      if (error) {
        showLmsMessage(error.message, 'error');
        return;
      }

      lmsAddCourseForm.reset();
      lmsAddCourseForm.classList.add('hidden');
      activeCategory = category;
      activeCourseId = data.id;
      activeLectureId = null;
      await loadLmsData();
    });
  }

  if (lmsAddLectureForm) {
    lmsAddLectureForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient || !isLmsManager() || !activeCourseId) return;
      const title = document.getElementById('lmsLectureTitleInput').value.trim();
      const rawUrl = document.getElementById('lmsLectureUrlInput').value;
      const embedUrl = extractEmbedUrl(rawUrl);

      if (!embedUrl) {
        showLmsMessage(t('lms_err_invalid_url'), 'error');
        return;
      }

      const courseLectures = lmsLectures.filter((l) => l.course_id === activeCourseId);
      const { data, error } = await supabaseClient
        .from('lectures')
        .insert([{ course_id: activeCourseId, title, embed_url: embedUrl, sort_order: courseLectures.length + 1 }])
        .select()
        .single();

      if (error) {
        showLmsMessage(error.message, 'error');
        return;
      }

      lmsAddLectureForm.reset();
      lmsAddLectureForm.classList.add('hidden');
      activeLectureId = data.id;
      await loadLmsData();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lmsModal && lmsModal.classList.contains('active')) {
        closeLmsModal();
      } else if (portalModal && portalModal.classList.contains('active')) {
        closePortalModal();
      } else if (loginModal && loginModal.classList.contains('active')) {
        closeAuthModal();
      }
    }
  });

  // Portal Quick Link items (role-gated)
  function handlePortalItemActivation(action) {
    const meta = PORTAL_META[action];
    if (!meta) return;

    if (!currentSession || !currentSession.user) {
      openAuthModal('login', t('auth_login_required'), 'info', 'auth_login_required');
      return;
    }

    if (currentApprovalStatus === 'pending') {
      openAuthModal('login', t('auth_pending_notice'), 'info', 'auth_pending_notice');
      return;
    }

    if (currentApprovalStatus === 'rejected') {
      openAuthModal('login', t('auth_rejected_notice'), 'error', 'auth_rejected_notice');
      return;
    }

    const userRank = ROLE_RANK[currentRole] || 0;
    const requiredRank = ROLE_RANK[meta.minRole] || 1;
    if (userRank < requiredRank) {
      openAuthModal('login', t('auth_no_permission'), 'error', 'auth_no_permission');
      return;
    }

    openPortalModal(action);
  }

  document.querySelectorAll('.quick-link-item[data-portal-action]').forEach((item) => {
    item.addEventListener('click', () => {
      handlePortalItemActivation(item.getAttribute('data-portal-action'));
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handlePortalItemActivation(item.getAttribute('data-portal-action'));
      }
    });
  });

  // =========================================================================
  // Event Bindings: Supabase Auth Forms
  // =========================================================================
  // 1. Login Form
  if (forms.login) {
    forms.login.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient) {
        showAuthMessage(t('auth_sdk_missing'), 'error', 'auth_sdk_missing');
        return;
      }

      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      const submitBtn = forms.login.querySelector('button[type="submit"]');

      showAuthMessage('', 'info');
      setButtonLoading(submitBtn, true);

      try {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email,
          password
        });

        if (error) {
          showAuthMessage(translateAuthError(error), 'error');
          return;
        }

        await applyAuthState(data.session);
        forms.login.reset();
        showAuthMessage(t('auth_login_success'), 'success', 'auth_login_success');
        setTimeout(closeAuthModal, 600);
      } catch (err) {
        showAuthMessage(translateAuthError(err), 'error');
      } finally {
        setButtonLoading(submitBtn, false);
      }
    });
  }

  // 2. Sign Up Form
  if (forms.signup) {
    forms.signup.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient) {
        showAuthMessage(t('auth_sdk_missing'), 'error', 'auth_sdk_missing');
        return;
      }

      const fullName = document.getElementById('signupName').value.trim();
      const email = document.getElementById('signupEmail').value.trim();
      const password = document.getElementById('signupPassword').value;
      const confirmPassword = document.getElementById('signupPasswordConfirm').value;
      const submitBtn = forms.signup.querySelector('button[type="submit"]');

      if (password.length < 6) {
        showAuthMessage(t('auth_err_pw_short'), 'error', 'auth_err_pw_short');
        return;
      }
      if (password !== confirmPassword) {
        showAuthMessage(t('auth_err_pw_mismatch'), 'error', 'auth_err_pw_mismatch');
        return;
      }

      showAuthMessage('', 'info');
      setButtonLoading(submitBtn, true);

      try {
        const { data, error } = await supabaseClient.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: getRedirectUrl(),
            data: {
              full_name: fullName,
              role: 'student'
            }
          }
        });

        if (error) {
          showAuthMessage(translateAuthError(error), 'error');
          return;
        }

        forms.signup.reset();

        if (data.session) {
          await applyAuthState(data.session);
          showAuthMessage(t('auth_signup_success_auto'), 'success', 'auth_signup_success_auto');
          setTimeout(closeAuthModal, 900);
        } else {
          showAuthMessage(
            t('auth_signup_success_confirm'),
            'success',
            'auth_signup_success_confirm'
          );
        }
      } catch (err) {
        showAuthMessage(translateAuthError(err), 'error');
      } finally {
        setButtonLoading(submitBtn, false);
      }
    });
  }

  // 3. Password Reset Request Form
  if (forms.reset) {
    forms.reset.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient) {
        showAuthMessage(t('auth_sdk_missing'), 'error', 'auth_sdk_missing');
        return;
      }

      const email = document.getElementById('resetEmail').value.trim();
      const submitBtn = forms.reset.querySelector('button[type="submit"]');

      showAuthMessage('', 'info');
      setButtonLoading(submitBtn, true);

      try {
        const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
          redirectTo: getRedirectUrl()
        });

        if (error) {
          showAuthMessage(translateAuthError(error), 'error');
          return;
        }

        showAuthMessage(t('auth_reset_sent'), 'success', 'auth_reset_sent');
      } catch (err) {
        showAuthMessage(translateAuthError(err), 'error');
      } finally {
        setButtonLoading(submitBtn, false);
      }
    });
  }

  // 4. Update Password Form
  if (forms.updatePassword) {
    forms.updatePassword.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient) {
        showAuthMessage(t('auth_sdk_missing'), 'error', 'auth_sdk_missing');
        return;
      }

      const newPassword = document.getElementById('newPassword').value;
      const confirmPassword = document.getElementById('newPasswordConfirm').value;
      const submitBtn = forms.updatePassword.querySelector('button[type="submit"]');

      if (newPassword.length < 6) {
        showAuthMessage(t('auth_err_pw_short'), 'error', 'auth_err_pw_short');
        return;
      }
      if (newPassword !== confirmPassword) {
        showAuthMessage(t('auth_err_pw_mismatch'), 'error', 'auth_err_pw_mismatch');
        return;
      }

      showAuthMessage('', 'info');
      setButtonLoading(submitBtn, true);

      try {
        const { error } = await supabaseClient.auth.updateUser({
          password: newPassword
        });

        if (error) {
          showAuthMessage(translateAuthError(error), 'error');
          return;
        }

        forms.updatePassword.reset();
        isRecoveryMode = false;
        if (window.location.hash && window.location.hash.includes('access_token=')) {
          window.history.replaceState(null, '', getRedirectUrl() + window.location.search);
        }
        showAuthMessage(t('auth_pw_updated'), 'success', 'auth_pw_updated');
        setTimeout(closeAuthModal, 900);
      } catch (err) {
        showAuthMessage(translateAuthError(err), 'error');
      } finally {
        setButtonLoading(submitBtn, false);
      }
    });
  }

  // 5. Logout Buttons
  document.querySelectorAll('.logout-trigger').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      if (!supabaseClient) return;
      try {
        await supabaseClient.auth.signOut();
      } catch (err) {
        console.error('[SRS Auth] Sign out error:', err);
      }
      await applyAuthState(null);
    });
  });

  // =========================================================================
  // Smooth Scroll & Card Hover Interactions
  // =========================================================================
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      if (this.classList.contains('open-login-modal')) return;
      const targetId = this.getAttribute('href');
      if (targetId && targetId.length > 1) {
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          targetElement.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
          if (mainNav && mainNav.classList.contains('mobile-active')) {
            mainNav.classList.remove('mobile-active');
          }
        }
      }
    });
  });

  const programCards = document.querySelectorAll('.program-card');
  programCards.forEach((card) => {
    card.addEventListener('mouseenter', () => {
      card.style.borderColor = 'var(--accent-gold)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.borderColor = 'var(--border-color)';
    });
  });

  // =========================================================================
  // Supabase Auth Initialization & Listener
  // =========================================================================
  renderAuthUI();

  if (supabaseClient) {
    supabaseClient.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        isRecoveryMode = true;
        applyAuthState(session).then(() => {
          openAuthModal('updatePassword', t('auth_recovery_prompt'), 'info', 'auth_recovery_prompt');
        });
        return;
      }

      if (event === 'SIGNED_OUT') {
        isRecoveryMode = false;
        applyAuthState(null);
        return;
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        applyAuthState(session);
      }
    });

    supabaseClient.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          console.error('[SRS Auth] Session error:', error);
          applyAuthState(null);
          return;
        }
        applyAuthState(data && data.session ? data.session : null);
        if (
          !isRecoveryMode &&
          window.location.hash &&
          window.location.hash.includes('type=recovery')
        ) {
          isRecoveryMode = true;
          openAuthModal('updatePassword', t('auth_recovery_prompt'), 'info', 'auth_recovery_prompt');
        }
      })
      .catch((err) => {
        console.error('[SRS Auth] Initial session check failed:', err);
        applyAuthState(null);
      });
  }
});
