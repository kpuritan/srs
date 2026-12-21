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
  const toggleLmsFullscreenBtn = document.getElementById('toggleLmsFullscreenBtn');
  const toggleLmsMindmapBtn = document.getElementById('toggleLmsMindmapBtn');
  const lmsCourseList = document.getElementById('lmsCourseList');
  const lmsCourseSearch = document.getElementById('lmsCourseSearch');
  const lmsActiveCourseCat = document.getElementById('lmsActiveCourseCat');
  const lmsActiveCourseTitle = document.getElementById('lmsActiveCourseTitle');
  const lmsActiveCourseDesc = document.getElementById('lmsActiveCourseDesc');
  const lmsPlayerWrap = document.getElementById('lmsPlayerWrap');
  const lmsPlayerEmpty = document.getElementById('lmsPlayerEmpty');
  let lmsVideoFrameEl = document.getElementById('lmsVideoFrame');
  const lmsLectureList = document.getElementById('lmsLectureList');
  const lmsLectureCountBadge = document.getElementById('lmsLectureCountBadge');
  const lmsCourseProgressSummary = document.getElementById('lmsCourseProgressSummary');
  const lmsNowPlayingTitle = document.getElementById('lmsNowPlayingTitle');
  const lmsCurrentProgressBadge = document.getElementById('lmsCurrentProgressBadge');
  const lmsCompletedPill = document.getElementById('lmsCompletedPill');
  const lmsResumeHint = document.getElementById('lmsResumeHint');
  const lmsRestartBtn = document.getElementById('lmsRestartBtn');
  const lmsPlayerProgressFill = document.getElementById('lmsPlayerProgressFill');
  const lmsSpeedControls = document.getElementById('lmsSpeedControls');
  const lmsPdfBtn = document.getElementById('lmsPdfBtn');
  const lmsPdfSplitPanel = document.getElementById('lmsPdfSplitPanel');
  const lmsPdfSplitTitle = document.getElementById('lmsPdfSplitTitle');
  const lmsPdfSplitBackBtn = document.getElementById('lmsPdfSplitBackBtn');
  const lmsPdfSplitDownloadLink = document.getElementById('lmsPdfSplitDownloadLink');
  const lmsPdfSplitFrame = document.getElementById('lmsPdfSplitFrame');
  const lmsQuizBtn = document.getElementById('lmsQuizBtn');
  const lmsQuizBtnIcon = document.getElementById('lmsQuizBtnIcon');
  const lmsQuizBtnText = document.getElementById('lmsQuizBtnText');
  const lmsQuizStatusHint = document.getElementById('lmsQuizStatusHint');
  const lmsPrevLectureBtn = document.getElementById('lmsPrevLectureBtn');
  const lmsNextLectureBtn = document.getElementById('lmsNextLectureBtn');
  const toggleAddCourseBtn = document.getElementById('toggleAddCourseBtn');
  const lmsAddCourseForm = document.getElementById('lmsAddCourseForm');
  const toggleAddLectureBtn = document.getElementById('toggleAddLectureBtn');
  const lmsAddLectureForm = document.getElementById('lmsAddLectureForm');

  // Elements: Quiz & PDF Viewer Modals
  const quizModal = document.getElementById('lectureQuizModal');
  const closeQuizModalBtn = document.getElementById('closeQuizModalBtn');
  const quizCloseFooterBtn = document.getElementById('quizCloseFooterBtn');
  const quizModalTitle = document.getElementById('quizModalTitle');
  const quizModalSub = document.getElementById('quizModalSub');
  const quizModalScoreBadge = document.getElementById('quizModalScoreBadge');
  const quizMessage = document.getElementById('quizMessage');
  const quizResultBanner = document.getElementById('quizResultBanner');
  const quizQuestionsContainer = document.getElementById('quizQuestionsContainer');
  const quizRetryBtn = document.getElementById('quizRetryBtn');
  const quizSubmitBtn = document.getElementById('quizSubmitBtn');

  const pdfModal = document.getElementById('pdfViewerModal');
  const closePdfModalBtn = document.getElementById('closePdfModalBtn');
  const pdfModalTitle = document.getElementById('pdfModalTitle');
  const pdfModalSub = document.getElementById('pdfModalSub');
  const pdfExternalLink = document.getElementById('pdfExternalLink');
  const pdfViewerFrame = document.getElementById('pdfViewerFrame');

  // Elements: Digital Theological Library Modal
  const libModal = document.getElementById('digitalLibraryModal');
  const closeLibModalBtn = document.getElementById('closeLibModalBtn');
  const libMessage = document.getElementById('libMessage');
  const libCategoryPills = document.querySelectorAll('#libCategoryPills [data-lib-cat]');
  const libSearchInput = document.getElementById('libSearchInput');
  const toggleLibUploadBtn = document.getElementById('toggleLibUploadBtn');
  const libUploadForm = document.getElementById('libUploadForm');
  const libBooksGrid = document.getElementById('libBooksGrid');
  const libUploadSubmitBtn = document.getElementById('libUploadSubmitBtn');

  let libBooks = [];
  let activeLibCategory = 'ALL';

  // Elements: Live Video Classroom & Realtime Whiteboard Modal
  const openLiveRoomBtn = document.getElementById('openLiveRoomBtn');
  const liveModal = document.getElementById('liveClassroomModal');
  const closeLiveModalBtn = document.getElementById('closeLiveModalBtn');
  const liveModalTitle = document.getElementById('liveModalTitle');
  const liveMessage = document.getElementById('liveMessage');
  const liveLayoutBtns = document.querySelectorAll('#liveLayoutPills [data-live-view]');
  const toggleLiveUrlBtn = document.getElementById('toggleLiveUrlBtn');
  const liveRoomUrlForm = document.getElementById('liveRoomUrlForm');
  const liveRoomUrlInput = document.getElementById('liveRoomUrlInput');
  const liveSplitLayout = document.getElementById('liveSplitLayout');
  const liveRoomEmpty = document.getElementById('liveRoomEmpty');
  const liveVideoFrame = document.getElementById('liveVideoFrame');
  const liveColorDots = document.querySelectorAll('#liveColorGroup [data-color]');
  const livePenSize = document.getElementById('livePenSize');
  const liveEraserBtn = document.getElementById('liveEraserBtn');
  const liveClearBoardBtn = document.getElementById('liveClearBoardBtn');
  const liveSaveBoardBtn = document.getElementById('liveSaveBoardBtn');
  const liveCanvasWrap = document.getElementById('liveCanvasWrap');
  const liveCanvas = document.getElementById('liveWhiteboardCanvas');

  let liveBoardChannel = null;
  let livePenColor = '#0F172A';
  let liveIsEraser = false;
  let liveIsDrawing = false;
  let liveLastPoint = null;
  let liveActiveCourseId = null;

  const VALID_SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2];
  const savedSpeedRaw = Number(localStorage.getItem('srs_playback_rate'));
  let currentPlaybackRate = VALID_SPEEDS.includes(savedSpeedRaw) ? savedSpeedRaw : 1;

  // Built-in default Acts 1:1-3 summary PDF & 10Q quiz (also usable as admin 1-click template)
  const DEFAULT_ACTS_01_PDF = 'docs/acts-01-summary.pdf';
  const DEFAULT_ACTS_01_QUIZ = {
    title: '사도행전 1강 퀴즈: 그리스도의 핵심사역 (행 1:1–3)',
    pass_score: 70,
    questions: [
      {
        question: '사도행전 1:1–3이 앞선 누가복음(특히 24장)의 내용을 종합 요약하여 도입부에 배치한 신학적 목적은 무엇입니까?',
        options: [
          '누가복음의 역사적 오류를 수정하기 위해',
          '승천하신 예수님께서 하늘 보좌 우편에서 지상 사역을 계속 이어가심을 설명하기 위해',
          '구약 율법의 의식 규례를 다시 복원하기 위해',
          '사도들의 개인적인 전기를 자세히 기록하기 위해'
        ],
        answer: 1,
        explanation: '사도행전 1:1–3은 승천하신 그리스도께서 하늘 보좌 우편에 살아 계셔서 지상에서 하시던 사역을 지금도 계속 수행하신다는 사실을 밝히기 위해 누가복음의 핵심을 요약합니다.'
      },
      {
        question: '강의에 따르면, 승천하신 예수 그리스도께서 하늘 보좌 우편에서 지상 사역을 이어가실 때 사용하시는 두 가지 도구(수단)는 무엇입니까?',
        options: [
          '로마 제국의 법과 군대',
          '성전 제사장들과 레위인들',
          '보내신 성령 하나님과 사도들 및 제자들',
          '철학자들과 당대의 서기관들'
        ],
        answer: 2,
        explanation: '예수님은 승천하신 뒤에도 친히 보내신 성령 하나님과 사도들 및 제자들(교회)을 도구로 삼아 재림하실 때까지 교회를 통치하고 돌보십니다.'
      },
      {
        question: '사도행전 1:1에서 누가가 요약한 예수님 지상 공생애 사역의 첫 번째 핵심 두 축은 무엇입니까?',
        options: [
          '행하심(Doing)과 가르치심(Teaching)',
          '건축하심과 통치하심',
          '심판하심과 침묵하심',
          '기록하심과 은둔하심'
        ],
        answer: 0,
        explanation: '행 1:1은 “예수께서 행하시며 가르치시기를 시작하심부터”라고 요약하며, 말뿐 아니라 행동과 말씀이 결합된 핵심 사역을 제시합니다.'
      },
      {
        question: '강의에서 마가복음 2장 중풍병자 치유 사건을 통해 예수님께서 행동으로 직접 계시하신 핵심 진리는 무엇입니까?',
        options: [
          '정치적 메시아로서 로마로부터 해방시키시는 왕이심',
          '죄를 사하시고 죄로 인한 질병을 고치시는 구주이자 하나님이심',
          '인간의 도덕적 노력만으로 구원을 얻을 수 있음',
          '기적은 오직 구약 시대 선지자들에게만 허용됨'
        ],
        answer: 1,
        explanation: '예수님은 중풍병자를 고치시며 “네 죄 사함을 받았느니라” 선포하심으로, 죄를 사하시고 죄로 인한 질병을 치유하시는 하나님이심을 행동으로 드러내셨습니다.'
      },
      {
        question: '강의에서 설명한 영어 ‘Church’의 어원(스코틀랜드어 Kirk, 요 15:19)과 한자어 ‘교회(敎會)’가 보여주는 의미로 가장 바른 것은?',
        options: [
          'Kirk는 건축물을 뜻하고, 교회는 상업적 모임을 뜻한다',
          'Kirk는 국가 기관을 뜻하고, 교회는 정치 집회를 뜻한다',
          'Kirk는 세상에서 구별된 백성을 뜻하고, 교회는 가르치고 배우는 모임을 강조한다',
          'Kirk와 교회 모두 헬라어 에클레시아의 완전한 직역이다'
        ],
        answer: 2,
        explanation: '영어 Church는 요 15:19의 ‘세상에서 구별된 백성’을 뜻하는 스코틀랜드어 Kirk에서 유래했고, 한자어 ‘교회(敎會)’는 원어 직역은 아니지만 끊임없이 가르침을 받고 배우는 모임이라는 본질을 보여줍니다.'
      },
      {
        question: '사도행전 1:2에서 예수님께서 단순히 말씀하시지 않고 “성령으로 명하시고” 기록하게 하신 이유로 강의에서 강조한 것은 무엇입니까?',
        options: [
          '성령의 역사와 은혜 없이는 계명에 순종하거나 말씀을 바르게 깨달을 수 없기 때문',
          '사도들의 기억력이 부족해 속기를 대신 맡기셨기 때문',
          '성경은 2,000년 전 유대인들만을 위한 역사 기록이기 때문',
          '인간의 이성과 학문만으로 충분하다는 것을 보이시기 위해'
        ],
        answer: 0,
        explanation: '행 1:2의 ‘성령으로 명하심’은 성경 기록이 성령의 역사로 이루어졌을 뿐 아니라, 사도와 성도가 명령에 순종하려면 성령의 은혜와 인도하심이 절대적으로 필요함을 가르칩니다.'
      },
      {
        question: '김홍만 총장이 본 강의에서 ‘사도 바울의 지상명령’이라 부르며 인용한 로마서 16:25–27의 핵심 목적은 무엇입니까?',
        options: [
          '모든 이방인이 할례를 받고 유대교로 개종하게 함',
          '영세 전 비밀의 계시와 성경을 통해 만국에 알려져 믿어 순종하게 하며 성도를 견고하게 함',
          '예루살렘 성전을 재건하여 제사를 회복함',
          '단순히 교리 지식을 암기하는 학술 단체를 세움'
        ],
        answer: 1,
        explanation: '롬 16:25–27은 복음과 선지자들의 글(성경)이 성령으로 역사하여 만국에 알려져 ‘믿어 순종하게’ 하며 성도의 믿음과 확신을 견고하게 하는 목적을 선언합니다.'
      },
      {
        question: '사도행전 1:3에서 부활하신 예수님께서 40일 동안 많은 확실한 증거로 나타나셔서 집중적으로 말씀하신 주제는 무엇입니까?',
        options: [
          '이스라엘의 독립 전쟁 전략',
          '성전 건축의 세부 치수',
          '하나님 나라의 일',
          '헬라 철학과의 논쟁 방법'
        ],
        answer: 2,
        explanation: '행 1:3은 예수님께서 부활 후 40일 동안 친히 살아 계심을 나타내시며 ‘하나님 나라의 일’을 말씀하셨다고 기록합니다.'
      },
      {
        question: '강의에서 제시한 ‘나라(Kingdom)’의 3요소와 에베소서 1:22이 밝히는 그리스도의 통치 목적을 바르게 짝지은 것은?',
        options: [
          '자본·군사력·영토 / 세속 제국을 위하여',
          '주권·영역·백성 / 교회를 위하여',
          '법률·법관·감옥 / 철학자들을 위하여',
          '제사·율법·할례 / 레위 지파를 위하여'
        ],
        answer: 1,
        explanation: '나라의 3요소는 주권(예수 그리스도)·영역(온 우주)·백성(교회와 성도)이며, 엡 1:22은 하나님께서 만물을 그리스도의 발 아래 복종하게 하시고 ‘교회를 위하여’ 만물 위의 머리로 삼으셨다고 선언합니다.'
      },
      {
        question: '사도행전 28:31의 결론과 연결하여 강의에서 언급한 ‘사도행전 29장’ 표현이 의미하는 바는 무엇입니까?',
        options: [
          '누가가 분실한 사도행전의 실제 29번째 장이 발견되었다는 뜻',
          '하나님 나라의 사역은 사도 시대로 완전히 끝났다는 뜻',
          '바울의 순교 이후 복음 전파가 중단되었다는 뜻',
          '성경에 29장은 없으나 하나님 나라의 사역이 오늘날 우리 교회를 통해 계속 이어지고 있다는 뜻'
        ],
        answer: 3,
        explanation: '행 1:3에서 시작된 하나님 나라 사역은 행 28:31에서 ‘담대하게 거침없이’ 전파됨으로 맺어지며, 이는 오늘날도 살아 계신 그리스도를 통해 우리 교회에서 ‘사도행전 29장’처럼 계속 이어짐을 뜻합니다.'
      }
    ]
  };

  let lmsCourses = [];
  let lmsLectures = [];
  let lmsMyProgress = {}; // { [lectureId]: progressRow }
  let lmsQuizzes = {}; // { [lectureId]: quizRow }
  let lmsMyQuizAttempts = {}; // { [lectureId]: attemptRow }
  let lmsProgressTableReady = true;
  let lmsQuizTablesReady = true;
  let activeQuizLecture = null;
  let activeQuizData = null;
  let activeQuizSubmitted = false;
  let activeCategory = 'ALL';
  let activeCourseId = null;
  let activeLectureId = null;
  let mountedLectureId = null;
  let activePlayer = null;
  let playerSessionToken = 0;
  let currentPlayingLecture = null;
  let currentPlaybackState = { seconds: 0, duration: 0, dirty: false };
  let lastProgressSaveTs = 0;
  let isMindmapOpen = false;
  let isLmsFullscreen = false;
  let isPdfSplitOpen = false;
  let currentSplitPdfSrc = '';

  // Elements: Academic Information System Modal
  const acadModal = document.getElementById('academicSystemModal');
  const closeAcadModalBtn = document.getElementById('closeAcadModalBtn');
  const acadRoleBadge = document.getElementById('acadRoleBadge');
  const acadMessage = document.getElementById('acadMessage');
  const acadTabBtns = document.querySelectorAll('.acad-tab[data-acad-tab]');
  const acadTabPanels = {
    notice: document.getElementById('acadTab-notice'),
    calendar: document.getElementById('acadTab-calendar'),
    community: document.getElementById('acadTab-community'),
    enrollment: document.getElementById('acadTab-enrollment'),
    grades: document.getElementById('acadTab-grades'),
    record: document.getElementById('acadTab-record')
  };
  const topCalendarLink = document.getElementById('topCalendarLink');

  const toggleNoticeFormBtn = document.getElementById('toggleNoticeFormBtn');
  const acadNoticeForm = document.getElementById('acadNoticeForm');
  const acadNoticeList = document.getElementById('acadNoticeList');

  const toggleCalendarFormBtn = document.getElementById('toggleCalendarFormBtn');
  const acadCalendarForm = document.getElementById('acadCalendarForm');
  const acadCalendarList = document.getElementById('acadCalendarList');

  const acadCommunityFilterBtns = document.querySelectorAll('#acadCommunityFilter [data-comm-filter]');
  const toggleCommunityFormBtn = document.getElementById('toggleCommunityFormBtn');
  const acadCommunityForm = document.getElementById('acadCommunityForm');
  const acadCommunityBoard = document.getElementById('acadCommunityBoard');
  const acadCommunityList = document.getElementById('acadCommunityList');

  const acadEnrolledCount = document.getElementById('acadEnrolledCount');
  const acadEnrolledCredits = document.getElementById('acadEnrolledCredits');
  const acadEnrollForm = document.getElementById('acadEnrollForm');
  const acadCourseSelect = document.getElementById('acadCourseSelect');
  const acadCreditSelect = document.getElementById('acadCreditSelect');
  const acadEnrollList = document.getElementById('acadEnrollList');

  const acadGradesTableBody = document.getElementById('acadGradesTableBody');
  const acadStaffGradesBody = document.getElementById('acadStaffGradesBody');
  const acadMyRecordGrid = document.getElementById('acadMyRecordGrid');
  const acadAdminUsersBody = document.getElementById('acadAdminUsersBody');

  const CURRENT_TERM = '2026-2학기';
  const GRADE_OPTIONS = ['수강중', 'A+', 'A', 'B+', 'B', 'C+', 'C', 'P', 'F'];
  const PROGRAM_OPTIONS = ['M.Div.', 'Th.M.', 'D.Min.', 'Th.D.', 'Ph.D.', 'MABS', 'MATS', 'DCC', 'BABS', 'Certificate'];
  const ACAD_STATUS_OPTIONS = ['재학', '휴학', '졸업', '수료', '제적'];

  let activeAcadTab = 'notice';
  let activeCommFilter = 'ALL';
  let acadPosts = [];
  let acadCourses = [];
  let acadEnrollments = [];
  let acadProfiles = [];
  let myAcadProfile = null;
  let lastAcadNotice = null;

  // Elements: Dedicated Faculty & Admin Dashboard Modal
  const headerAdminPortalBtn = document.getElementById('headerAdminPortalBtn');
  const headerPendingCount = document.getElementById('headerPendingCount');
  const adminModal = document.getElementById('adminPortalModal');
  const closeAdminModalBtn = document.getElementById('closeAdminModalBtn');
  const adminDashRoleBadge = document.getElementById('adminDashRoleBadge');
  const adminMessage = document.getElementById('adminMessage');
  const adminKpiPendingCard = document.getElementById('adminKpiPendingCard');
  const adminKpiPending = document.getElementById('adminKpiPending');
  const adminKpiUsers = document.getElementById('adminKpiUsers');
  const adminKpiCourses = document.getElementById('adminKpiCourses');
  const adminKpiLectures = document.getElementById('adminKpiLectures');
  const adminTabBtns = document.querySelectorAll('.admin-tab[data-admin-tab]');
  const adminTabPanels = {
    users: document.getElementById('adminTab-users'),
    lms: document.getElementById('adminTab-lms'),
    posts: document.getElementById('adminTab-posts'),
    grades: document.getElementById('adminTab-grades'),
    attendance: document.getElementById('adminTab-attendance')
  };
  const adminUserFilterPills = document.querySelectorAll('#adminUserFilterPills [data-user-filter]');
  const adminUserSearch = document.getElementById('adminUserSearch');
  const adminFacultyReadonlyNote = document.getElementById('adminFacultyReadonlyNote');
  const adminDashUsersBody = document.getElementById('adminDashUsersBody');
  const adminOpenLmsBtn = document.getElementById('adminOpenLmsBtn');
  const adminCourseForm = document.getElementById('adminCourseForm');
  const adminLectureForm = document.getElementById('adminLectureForm');
  const adminUploadModePills = document.querySelectorAll('#adminUploadModePills [data-upload-mode]');
  const adminLectureFileGroup = document.getElementById('adminLectureFileGroup');
  const adminUploadDropzone = document.getElementById('adminUploadDropzone');
  const adminLectureFileInput = document.getElementById('adminLectureFileInput');
  const adminUploadFileName = document.getElementById('adminUploadFileName');
  const adminUploadFileSize = document.getElementById('adminUploadFileSize');
  const adminUploadProgressWrap = document.getElementById('adminUploadProgressWrap');
  const adminUploadStatusText = document.getElementById('adminUploadStatusText');
  const adminUploadProgressFill = document.getElementById('adminUploadProgressFill');
  const adminUploadCancelBtn = document.getElementById('adminUploadCancelBtn');
  const adminLectureUrlInput = document.getElementById('adminLectureUrl');
  const adminLectureSubmitBtn = document.getElementById('adminLectureSubmitBtn');
  const adminLectureCourseSelect = document.getElementById('adminLectureCourseSelect');
  const adminRecentLectures = document.getElementById('adminRecentLectures');
  const adminPostForm = document.getElementById('adminPostForm');
  const adminPostBoard = document.getElementById('adminPostBoard');
  const adminPostDate = document.getElementById('adminPostDate');
  const adminRecentPosts = document.getElementById('adminRecentPosts');
  const adminGradeSearch = document.getElementById('adminGradeSearch');
  const adminDashGradesBody = document.getElementById('adminDashGradesBody');
  const adminAttendSetupNote = document.getElementById('adminAttendSetupNote');
  const adminAttendTotalCount = document.getElementById('adminAttendTotalCount');
  const adminAttendDoneCount = document.getElementById('adminAttendDoneCount');
  const adminAttendAvgPct = document.getElementById('adminAttendAvgPct');
  const adminAttendFilterPills = document.querySelectorAll('#adminAttendFilterPills [data-attend-filter]');
  const adminAttendCourseFilter = document.getElementById('adminAttendCourseFilter');
  const adminAttendSearch = document.getElementById('adminAttendSearch');
  const adminAttendRefreshBtn = document.getElementById('adminAttendRefreshBtn');
  const adminDashAttendanceBody = document.getElementById('adminDashAttendanceBody');

  // Elements: Admin Quiz & PDF Editor
  const adminQuizLectureSelect = document.getElementById('adminQuizLectureSelect');
  const adminQuizPdfUrl = document.getElementById('adminQuizPdfUrl');
  const adminQuizTitle = document.getElementById('adminQuizTitle');
  const adminQuizPassScore = document.getElementById('adminQuizPassScore');
  const adminQuizLoadSampleBtn = document.getElementById('adminQuizLoadSampleBtn');
  const adminQuizToggleJsonBtn = document.getElementById('adminQuizToggleJsonBtn');
  const adminQuizJsonWrap = document.getElementById('adminQuizJsonWrap');
  const adminQuizJsonInput = document.getElementById('adminQuizJsonInput');
  const adminQuizApplyJsonBtn = document.getElementById('adminQuizApplyJsonBtn');
  const adminQuizEditorList = document.getElementById('adminQuizEditorList');
  const adminQuizSaveBtn = document.getElementById('adminQuizSaveBtn');

  let activeAdminTab = 'users';
  let adminUserFilter = 'all';
  let adminAttendanceFilter = 'all';
  let adminLectureUploadMode = 'file';
  let activeTusUpload = null;
  let adminSelectedVideoFile = null;
  let adminProfiles = [];
  let adminCourses = [];
  let adminLectures = [];
  let adminPosts = [];
  let adminEnrollments = [];
  let adminProgressRows = [];
  let adminQuizzesMap = {};
  let adminQuizAttempts = [];
  let adminProgressSetupMissing = false;
  let lastAdminNotice = null;

  // Elements: SRS Official Info Reader Modal
  const infoModal = document.getElementById('infoPageModal');
  const closeInfoModalBtn = document.getElementById('closeInfoModalBtn');
  const infoModalTitle = document.getElementById('infoModalTitle');
  const infoModalSub = document.getElementById('infoModalSub');
  const infoCategoryTabs = document.getElementById('infoCategoryTabs');
  const infoSidebarList = document.getElementById('infoSidebarList');
  const infoArticleBody = document.getElementById('infoArticleBody');

  let activeInfoCategory = 'intro';
  let activeInfoPageId = 's1_1';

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
      (lmsModal && lmsModal.classList.contains('active')) ||
      (acadModal && acadModal.classList.contains('active')) ||
      (adminModal && adminModal.classList.contains('active')) ||
      (libModal && libModal.classList.contains('active')) ||
      (liveModal && liveModal.classList.contains('active')) ||
      (quizModal && quizModal.classList.contains('active')) ||
      (pdfModal && pdfModal.classList.contains('active')) ||
      (infoModal && infoModal.classList.contains('active'));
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
    if (action === 'records') {
      openAcademicModal('notice');
      return;
    }
    if (action === 'admin') {
      openAdminModal('users');
      return;
    }
    if (action === 'library') {
      openLibraryModal();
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

  function formatTimeSec(sec) {
    const total = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const mm = String(m).padStart(2, '0');
    const ss = String(s).padStart(2, '0');
    return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  function formatDateTimeShort(iso) {
    if (!iso) return '-';
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return String(iso).slice(0, 16).replace('T', ' ');
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const mi = String(d.getMinutes()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
    } catch (_) {
      return String(iso).slice(0, 10);
    }
  }

  function isMissingProgressTableError(error) {
    if (!error) return false;
    const code = String(error.code || '');
    const msg = String(error.message || '').toLowerCase();
    return code === '42P01' || code === 'PGRST205' || msg.includes('lecture_progress');
  }

  function updateSpeedButtonsUI() {
    if (!lmsSpeedControls) return;
    lmsSpeedControls.querySelectorAll('.lms-speed-btn').forEach((btn) => {
      const sp = Number(btn.getAttribute('data-speed'));
      btn.classList.toggle('active', Math.abs(sp - currentPlaybackRate) < 0.001);
    });
  }

  function applyPlaybackRateToPlayer(player, iframeEl, rate) {
    const safeRate = VALID_SPEEDS.includes(Number(rate)) ? Number(rate) : 1;
    try {
      if (player && typeof player.setPlaybackRate === 'function') {
        player.setPlaybackRate(safeRate);
      } else if (player && typeof player.send === 'function') {
        player.send({ method: 'setPlaybackRate', value: safeRate });
      }
    } catch (_) {}

    try {
      if (iframeEl && iframeEl.contentWindow) {
        iframeEl.contentWindow.postMessage(
          JSON.stringify({
            context: 'player.js',
            version: '0.0.11',
            method: 'setPlaybackRate',
            value: safeRate
          }),
          '*'
        );
      }
    } catch (_) {}
  }

  function updateCourseProgressSummaryUI() {
    if (!lmsCourseProgressSummary) return;
    const courseLectures = lmsLectures.filter((l) => l.course_id === activeCourseId);
    if (courseLectures.length === 0) {
      lmsCourseProgressSummary.classList.add('hidden');
      return;
    }
    const doneCount = courseLectures.filter((l) => Boolean(lmsMyProgress[l.id] && lmsMyProgress[l.id].completed)).length;
    lmsCourseProgressSummary.textContent = `${t('lms_course_progress_label')} ${doneCount}/${courseLectures.length}`;
    lmsCourseProgressSummary.classList.remove('hidden');
  }

  function isMissingQuizTableError(error) {
    if (!error) return false;
    const code = String(error.code || '');
    const msg = String(error.message || '').toLowerCase();
    return (
      code === '42P01' ||
      code === 'PGRST205' ||
      code === '42703' ||
      msg.includes('lecture_quizzes') ||
      msg.includes('quiz_attempts') ||
      msg.includes('summary_pdf_url')
    );
  }

  function isActsLessonOne(lecture) {
    if (!lecture) return false;
    const tStr = String(lecture.title || '');
    const uStr = String(lecture.embed_url || '');
    return /사도행전.*(1|01)|행\s*1\s*:\s*1/i.test(tStr) || uStr.includes('f02dddb7');
  }

  function sanitizePdfUrl(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return '';
    if (/^https?:\/\/[a-z0-9.-]+/i.test(trimmed)) return trimmed;
    if (/^[a-z0-9._/-]+\.pdf(\?.*)?$/i.test(trimmed) && !trimmed.includes('..')) return trimmed;
    return '';
  }

  function getLecturePdfUrl(lecture) {
    if (!lecture) return '';
    const dbUrl = sanitizePdfUrl(lecture.summary_pdf_url);
    if (dbUrl) return dbUrl;
    if (isActsLessonOne(lecture)) return DEFAULT_ACTS_01_PDF;
    return '';
  }

  function getLectureQuiz(lecture) {
    if (!lecture) return null;
    const dbQuiz = lmsQuizzes[lecture.id];
    if (dbQuiz && Array.isArray(dbQuiz.questions) && dbQuiz.questions.length > 0) {
      return dbQuiz;
    }
    if (isActsLessonOne(lecture)) {
      return {
        lecture_id: lecture.id,
        title: DEFAULT_ACTS_01_QUIZ.title,
        pass_score: DEFAULT_ACTS_01_QUIZ.pass_score,
        questions: DEFAULT_ACTS_01_QUIZ.questions
      };
    }
    return null;
  }

  function updateStudyActionsUI(lecture) {
    if (!lmsPdfBtn || !lmsQuizBtn) return;

    if (!lecture) {
      lmsPdfBtn.disabled = true;
      lmsQuizBtn.disabled = true;
      lmsQuizBtn.classList.remove('unlocked', 'passed');
      lmsQuizBtn.classList.add('locked');
      if (lmsQuizBtnIcon) lmsQuizBtnIcon.className = 'fa-solid fa-lock';
      if (lmsQuizBtnText) lmsQuizBtnText.textContent = t('lms_quiz_btn');
      if (lmsQuizStatusHint) {
        lmsQuizStatusHint.textContent = '';
        lmsQuizStatusHint.className = 'lms-quiz-status-hint';
      }
      return;
    }

    const pdfUrl = getLecturePdfUrl(lecture);
    lmsPdfBtn.disabled = !pdfUrl;
    if (!pdfUrl && isPdfSplitOpen) {
      setPdfSplitMode(false);
    } else {
      syncPdfBtnUI();
    }

    const quiz = getLectureQuiz(lecture);
    const prog = lmsMyProgress[lecture.id] || {};
    const pct = Math.min(100, Math.max(0, Number(prog.progress_percent) || 0));
    const attempt = lmsMyQuizAttempts[lecture.id] || null;
    const staff = isLmsManager();

    lmsQuizBtn.classList.remove('locked', 'unlocked', 'passed');

    if (!quiz) {
      lmsQuizBtn.disabled = true;
      lmsQuizBtn.classList.add('locked');
      if (lmsQuizBtnIcon) lmsQuizBtnIcon.className = 'fa-solid fa-circle-minus';
      if (lmsQuizBtnText) lmsQuizBtnText.textContent = t('lms_quiz_no_quiz');
      if (lmsQuizStatusHint) {
        lmsQuizStatusHint.textContent = '';
        lmsQuizStatusHint.className = 'lms-quiz-status-hint';
      }
      return;
    }

    lmsQuizBtn.disabled = false;
    const qCount = quiz.questions.length;
    const quizLabel = `${t('lms_quiz_btn').replace(/\s*\([^)]*\)/, '')} (${qCount})`;

    if (attempt && attempt.passed) {
      lmsQuizBtn.classList.add('passed');
      if (lmsQuizBtnIcon) lmsQuizBtnIcon.className = 'fa-solid fa-circle-check';
      if (lmsQuizBtnText) lmsQuizBtnText.textContent = `${quizLabel} · ${attempt.score}${t('quiz_score_fmt')}`;
      if (lmsQuizStatusHint) {
        lmsQuizStatusHint.textContent = `${t('lms_quiz_passed_hint')} (${attempt.correct_count}/${attempt.total_questions})`;
        lmsQuizStatusHint.className = 'lms-quiz-status-hint passed';
      }
    } else if (pct >= 100 || staff) {
      lmsQuizBtn.classList.add('unlocked');
      if (lmsQuizBtnIcon) lmsQuizBtnIcon.className = 'fa-solid fa-clipboard-question';
      if (lmsQuizBtnText) {
        lmsQuizBtnText.textContent = attempt
          ? `${quizLabel} · ${attempt.score}${t('quiz_score_fmt')}`
          : quizLabel;
      }
      if (lmsQuizStatusHint) {
        lmsQuizStatusHint.textContent =
          pct >= 100 ? t('lms_quiz_unlocked_hint') : t('lms_quiz_preview_hint');
        lmsQuizStatusHint.className = 'lms-quiz-status-hint ready';
      }
    } else {
      lmsQuizBtn.classList.add('locked');
      if (lmsQuizBtnIcon) lmsQuizBtnIcon.className = 'fa-solid fa-lock';
      if (lmsQuizBtnText) lmsQuizBtnText.textContent = quizLabel;
      if (lmsQuizStatusHint) {
        lmsQuizStatusHint.textContent = `${t('lms_quiz_locked_hint')} (${pct}%)`;
        lmsQuizStatusHint.className = 'lms-quiz-status-hint';
      }
    }
  }

  function showQuizMessage(message, type = 'info') {
    if (!quizMessage) return;
    if (!message) {
      quizMessage.classList.add('hidden');
      quizMessage.textContent = '';
      quizMessage.classList.remove('success', 'error', 'info');
      return;
    }
    quizMessage.textContent = message;
    quizMessage.classList.remove('hidden', 'success', 'error', 'info');
    quizMessage.classList.add(type);
  }

  function renderQuizQuestions(quiz, previousAnswers = null, graded = false) {
    if (!quizQuestionsContainer || !quiz) return;
    quizQuestionsContainer.innerHTML = '';

    quiz.questions.forEach((q, idx) => {
      const card = document.createElement('div');
      card.className = 'quiz-q-card';
      card.setAttribute('data-q-index', String(idx));

      const selectedVal =
        Array.isArray(previousAnswers) && typeof previousAnswers[idx] === 'number'
          ? previousAnswers[idx]
          : null;
      const isCorrect = graded && selectedVal === Number(q.answer);
      if (graded) {
        card.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
      }

      const title = document.createElement('div');
      title.className = 'quiz-q-title';
      const numBadge = document.createElement('span');
      numBadge.className = 'quiz-q-num';
      numBadge.textContent = String(idx + 1);
      const qText = document.createElement('span');
      qText.textContent = q.question || '';
      title.append(numBadge, qText);
      card.appendChild(title);

      const optsWrap = document.createElement('div');
      optsWrap.className = 'quiz-options-list';
      (Array.isArray(q.options) ? q.options : []).forEach((optText, optIdx) => {
        const label = document.createElement('label');
        label.className = 'quiz-opt-label';
        if (graded) {
          if (optIdx === Number(q.answer)) label.classList.add('correct');
          else if (selectedVal === optIdx && optIdx !== Number(q.answer)) label.classList.add('wrong');
        }

        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = `srs_quiz_q_${idx}`;
        radio.value = String(optIdx);
        if (selectedVal === optIdx) radio.checked = true;
        if (graded) radio.disabled = true;

        const txt = document.createElement('span');
        txt.textContent = optText;
        label.append(radio, txt);
        optsWrap.appendChild(label);
      });
      card.appendChild(optsWrap);

      if (graded && q.explanation) {
        const exp = document.createElement('div');
        exp.className = 'quiz-explanation-box';
        const strong = document.createElement('strong');
        strong.textContent = `${t('quiz_explanation_label')}: `;
        const body = document.createElement('span');
        body.textContent = q.explanation;
        exp.append(strong, body);
        card.appendChild(exp);
      }

      quizQuestionsContainer.appendChild(card);
    });
  }

  function openQuizModal(lecture) {
    if (!quizModal || !lecture) return;
    const quiz = getLectureQuiz(lecture);
    if (!quiz) return;

    const prog = lmsMyProgress[lecture.id] || {};
    const pct = Math.min(100, Math.max(0, Number(prog.progress_percent) || 0));
    if (pct < 100 && !isLmsManager()) {
      showLmsMessage(t('lms_quiz_need_100_alert'), 'info');
      return;
    }

    activeQuizLecture = lecture;
    activeQuizData = quiz;
    activeQuizSubmitted = false;
    showQuizMessage('');

    if (quizModalTitle) quizModalTitle.textContent = quiz.title || lecture.title;
    if (quizModalSub) {
      quizModalSub.textContent =
        pct >= 100 ? t('quiz_modal_sub') : t('lms_quiz_preview_hint');
    }

    const prevAttempt = lmsMyQuizAttempts[lecture.id] || null;
    if (quizModalScoreBadge) {
      if (prevAttempt) {
        quizModalScoreBadge.textContent = `${prevAttempt.score}${t('quiz_score_fmt')} · ${prevAttempt.passed ? t('quiz_pass_badge') : t('quiz_fail_badge')}`;
        quizModalScoreBadge.className = `role-badge lms-header-role ${prevAttempt.passed ? 'role-faculty' : 'role-pending'}`;
        quizModalScoreBadge.classList.remove('hidden');
      } else {
        quizModalScoreBadge.classList.add('hidden');
      }
    }

    if (quizResultBanner) {
      quizResultBanner.classList.add('hidden');
      quizResultBanner.className = 'quiz-result-banner hidden';
      quizResultBanner.innerHTML = '';
    }
    if (quizSubmitBtn) quizSubmitBtn.classList.remove('hidden');
    if (quizRetryBtn) quizRetryBtn.classList.add('hidden');

    renderQuizQuestions(quiz, null, false);
    quizModal.classList.add('active');
    syncBodyScrollLock();
  }

  function closeQuizModal() {
    if (!quizModal) return;
    quizModal.classList.remove('active');
    activeQuizLecture = null;
    activeQuizData = null;
    syncBodyScrollLock();
  }

  async function submitActiveQuiz() {
    if (!activeQuizData || !activeQuizLecture || !quizQuestionsContainer) return;
    showQuizMessage('');

    const total = activeQuizData.questions.length;
    const answers = [];
    let firstUnanswered = null;

    for (let i = 0; i < total; i += 1) {
      const checked = quizQuestionsContainer.querySelector(`input[name="srs_quiz_q_${i}"]:checked`);
      const card = quizQuestionsContainer.querySelector(`.quiz-q-card[data-q-index="${i}"]`);
      if (!checked) {
        if (card) card.classList.add('unanswered');
        if (!firstUnanswered) firstUnanswered = card;
        answers.push(null);
      } else {
        if (card) card.classList.remove('unanswered');
        answers.push(Number(checked.value));
      }
    }

    if (firstUnanswered) {
      showQuizMessage(t('quiz_answer_all_warn'), 'error');
      firstUnanswered.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    let correctCount = 0;
    activeQuizData.questions.forEach((q, i) => {
      if (answers[i] === Number(q.answer)) correctCount += 1;
    });
    const score = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const passScore = Number(activeQuizData.pass_score) || 70;
    const passed = score >= passScore;

    activeQuizSubmitted = true;
    renderQuizQuestions(activeQuizData, answers, true);

    if (quizResultBanner) {
      quizResultBanner.className = `quiz-result-banner ${passed ? 'passed' : 'failed'}`;
      quizResultBanner.innerHTML = '';
      const left = document.createElement('div');
      const badge = document.createElement('span');
      badge.className = `grade-pill${passed ? ' done' : ' warn'}`;
      badge.textContent = passed ? t('quiz_pass_badge') : t('quiz_fail_badge');
      const msg = document.createElement('span');
      msg.style.marginLeft = '0.5rem';
      msg.textContent = `${correctCount} / ${total} (${passScore}${t('quiz_score_fmt')}+)`;
      left.append(badge, msg);
      const scoreEl = document.createElement('div');
      scoreEl.className = 'quiz-result-score';
      scoreEl.textContent = `${score}${t('quiz_score_fmt')}`;
      quizResultBanner.append(left, scoreEl);
      quizResultBanner.classList.remove('hidden');
      quizResultBanner.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (quizModalScoreBadge) {
      quizModalScoreBadge.textContent = `${score}${t('quiz_score_fmt')} · ${passed ? t('quiz_pass_badge') : t('quiz_fail_badge')}`;
      quizModalScoreBadge.className = `role-badge lms-header-role ${passed ? 'role-faculty' : 'role-pending'}`;
      quizModalScoreBadge.classList.remove('hidden');
    }
    if (quizSubmitBtn) quizSubmitBtn.classList.add('hidden');
    if (quizRetryBtn) quizRetryBtn.classList.remove('hidden');

    if (currentSession && currentSession.user) {
      const prev = lmsMyQuizAttempts[activeQuizLecture.id];
      const keepBest = prev && Number(prev.score) > score;
      const attemptRow = {
        user_id: currentSession.user.id,
        lecture_id: activeQuizLecture.id,
        course_id: activeQuizLecture.course_id,
        score: keepBest ? prev.score : score,
        correct_count: keepBest ? prev.correct_count : correctCount,
        total_questions: total,
        passed: Boolean(passed || (prev && prev.passed)),
        answers,
        submitted_at: new Date().toISOString()
      };
      lmsMyQuizAttempts[activeQuizLecture.id] = attemptRow;

      if (supabaseClient && lmsQuizTablesReady) {
        try {
          const { error } = await supabaseClient
            .from('quiz_attempts')
            .upsert(attemptRow, { onConflict: 'user_id,lecture_id' });
          if (error) {
            if (isMissingQuizTableError(error)) lmsQuizTablesReady = false;
          } else {
            showQuizMessage(t('quiz_saved_ok'), 'success');
          }
        } catch (_) {}
      }
    }

    updateStudyActionsUI(activeQuizLecture);
  }

  function buildInlinePdfSrc(url) {
    if (!url) return '';
    // Use the companion HTML study guide for local docs/*.pdf so MacBook Safari & touch devices scroll smoothly
    if (/^docs\/.+\.pdf$/i.test(url.trim())) {
      return url.trim().replace(/\.pdf$/i, '.html');
    }
    return url.includes('#') ? url : `${url}#navpanes=0&view=FitH`;
  }

  function syncPdfBtnUI() {
    if (!lmsPdfBtn) return;
    lmsPdfBtn.classList.toggle('active-split', isPdfSplitOpen);
    const icon = lmsPdfBtn.querySelector('i');
    const span = lmsPdfBtn.querySelector('span');
    if (icon) {
      icon.className = isPdfSplitOpen ? 'fa-solid fa-arrow-left' : 'fa-solid fa-file-pdf';
    }
    if (span) {
      span.textContent = isPdfSplitOpen ? t('lms_pdf_back_btn') : t('lms_summary_pdf_btn');
    }
  }

  function setPdfSplitMode(open, lecture = null) {
    if (!open) {
      isPdfSplitOpen = false;
      currentSplitPdfSrc = '';
      if (lmsClassroomLayout) lmsClassroomLayout.classList.remove('pdf-split-mode');
      if (lmsPdfSplitPanel) lmsPdfSplitPanel.classList.add('hidden');
      if (lmsPdfSplitFrame) lmsPdfSplitFrame.src = '';
      syncPdfBtnUI();
      return;
    }

    const targetLecture = lecture || lmsLectures.find((l) => l.id === activeLectureId);
    const pdfUrl = getLecturePdfUrl(targetLecture);
    if (!targetLecture || !pdfUrl) {
      setPdfSplitMode(false);
      return;
    }

    isPdfSplitOpen = true;
    if (lmsClassroomLayout) lmsClassroomLayout.classList.add('pdf-split-mode');
    if (lmsPdfSplitPanel) lmsPdfSplitPanel.classList.remove('hidden');
    if (lmsPdfSplitTitle) {
      lmsPdfSplitTitle.textContent = `${targetLecture.title} · ${t('lms_summary_pdf_btn')}`;
    }
    if (lmsPdfSplitDownloadLink) lmsPdfSplitDownloadLink.href = pdfUrl;
    const inlineSrc = buildInlinePdfSrc(pdfUrl);
    if (lmsPdfSplitFrame && currentSplitPdfSrc !== inlineSrc) {
      lmsPdfSplitFrame.src = inlineSrc;
      currentSplitPdfSrc = inlineSrc;
    }
    syncPdfBtnUI();
  }

  function openPdfModal(lecture) {
    setPdfSplitMode(true, lecture);
  }

  function closePdfModal() {
    if (!pdfModal) return;
    pdfModal.classList.remove('active');
    if (pdfViewerFrame) pdfViewerFrame.src = '';
    syncBodyScrollLock();
  }

  // =========================================================================
  // Digital Theological Library Modal (Bookshelf + PDF Upload & Reader)
  // =========================================================================
  function showLibMessage(message, type = 'info') {
    if (!libMessage) return;
    if (!message) {
      libMessage.classList.add('hidden');
      libMessage.textContent = '';
      libMessage.classList.remove('success', 'error', 'info');
      return;
    }
    libMessage.textContent = message;
    libMessage.classList.remove('hidden', 'success', 'error', 'info');
    libMessage.classList.add(type);
  }

  function generateAutoBookCoverBlob(title, author, category) {
    return new Promise((resolve) => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 360;
        canvas.height = 480;
        const ctx = canvas.getContext('2d');
        const palettes = [
          ['#09172A', '#17365D'],
          ['#450A0A', '#7F1D1D'],
          ['#064E3B', '#047857'],
          ['#27272A', '#3F3F46']
        ];
        const idx = Math.abs(String(title || '').length + String(category || '').length) % palettes.length;
        const [c1, c2] = palettes[idx];

        const grad = ctx.createLinearGradient(0, 0, 360, 480);
        grad.addColorStop(0, c1);
        grad.addColorStop(1, c2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 360, 480);

        // Spine shadow
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(0, 0, 22, 480);

        // Gold border frame
        ctx.strokeStyle = '#C5A059';
        ctx.lineWidth = 3;
        ctx.strokeRect(32, 24, 304, 432);
        ctx.lineWidth = 1;
        ctx.strokeRect(40, 32, 288, 416);

        // Category top label
        ctx.fillStyle = '#E7C986';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(category || 'SRS LIBRARY').toUpperCase(), 184, 72);

        // Wrapped Title
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 24px Georgia, serif';
        const words = String(title || 'Theological Work').split(/\s+/);
        const lines = [];
        let line = '';
        words.forEach((w) => {
          const test = line ? `${line} ${w}` : w;
          if (ctx.measureText(test).width > 240 && line) {
            lines.push(line);
            line = w;
          } else {
            line = test;
          }
        });
        if (line) lines.push(line);

        let y = 175;
        lines.slice(0, 5).forEach((ln) => {
          ctx.fillText(ln, 184, y);
          y += 34;
        });

        // Gold divider
        ctx.strokeStyle = '#C5A059';
        ctx.beginPath();
        ctx.moveTo(110, 365);
        ctx.lineTo(258, 365);
        ctx.stroke();

        // Author & Seminary footer
        ctx.fillStyle = '#E2E8F0';
        ctx.font = '600 16px sans-serif';
        ctx.fillText(String(author || 'Southwestern Reformed Seminary').slice(0, 32), 184, 398);

        ctx.fillStyle = '#C5A059';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('SOLI DEO GLORIA · SRS ARCHIVE', 184, 430);

        canvas.toBlob((blob) => resolve(blob), 'image/png');
      } catch (_) {
        resolve(null);
      }
    });
  }

  function renderLibraryBooks() {
    if (!libBooksGrid) return;
    libBooksGrid.innerHTML = '';

    const q = (libSearchInput ? libSearchInput.value : '').trim().toLowerCase();
    const filtered = libBooks.filter((b) => {
      if (activeLibCategory !== 'ALL' && b.category !== activeLibCategory) return false;
      if (!q) return true;
      return (
        String(b.title || '').toLowerCase().includes(q) ||
        String(b.author || '').toLowerCase().includes(q) ||
        String(b.category || '').toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'lms-empty-text';
      empty.textContent = t('lib_empty');
      libBooksGrid.appendChild(empty);
      return;
    }

    const canManage = isLmsManager();
    filtered.forEach((book) => {
      const card = document.createElement('article');
      card.className = 'lib-book-card';

      const cover = document.createElement('div');
      cover.className = 'lib-book-cover';
      if (book.thumbnail_url) {
        const img = document.createElement('img');
        img.src = book.thumbnail_url;
        img.alt = book.title;
        img.loading = 'lazy';
        cover.appendChild(img);
      }
      const catTag = document.createElement('span');
      catTag.className = 'lib-book-cat-tag';
      catTag.textContent = book.category || '기타';
      cover.appendChild(catTag);

      const info = document.createElement('div');
      info.className = 'lib-book-info';
      const titleEl = document.createElement('h5');
      titleEl.className = 'lib-book-title';
      titleEl.textContent = book.title;
      const authorEl = document.createElement('p');
      authorEl.className = 'lib-book-author';
      authorEl.textContent = book.author || 'Southwestern Reformed Seminary';

      const actions = document.createElement('div');
      actions.className = 'lib-book-actions';

      const readBtn = document.createElement('button');
      readBtn.type = 'button';
      readBtn.className = 'btn btn-primary';
      readBtn.innerHTML = `<i class="fa-solid fa-book-open"></i> <span>${t('lib_read_btn')}</span>`;
      readBtn.addEventListener('click', () => {
        if (!pdfModal || !book.pdf_url) return;
        if (pdfModalTitle) pdfModalTitle.textContent = book.title;
        if (pdfModalSub) pdfModalSub.textContent = book.author || t('quick_library');
        if (pdfExternalLink) pdfExternalLink.href = book.pdf_url;
        if (pdfViewerFrame) pdfViewerFrame.src = book.pdf_url;
        pdfModal.classList.add('active');
        syncBodyScrollLock();
      });
      actions.appendChild(readBtn);

      const dlLink = document.createElement('a');
      dlLink.href = book.pdf_url;
      dlLink.target = '_blank';
      dlLink.rel = 'noopener noreferrer';
      dlLink.className = 'btn btn-outline';
      dlLink.innerHTML = `<i class="fa-solid fa-download"></i>`;
      dlLink.title = t('lms_pdf_download_btn');
      actions.appendChild(dlLink);

      if (canManage) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'lms-delete-btn';
        delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
        delBtn.addEventListener('click', async () => {
          if (!supabaseClient) return;
          const { error } = await supabaseClient.from('library_books').delete().eq('id', book.id);
          if (error) {
            showLibMessage(error.message, 'error');
            return;
          }
          libBooks = libBooks.filter((x) => x.id !== book.id);
          renderLibraryBooks();
        });
        actions.appendChild(delBtn);
      }

      info.append(titleEl, authorEl, actions);
      card.append(cover, info);
      libBooksGrid.appendChild(card);
    });
  }

  async function loadLibraryBooks() {
    if (!supabaseClient) return;
    showLibMessage('');
    try {
      const { data, error } = await supabaseClient
        .from('library_books')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        showLibMessage(t('lib_setup_err'), 'error');
        libBooks = [];
      } else {
        libBooks = data || [];
      }
    } catch (_) {
      showLibMessage(t('lib_setup_err'), 'error');
      libBooks = [];
    }
    renderLibraryBooks();
  }

  function setPortalHash(hashName) {
    try {
      if (window.location.hash !== '#' + hashName) {
        history.replaceState(null, '', '#' + hashName);
      }
    } catch (_) {}
  }

  function clearPortalHash(hashName) {
    try {
      if (window.location.hash === '#' + hashName) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch (_) {}
  }

  function openLibraryModal() {
    if (!libModal) return;
    setPortalHash('library');
    libModal.classList.add('active');
    syncBodyScrollLock();
    loadLibraryBooks();
  }

  function closeLibraryModal() {
    if (!libModal) return;
    clearPortalHash('library');
    libModal.classList.remove('active');
    if (libUploadForm) libUploadForm.classList.add('hidden');
    syncBodyScrollLock();
  }

  // =========================================================================
  // Live Video Classroom (Daily.co) + Supabase Realtime Interactive Whiteboard
  // =========================================================================
  function showLiveMessage(message, type = 'info') {
    if (!liveMessage) return;
    if (!message) {
      liveMessage.classList.add('hidden');
      liveMessage.textContent = '';
      liveMessage.classList.remove('success', 'error', 'info');
      return;
    }
    liveMessage.textContent = message;
    liveMessage.classList.remove('hidden', 'success', 'error', 'info');
    liveMessage.classList.add(type);
  }

  function resizeLiveCanvas(preserveDrawing = true) {
    if (!liveCanvas || !liveCanvasWrap) return;
    const rect = liveCanvasWrap.getBoundingClientRect();
    const newW = Math.max(1, Math.floor(rect.width));
    const newH = Math.max(1, Math.floor(rect.height));
    if (liveCanvas.width === newW && liveCanvas.height === newH) return;

    let snapshot = null;
    if (preserveDrawing && liveCanvas.width > 0 && liveCanvas.height > 0) {
      snapshot = document.createElement('canvas');
      snapshot.width = liveCanvas.width;
      snapshot.height = liveCanvas.height;
      const sCtx = snapshot.getContext('2d');
      if (sCtx) sCtx.drawImage(liveCanvas, 0, 0);
    }

    liveCanvas.width = newW;
    liveCanvas.height = newH;

    if (snapshot) {
      const ctx = liveCanvas.getContext('2d');
      if (ctx) ctx.drawImage(snapshot, 0, 0, newW, newH);
    }
  }

  function drawNormalizedStroke(seg) {
    if (!liveCanvas || !seg) return;
    const ctx = liveCanvas.getContext('2d');
    if (!ctx) return;
    const w = liveCanvas.width || 1;
    const h = liveCanvas.height || 1;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(seg.x0 * w, seg.y0 * h);
    ctx.lineTo(seg.x1 * w, seg.y1 * h);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(1, Number(seg.size) || 4);
    ctx.strokeStyle = seg.erase ? '#FFFFFF' : (seg.color || '#0F172A');
    ctx.stroke();
    ctx.restore();
  }

  function clearLocalWhiteboard() {
    if (!liveCanvas) return;
    const ctx = liveCanvas.getContext('2d');
    if (ctx) ctx.clearRect(0, 0, liveCanvas.width, liveCanvas.height);
  }

  function getNormalizedCanvasPoint(evt) {
    const rect = liveCanvas.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (evt.clientX - rect.left) / (rect.width || 1)));
    const y = Math.min(1, Math.max(0, (evt.clientY - rect.top) / (rect.height || 1)));
    return { x, y };
  }

  function subscribeLiveBoardChannel(courseId) {
    if (!supabaseClient) return;
    if (liveBoardChannel) {
      try {
        supabaseClient.removeChannel(liveBoardChannel);
      } catch (_) {}
      liveBoardChannel = null;
    }

    const roomKey = `srs-live-board-${courseId || 'general'}`;
    liveBoardChannel = supabaseClient
      .channel(roomKey, { config: { broadcast: { self: false } } })
      .on('broadcast', { event: 'stroke' }, ({ payload }) => {
        drawNormalizedStroke(payload);
      })
      .on('broadcast', { event: 'clear' }, () => {
        clearLocalWhiteboard();
      })
      .subscribe();
  }

  function buildDailyEmbedUrl(rawUrl) {
    const safe = sanitizeHttpUrl(rawUrl);
    if (!safe) return '';
    try {
      const u = new URL(safe);
      if (u.hostname.includes('daily.co') && !u.searchParams.has('userName')) {
        const displayName = currentDisplayName || (currentSession && currentSession.user ? currentSession.user.email : 'SRS Student');
        u.searchParams.set('userName', displayName);
      }
      return u.toString();
    } catch (_) {
      return safe;
    }
  }

  function renderLiveVideoPane(course) {
    const rawUrl = course && course.live_room_url ? String(course.live_room_url).trim() : '';
    const embedUrl = buildDailyEmbedUrl(rawUrl);
    if (liveRoomUrlInput) liveRoomUrlInput.value = rawUrl;

    if (embedUrl) {
      if (liveRoomEmpty) liveRoomEmpty.classList.add('hidden');
      if (liveVideoFrame) {
        if (liveVideoFrame.getAttribute('src') !== embedUrl) {
          liveVideoFrame.src = embedUrl;
        }
        liveVideoFrame.classList.remove('hidden');
      }
    } else {
      if (liveVideoFrame) {
        liveVideoFrame.src = '';
        liveVideoFrame.classList.add('hidden');
      }
      if (liveRoomEmpty) liveRoomEmpty.classList.remove('hidden');
    }
  }

  async function recordLiveAttendance(courseId) {
    if (!supabaseClient || !currentSession || !currentSession.user || !courseId) return;
    try {
      await supabaseClient.from('live_attendance').insert([{
        user_id: currentSession.user.id,
        course_id: courseId
      }]);
    } catch (_) {}
  }

  function openLiveClassroom() {
    if (!liveModal) return;
    const course = lmsCourses.find((c) => c.id === activeCourseId) || null;
    liveActiveCourseId = course ? course.id : 'general';
    showLiveMessage('');
    if (liveModalTitle) {
      liveModalTitle.textContent = course
        ? `${course.title} · ${t('live_open_btn')}`
        : t('live_modal_title');
    }
    if (liveRoomUrlForm) liveRoomUrlForm.classList.add('hidden');
    renderLiveVideoPane(course);
    liveModal.classList.add('active');
    syncBodyScrollLock();

    requestAnimationFrame(() => {
      resizeLiveCanvas(false);
    });
    subscribeLiveBoardChannel(liveActiveCourseId);
    if (course) recordLiveAttendance(course.id);
  }

  function closeLiveClassroom() {
    if (!liveModal) return;
    if (liveBoardChannel && supabaseClient) {
      try {
        supabaseClient.removeChannel(liveBoardChannel);
      } catch (_) {}
      liveBoardChannel = null;
    }
    if (liveVideoFrame) {
      liveVideoFrame.src = '';
      liveVideoFrame.classList.add('hidden');
    }
    liveModal.classList.remove('active');
    syncBodyScrollLock();
  }

  function updateNowPlayingProgressUI(lecture) {
    if (!lecture) {
      if (lmsPlayerProgressFill) lmsPlayerProgressFill.style.width = '0%';
      if (lmsCurrentProgressBadge) {
        lmsCurrentProgressBadge.textContent = `${t('lms_progress_label')} 0% · 00:00 / 00:00`;
      }
      if (lmsCompletedPill) lmsCompletedPill.classList.add('hidden');
      if (lmsResumeHint) {
        lmsResumeHint.classList.add('hidden');
        lmsResumeHint.textContent = '';
      }
      if (lmsRestartBtn) lmsRestartBtn.classList.add('hidden');
      updateStudyActionsUI(null);
      return;
    }

    const row = lmsMyProgress[lecture.id] || {};
    const pct = Math.min(100, Math.max(0, Number(row.progress_percent) || 0));
    const dur = Math.max(0, Number(currentPlaybackState.duration) || Number(row.duration_sec) || 0);
    const pos = Math.max(
      0,
      mountedLectureId === lecture.id && currentPlaybackState.seconds > 0
        ? currentPlaybackState.seconds
        : Number(row.last_position_sec) || 0
    );

    if (lmsPlayerProgressFill) lmsPlayerProgressFill.style.width = `${pct}%`;
    if (lmsCurrentProgressBadge) {
      lmsCurrentProgressBadge.textContent = `${t('lms_progress_label')} ${pct}% · ${formatTimeSec(pos)} / ${formatTimeSec(dur)}`;
    }
    if (lmsCompletedPill) lmsCompletedPill.classList.toggle('hidden', !row.completed);
    if (lmsRestartBtn) lmsRestartBtn.classList.remove('hidden');
    updateStudyActionsUI(lecture);
  }

  function updatePlaylistItemProgressUI(lectureId) {
    if (!lmsLectureList) return;
    const item = lmsLectureList.querySelector(`.lms-lecture-item[data-lecture-id="${lectureId}"]`);
    if (!item) return;

    const prog = lmsMyProgress[lectureId] || {};
    const pct = Math.min(100, Math.max(0, Number(prog.progress_percent) || 0));
    const completed = Boolean(prog.completed);
    const lastPos = Math.floor(Number(prog.last_position_sec) || 0);

    const fill = item.querySelector('.lms-lec-progress-fill');
    if (fill) {
      fill.style.width = `${pct}%`;
      fill.classList.toggle('done', completed);
    }

    const pctEl = item.querySelector('.lms-lec-pct');
    if (pctEl) pctEl.textContent = `${pct}%`;

    const resumeEl = item.querySelector('.lms-lec-resume-text');
    if (resumeEl) {
      if (lastPos > 3 && !completed) {
        resumeEl.textContent = `· ${t('lms_resumed_from')} ${formatTimeSec(lastPos)}`;
        resumeEl.classList.remove('hidden');
      } else {
        resumeEl.textContent = '';
        resumeEl.classList.add('hidden');
      }
    }

    const doneEl = item.querySelector('.lms-lec-done-badge');
    if (doneEl) doneEl.classList.toggle('hidden', !completed);
  }

  async function saveLectureProgress(lecture, seconds, duration, options = {}) {
    if (!lecture || !currentSession || !currentSession.user) return;
    const safeDur = Math.max(0, Number(duration) || 0);
    const safeSec = Math.max(0, Number(seconds) || 0);
    if (safeDur <= 0 && !options.forceCompleted) return;

    const prev = lmsMyProgress[lecture.id] || {};
    let rawPct = safeDur > 0 ? Math.min(100, Math.max(0, Math.round((safeSec / safeDur) * 100))) : 0;
    const prevPct = Number(prev.progress_percent) || 0;
    // Snap to 100% within the last 3 seconds or at 98%+ so the quiz reliably unlocks
    if (options.forceCompleted || (safeDur > 0 && (safeSec >= safeDur - 3 || rawPct >= 98))) {
      rawPct = 100;
    }
    const progressPercent = Math.max(prevPct, rawPct);
    const justHit100 = prevPct < 100 && progressPercent >= 100;
    const wasCompleted = Boolean(prev.completed);
    const completed = wasCompleted || Boolean(options.forceCompleted) || progressPercent >= 80;
    const justCompleted = !wasCompleted && completed;
    const lastPositionSec =
      options.forceCompleted || (safeDur > 0 && safeSec >= safeDur - 5) ? 0 : Math.floor(safeSec);
    const nowIso = new Date().toISOString();
    const completedAt = prev.completed_at || (completed ? nowIso : null);

    const record = {
      user_id: currentSession.user.id,
      lecture_id: lecture.id,
      course_id: lecture.course_id,
      last_position_sec: lastPositionSec,
      duration_sec: Math.round(safeDur),
      progress_percent: progressPercent,
      completed,
      completed_at: completedAt,
      updated_at: nowIso
    };

    lmsMyProgress[lecture.id] = record;
    currentPlaybackState.dirty = true;

    updateNowPlayingProgressUI(lecture);
    updatePlaylistItemProgressUI(lecture.id);
    if (justCompleted) updateCourseProgressSummaryUI();

    if (!supabaseClient || !lmsProgressTableReady) return;

    const now = Date.now();
    const shouldPersist =
      Boolean(options.immediate) || justCompleted || justHit100 || now - lastProgressSaveTs >= 12000;
    if (!shouldPersist) return;

    lastProgressSaveTs = now;
    currentPlaybackState.dirty = false;

    try {
      const { error } = await supabaseClient
        .from('lecture_progress')
        .upsert(record, { onConflict: 'user_id,lecture_id' });
      if (error) {
        if (isMissingProgressTableError(error)) {
          lmsProgressTableReady = false;
        }
      }
    } catch (_) {
      // Keep playback smooth even if network temporarily drops
    }
  }

  function flushActiveLectureProgress(immediate = true) {
    if (!currentPlayingLecture) return;
    if (!currentPlaybackState.dirty && !immediate) return;
    if (currentPlaybackState.duration <= 0) return;
    saveLectureProgress(
      currentPlayingLecture,
      currentPlaybackState.seconds,
      currentPlaybackState.duration,
      { immediate: true }
    );
  }

  function teardownLmsPlayer() {
    flushActiveLectureProgress(true);
    playerSessionToken += 1;
    activePlayer = null;
    mountedLectureId = null;
    currentPlayingLecture = null;
    currentPlaybackState = { seconds: 0, duration: 0, dirty: false };
    if (lmsVideoFrameEl && lmsVideoFrameEl.parentNode) {
      lmsVideoFrameEl.src = '';
      lmsVideoFrameEl.classList.add('hidden');
    }
    if (lmsResumeHint) {
      lmsResumeHint.classList.add('hidden');
      lmsResumeHint.textContent = '';
    }
  }

  function mountLecturePlayer(lecture) {
    if (!lmsPlayerWrap || !lecture) return;

    flushActiveLectureProgress(true);
    playerSessionToken += 1;
    const token = playerSessionToken;

    mountedLectureId = lecture.id;
    currentPlayingLecture = lecture;
    const saved = lmsMyProgress[lecture.id] || {};
    const savedPos = Number(saved.last_position_sec) || 0;
    const savedDur = Number(saved.duration_sec) || 0;
    currentPlaybackState = { seconds: savedPos, duration: savedDur, dirty: false };
    lastProgressSaveTs = Date.now();

    if (lmsResumeHint) {
      lmsResumeHint.classList.add('hidden');
      lmsResumeHint.textContent = '';
    }

    // Recreate iframe cleanly so Player.js binds fresh without stale listeners
    if (lmsVideoFrameEl && lmsVideoFrameEl.parentNode) {
      lmsVideoFrameEl.parentNode.removeChild(lmsVideoFrameEl);
    }

    const iframe = document.createElement('iframe');
    iframe.id = 'lmsVideoFrame';
    iframe.src = lecture.embed_url;
    iframe.loading = 'eager';
    iframe.setAttribute('allow', 'accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen;');
    iframe.setAttribute('allowfullscreen', 'true');
    iframe.title = lecture.title || 'SRS Lecture Video Player';
    lmsPlayerWrap.appendChild(iframe);
    lmsVideoFrameEl = iframe;

    if (window.playerjs && typeof window.playerjs.Player === 'function') {
      try {
        const player = new window.playerjs.Player(iframe);
        activePlayer = player;
        let didResume = false;

        player.on('ready', () => {
          if (token !== playerSessionToken) return;
          applyPlaybackRateToPlayer(player, iframe, currentPlaybackRate);

          if (!didResume && savedPos > 3 && (savedDur <= 0 || savedPos < savedDur - 5)) {
            didResume = true;
            try {
              player.setCurrentTime(savedPos);
              if (lmsResumeHint) {
                lmsResumeHint.innerHTML = '';
                const ic = document.createElement('i');
                ic.className = 'fa-solid fa-clock-rotate-left';
                const sp = document.createElement('span');
                sp.textContent = `${t('lms_resumed_from')} ${formatTimeSec(savedPos)}`;
                lmsResumeHint.append(ic, sp);
                lmsResumeHint.classList.remove('hidden');
              }
            } catch (_) {}
          }
        });

        player.on('timeupdate', (data) => {
          if (token !== playerSessionToken) return;
          const sec = Number(data && data.seconds) || 0;
          const dur = Number(data && data.duration) || currentPlaybackState.duration || 0;
          currentPlaybackState.seconds = sec;
          if (dur > 0) currentPlaybackState.duration = dur;
          saveLectureProgress(lecture, sec, currentPlaybackState.duration, { immediate: false });
        });

        player.on('pause', () => {
          if (token !== playerSessionToken) return;
          saveLectureProgress(lecture, currentPlaybackState.seconds, currentPlaybackState.duration, {
            immediate: true
          });
        });

        player.on('ended', () => {
          if (token !== playerSessionToken) return;
          const endDur = currentPlaybackState.duration || savedDur || 1;
          currentPlaybackState.seconds = endDur;
          currentPlaybackState.duration = endDur;
          saveLectureProgress(lecture, endDur, endDur, {
            immediate: true,
            forceCompleted: true
          });
          if (lmsResumeHint) lmsResumeHint.classList.add('hidden');
        });

        try {
          player.on('playbackratechange', (rateVal) => {
            if (token !== playerSessionToken) return;
            const parsed = Number(typeof rateVal === 'object' && rateVal ? rateVal.playbackRate : rateVal);
            if (VALID_SPEEDS.includes(parsed)) {
              currentPlaybackRate = parsed;
              localStorage.setItem('srs_playback_rate', String(parsed));
              updateSpeedButtonsUI();
            }
          });
        } catch (_) {}
      } catch (_) {
        activePlayer = null;
      }
    }

    updateNowPlayingProgressUI(lecture);
  }

  function renderLmsPlayer() {
    const courseLectures = lmsLectures.filter((l) => l.course_id === activeCourseId);
    const lectureIdx = courseLectures.findIndex((l) => l.id === activeLectureId);
    const lecture = lectureIdx >= 0 ? courseLectures[lectureIdx] : null;

    if (lmsPrevLectureBtn) {
      lmsPrevLectureBtn.disabled = lectureIdx <= 0;
    }
    if (lmsNextLectureBtn) {
      lmsNextLectureBtn.disabled =
        courseLectures.length === 0 || (lectureIdx >= 0 && lectureIdx >= courseLectures.length - 1);
    }

    updateSpeedButtonsUI();

    if (!lecture) {
      if (mountedLectureId !== null) {
        teardownLmsPlayer();
      } else if (lmsVideoFrameEl) {
        lmsVideoFrameEl.classList.add('hidden');
      }
      if (lmsPlayerEmpty) lmsPlayerEmpty.classList.remove('hidden');
      if (lmsNowPlayingTitle) lmsNowPlayingTitle.textContent = t('lms_ready_to_play');
      if (isPdfSplitOpen) setPdfSplitMode(false);
      updateNowPlayingProgressUI(null);
      return;
    }

    if (lmsPlayerEmpty) lmsPlayerEmpty.classList.add('hidden');
    if (mountedLectureId !== lecture.id) {
      mountLecturePlayer(lecture);
    } else if (lmsVideoFrameEl) {
      lmsVideoFrameEl.classList.remove('hidden');
      updateNowPlayingProgressUI(lecture);
    }

    if (isPdfSplitOpen) {
      if (getLecturePdfUrl(lecture)) {
        setPdfSplitMode(true, lecture);
      } else {
        setPdfSplitMode(false);
      }
    }

    if (lmsNowPlayingTitle) {
      const numStr = String(lectureIdx + 1).padStart(2, '0');
      lmsNowPlayingTitle.textContent = `${numStr}. ${lecture.title}`;
    }
  }

  function renderLmsLectures() {
    if (!lmsLectureList) return;
    const courseLectures = lmsLectures.filter((l) => l.course_id === activeCourseId);
    if (lmsLectureCountBadge) lmsLectureCountBadge.textContent = String(courseLectures.length);
    updateCourseProgressSummaryUI();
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
    courseLectures.forEach((lecture, idx) => {
      const isActive = lecture.id === activeLectureId;
      const prog = lmsMyProgress[lecture.id] || {};
      const pct = Math.min(100, Math.max(0, Number(prog.progress_percent) || 0));
      const completed = Boolean(prog.completed);
      const lastPos = Math.floor(Number(prog.last_position_sec) || 0);

      const item = document.createElement('div');
      item.className = `lms-lecture-item${isActive ? ' active' : ''}`;
      item.setAttribute('data-lecture-id', lecture.id);

      const left = document.createElement('div');
      left.className = 'lms-lecture-left';

      const numBadge = document.createElement('span');
      numBadge.className = 'lms-lec-num';
      numBadge.textContent = String(idx + 1).padStart(2, '0');

      const body = document.createElement('div');
      body.className = 'lms-lecture-body';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'lms-lecture-title-text';
      titleSpan.textContent = lecture.title;

      const progRow = document.createElement('div');
      progRow.className = 'lms-lec-progress-row';

      const track = document.createElement('div');
      track.className = 'lms-lec-progress-track';
      const fill = document.createElement('div');
      fill.className = `lms-lec-progress-fill${completed ? ' done' : ''}`;
      fill.style.width = `${pct}%`;
      track.appendChild(fill);
      progRow.appendChild(track);

      const metaLine = document.createElement('div');
      metaLine.className = 'lms-lec-meta-line';

      const pctSpan = document.createElement('span');
      pctSpan.className = 'lms-lec-pct';
      pctSpan.textContent = `${pct}%`;
      metaLine.appendChild(pctSpan);

      const resumeSpan = document.createElement('span');
      resumeSpan.className = 'lms-lec-resume-text';
      if (lastPos > 3 && !completed) {
        resumeSpan.textContent = `· ${t('lms_resumed_from')} ${formatTimeSec(lastPos)}`;
      } else {
        resumeSpan.classList.add('hidden');
      }
      metaLine.appendChild(resumeSpan);

      const doneBadge = document.createElement('span');
      doneBadge.className = `lms-lec-done-badge${completed ? '' : ' hidden'}`;
      doneBadge.innerHTML = `<i class="fa-solid fa-check"></i> ${t('lms_completed_badge')}`;
      metaLine.appendChild(doneBadge);

      if (getLecturePdfUrl(lecture)) {
        const pdfChip = document.createElement('span');
        pdfChip.className = 'lms-lec-badge-pdf';
        pdfChip.textContent = t('lms_lec_pdf_chip');
        metaLine.appendChild(pdfChip);
      }

      if (getLectureQuiz(lecture)) {
        const qChip = document.createElement('span');
        qChip.className = 'lms-lec-badge-quiz';
        qChip.textContent = t('lms_lec_quiz_chip');
        metaLine.appendChild(qChip);
      }

      body.append(titleSpan, progRow, metaLine);
      left.append(numBadge, body);
      item.appendChild(left);

      const right = document.createElement('div');
      right.className = 'lms-lecture-right';

      if (isActive) {
        const chip = document.createElement('span');
        chip.className = 'lms-playing-chip';
        chip.textContent = t('lms_playing_badge');
        right.appendChild(chip);
      }

      if (canManage) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'lms-delete-btn';
        delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
        delBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          await deleteLmsLecture(lecture.id);
        });
        right.appendChild(delBtn);
      }

      item.appendChild(right);

      item.addEventListener('click', () => {
        activeLectureId = lecture.id;
        renderLmsLectures();
        renderLmsPlayer();
      });

      lmsLectureList.appendChild(item);
    });

    renderLmsPlayer();
  }

  function setLmsFullscreen(full) {
    isLmsFullscreen = Boolean(full);
    if (lmsModal) lmsModal.classList.toggle('lms-fullscreen-mode', isLmsFullscreen);
    if (toggleLmsFullscreenBtn) {
      toggleLmsFullscreenBtn.classList.toggle('active', isLmsFullscreen);
      const icon = toggleLmsFullscreenBtn.querySelector('i');
      const span = toggleLmsFullscreenBtn.querySelector('span');
      if (icon) icon.className = isLmsFullscreen ? 'fa-solid fa-compress' : 'fa-solid fa-expand';
      if (span) span.textContent = isLmsFullscreen ? t('lms_exit_fullscreen_btn') : t('lms_fullscreen_btn');
    }
  }

  function setMindmapMode(open) {
    isMindmapOpen = Boolean(open);
    if (isMindmapOpen && isPdfSplitOpen) {
      setPdfSplitMode(false);
    }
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

    const query = (lmsCourseSearch ? lmsCourseSearch.value : '').trim().toLowerCase();
    const filteredCourses = lmsCourses.filter((c) => {
      if (activeCategory !== 'ALL' && (c.category || '').trim() !== activeCategory) {
        return false;
      }
      if (!query) return true;
      return (
        String(c.title || '').toLowerCase().includes(query) ||
        String(c.category || '').toLowerCase().includes(query) ||
        String(c.description || '').toLowerCase().includes(query)
      );
    });

    if (filteredCourses.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'lms-empty-text';
      empty.textContent = t('lms_no_courses');
      lmsCourseList.appendChild(empty);
      if (lmsActiveCourseCat) lmsActiveCourseCat.classList.add('hidden');
      if (lmsActiveCourseTitle) lmsActiveCourseTitle.textContent = '-';
      if (lmsActiveCourseDesc) lmsActiveCourseDesc.textContent = '';
      renderLmsLectures();
      return;
    }

    if (!activeCourseId || !filteredCourses.some((c) => c.id === activeCourseId)) {
      activeCourseId = filteredCourses[0].id;
    }

    const activeCourse = filteredCourses.find((c) => c.id === activeCourseId);
    if (lmsActiveCourseCat) {
      const catText = activeCourse && activeCourse.category ? activeCourse.category : '';
      lmsActiveCourseCat.textContent = catText;
      lmsActiveCourseCat.classList.toggle('hidden', !catText);
    }
    if (lmsActiveCourseTitle) lmsActiveCourseTitle.textContent = activeCourse ? activeCourse.title : '-';
    if (lmsActiveCourseDesc) lmsActiveCourseDesc.textContent = activeCourse ? activeCourse.description || '' : '';

    const canManage = isLmsManager();
    filteredCourses.forEach((course) => {
      const lecCount = lmsLectures.filter((l) => l.course_id === course.id).length;
      const item = document.createElement('div');
      item.className = `lms-course-item${course.id === activeCourseId ? ' active' : ''}`;

      const left = document.createElement('div');
      left.className = 'lms-course-item-title';
      left.innerHTML = '<i class="fa-solid fa-folder"></i>';
      const span = document.createElement('span');
      span.textContent = course.title;
      left.appendChild(span);
      item.appendChild(left);

      const right = document.createElement('div');
      right.className = 'lms-course-right';

      if (lecCount > 0) {
        const countBadge = document.createElement('span');
        countBadge.className = 'lms-course-lec-count';
        countBadge.textContent = String(lecCount);
        right.appendChild(countBadge);
      }

      if (canManage) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'lms-delete-btn';
        delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
        delBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          await deleteLmsCourse(course.id);
        });
        right.appendChild(delBtn);
      }

      item.appendChild(right);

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
      const myId = currentSession && currentSession.user ? currentSession.user.id : null;
      const [coursesRes, lecturesRes, progressRes, quizzesRes, attemptsRes] = await Promise.all([
        supabaseClient.from('courses').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
        supabaseClient.from('lectures').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
        myId
          ? supabaseClient.from('lecture_progress').select('*').eq('user_id', myId)
          : Promise.resolve({ data: [], error: null }),
        supabaseClient.from('lecture_quizzes').select('*'),
        myId
          ? supabaseClient.from('quiz_attempts').select('*').eq('user_id', myId)
          : Promise.resolve({ data: [], error: null })
      ]);

      if (coursesRes.error || lecturesRes.error) {
        showLmsMessage(t('lms_err_setup_required'), 'error');
        lmsCourses = [];
        lmsLectures = [];
      } else {
        lmsCourses = coursesRes.data || [];
        lmsLectures = lecturesRes.data || [];
      }

      lmsMyProgress = {};
      if (progressRes && !progressRes.error && Array.isArray(progressRes.data)) {
        lmsProgressTableReady = true;
        progressRes.data.forEach((row) => {
          if (row && row.lecture_id) lmsMyProgress[row.lecture_id] = row;
        });
      } else if (progressRes && progressRes.error && isMissingProgressTableError(progressRes.error)) {
        lmsProgressTableReady = false;
      }

      lmsQuizzes = {};
      lmsMyQuizAttempts = {};
      if (quizzesRes && !quizzesRes.error && Array.isArray(quizzesRes.data)) {
        lmsQuizTablesReady = true;
        quizzesRes.data.forEach((q) => {
          if (q && q.lecture_id) lmsQuizzes[q.lecture_id] = q;
        });
      } else if (quizzesRes && quizzesRes.error && isMissingQuizTableError(quizzesRes.error)) {
        lmsQuizTablesReady = false;
      }
      if (attemptsRes && !attemptsRes.error && Array.isArray(attemptsRes.data)) {
        attemptsRes.data.forEach((a) => {
          if (a && a.lecture_id) lmsMyQuizAttempts[a.lecture_id] = a;
        });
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
    setPortalHash('lms');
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
    clearPortalHash('lms');
    setLmsFullscreen(false);
    setPdfSplitMode(false);
    teardownLmsPlayer();
    lmsModal.classList.remove('active');
    if (lmsAddCourseForm) lmsAddCourseForm.classList.add('hidden');
    if (lmsAddLectureForm) lmsAddLectureForm.classList.add('hidden');
    if (lmsPlayerEmpty) lmsPlayerEmpty.classList.remove('hidden');
    syncBodyScrollLock();
  }

  // =========================================================================
  // Academic Information System Modal (6 Clean Tabs)
  // =========================================================================
  function isAcadAdmin() {
    return (
      Boolean(currentSession && currentSession.user) &&
      currentApprovalStatus === 'approved' &&
      currentRole === 'admin'
    );
  }

  function showAcadMessage(message, type = 'info', i18nKey = null) {
    if (!acadMessage) return;
    if (!message) {
      acadMessage.classList.add('hidden');
      acadMessage.textContent = '';
      acadMessage.classList.remove('success', 'error', 'info');
      lastAcadNotice = null;
      return;
    }
    acadMessage.textContent = message;
    acadMessage.classList.remove('hidden', 'success', 'error', 'info');
    acadMessage.classList.add(type);
    lastAcadNotice = { text: message, key: i18nKey, type };
  }

  function sanitizeHttpUrl(url) {
    const trimmed = (url || '').trim();
    if (/^https?:\/\/[a-z0-9.-]+/i.test(trimmed)) return trimmed;
    return null;
  }

  function formatShortDate(iso) {
    if (!iso) return '';
    try {
      return String(iso).slice(0, 10);
    } catch (_) {
      return '';
    }
  }

  function getBoardLabel(boardType) {
    if (boardType === 'resource') return t('acad_board_resource');
    if (boardType === 'fellowship') return t('acad_board_fellowship');
    if (boardType === 'qna') return t('acad_board_qna');
    if (boardType === 'calendar') return t('acad_tab_calendar');
    return t('acad_tab_notice');
  }

  function switchAcademicTab(tabName) {
    activeAcadTab = acadTabPanels[tabName] ? tabName : 'notice';
    Object.entries(acadTabPanels).forEach(([name, panel]) => {
      if (panel) panel.classList.toggle('hidden', name !== activeAcadTab);
    });
    acadTabBtns.forEach((btn) => {
      const active = btn.getAttribute('data-acad-tab') === activeAcadTab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function createPostCard(post, options = {}) {
    const card = document.createElement('article');
    card.className = 'acad-post-card';

    const header = document.createElement('div');
    header.className = 'acad-post-header';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'acad-post-title-wrap';

    const meta = document.createElement('div');
    meta.className = 'acad-post-meta';

    if (options.showBoardTag) {
      const tag = document.createElement('span');
      tag.className = `acad-board-tag ${post.board_type}`;
      tag.textContent = getBoardLabel(post.board_type);
      meta.appendChild(tag);
    }

    const authorSpan = document.createElement('span');
    authorSpan.textContent = post.author_name || 'SRS';
    meta.appendChild(authorSpan);

    if (post.created_at) {
      const dateSpan = document.createElement('span');
      dateSpan.textContent = formatShortDate(post.created_at);
      meta.appendChild(dateSpan);
    }

    const titleEl = document.createElement('div');
    titleEl.className = 'acad-post-title';
    titleEl.textContent = post.title;

    titleWrap.appendChild(meta);
    titleWrap.appendChild(titleEl);
    header.appendChild(titleWrap);

    const canDelete =
      isLmsManager() ||
      (currentSession &&
        currentSession.user &&
        post.author_id === currentSession.user.id &&
        (post.board_type === 'fellowship' || post.board_type === 'qna'));

    if (canDelete) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'lms-delete-btn';
      delBtn.title = t('acad_drop_btn');
      delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
      delBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await deleteAcadPost(post.id);
      });
      header.appendChild(delBtn);
    }

    card.appendChild(header);

    const safeUrl = sanitizeHttpUrl(post.attachment_url);
    if (post.content || safeUrl) {
      const body = document.createElement('div');
      body.className = 'acad-post-body hidden';
      if (post.content) {
        const textDiv = document.createElement('div');
        textDiv.textContent = post.content;
        body.appendChild(textDiv);
      }
      if (safeUrl) {
        const link = document.createElement('a');
        link.href = safeUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'acad-attach-link';
        link.innerHTML = '<i class="fa-solid fa-paperclip"></i>';
        const linkText = document.createElement('span');
        linkText.textContent = t('acad_attachment_link');
        link.appendChild(linkText);
        body.appendChild(link);
      }
      header.addEventListener('click', () => {
        body.classList.toggle('hidden');
      });
      card.appendChild(body);
    }

    return card;
  }

  function renderAcadNotices() {
    if (!acadNoticeList) return;
    acadNoticeList.innerHTML = '';
    const list = acadPosts.filter((p) => p.board_type === 'notice');
    if (list.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'lms-empty-text';
      empty.textContent = t('acad_empty_posts');
      acadNoticeList.appendChild(empty);
      return;
    }
    list.forEach((post) => acadNoticeList.appendChild(createPostCard(post)));
  }

  function renderAcadCalendar() {
    if (!acadCalendarList) return;
    acadCalendarList.innerHTML = '';
    const list = acadPosts.filter((p) => p.board_type === 'calendar');
    if (list.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'lms-empty-text';
      empty.textContent = t('acad_empty_calendar');
      acadCalendarList.appendChild(empty);
      return;
    }

    const canManage = isLmsManager();
    list.forEach((ev) => {
      const item = document.createElement('div');
      item.className = 'acad-calendar-item';

      const left = document.createElement('div');
      left.className = 'acad-calendar-left';

      const pill = document.createElement('span');
      pill.className = 'acad-date-pill';
      pill.innerHTML = '<i class="fa-regular fa-calendar"></i>';
      const dateText = document.createElement('span');
      dateText.textContent = ev.event_date || formatShortDate(ev.created_at);
      pill.appendChild(dateText);
      left.appendChild(pill);

      const content = document.createElement('div');
      content.className = 'acad-calendar-content';
      const h5 = document.createElement('h5');
      h5.textContent = ev.title;
      content.appendChild(h5);
      if (ev.content) {
        const p = document.createElement('p');
        p.textContent = ev.content;
        content.appendChild(p);
      }
      left.appendChild(content);
      item.appendChild(left);

      if (canManage) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'lms-delete-btn';
        delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
        delBtn.addEventListener('click', () => deleteAcadPost(ev.id));
        item.appendChild(delBtn);
      }

      acadCalendarList.appendChild(item);
    });
  }

  function renderAcadCommunity() {
    if (!acadCommunityList) return;
    acadCommunityList.innerHTML = '';

    // Ensure non-staff cannot select 'resource'
    if (acadCommunityBoard && !isLmsManager() && acadCommunityBoard.value === 'resource') {
      acadCommunityBoard.value = 'fellowship';
    }

    const list = acadPosts.filter((p) => {
      if (p.board_type !== 'resource' && p.board_type !== 'fellowship' && p.board_type !== 'qna') {
        return false;
      }
      return activeCommFilter === 'ALL' || p.board_type === activeCommFilter;
    });

    if (list.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'lms-empty-text';
      empty.textContent = t('acad_empty_posts');
      acadCommunityList.appendChild(empty);
      return;
    }
    list.forEach((post) => acadCommunityList.appendChild(createPostCard(post, { showBoardTag: true })));
  }

  function renderAcadEnrollment() {
    // Populate courses dropdown
    if (acadCourseSelect) {
      const prevVal = acadCourseSelect.value;
      acadCourseSelect.innerHTML = '';
      acadCourses.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `[${c.category || '기타'}] ${c.title}`;
        acadCourseSelect.appendChild(opt);
      });
      if (prevVal && acadCourses.some((c) => c.id === prevVal)) {
        acadCourseSelect.value = prevVal;
      }
    }

    const myId = currentSession && currentSession.user ? currentSession.user.id : null;
    const myEnrollments = acadEnrollments.filter((en) => en.user_id === myId);
    const totalCredits = myEnrollments.reduce((sum, en) => sum + (Number(en.credits) || 0), 0);

    if (acadEnrolledCount) acadEnrolledCount.textContent = String(myEnrollments.length);
    if (acadEnrolledCredits) acadEnrolledCredits.textContent = String(totalCredits);

    if (!acadEnrollList) return;
    acadEnrollList.innerHTML = '';

    if (myEnrollments.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 5;
      td.className = 'acad-empty-cell';
      td.textContent = t('acad_empty_enroll');
      tr.appendChild(td);
      acadEnrollList.appendChild(tr);
      return;
    }

    myEnrollments.forEach((en) => {
      const course = acadCourses.find((c) => c.id === en.course_id);
      const tr = document.createElement('tr');

      const tdTerm = document.createElement('td');
      tdTerm.textContent = en.term;
      tr.appendChild(tdTerm);

      const tdCourse = document.createElement('td');
      tdCourse.textContent = course ? course.title : en.course_id;
      tr.appendChild(tdCourse);

      const tdCredits = document.createElement('td');
      tdCredits.textContent = `${en.credits}`;
      tr.appendChild(tdCredits);

      const tdStatus = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = `grade-pill${en.grade === 'F' ? ' warn' : en.grade !== '수강중' ? ' done' : ''}`;
      pill.textContent = en.grade;
      tdStatus.appendChild(pill);
      tr.appendChild(tdStatus);

      const tdAct = document.createElement('td');
      const group = document.createElement('div');
      group.className = 'acad-action-group';

      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'btn btn-outline lms-mini-btn';
      goBtn.textContent = t('acad_go_lms');
      goBtn.addEventListener('click', () => {
        activeCourseId = en.course_id;
        activeLectureId = null;
        if (course && course.category) activeCategory = course.category;
        closeAcademicModal();
        openLmsModal();
      });
      group.appendChild(goBtn);

      if (en.grade === '수강중' || isLmsManager()) {
        const dropBtn = document.createElement('button');
        dropBtn.type = 'button';
        dropBtn.className = 'lms-delete-btn';
        dropBtn.title = t('acad_drop_btn');
        dropBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
        dropBtn.addEventListener('click', () => deleteEnrollment(en.id));
        group.appendChild(dropBtn);
      }

      tdAct.appendChild(group);
      tr.appendChild(tdAct);
      acadEnrollList.appendChild(tr);
    });
  }

  function renderAcadGrades() {
    const myId = currentSession && currentSession.user ? currentSession.user.id : null;
    const myRows = acadEnrollments.filter((en) => en.user_id === myId);

    if (acadGradesTableBody) {
      acadGradesTableBody.innerHTML = '';
      if (myRows.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 5;
        td.className = 'acad-empty-cell';
        td.textContent = t('acad_empty_grades');
        tr.appendChild(td);
        acadGradesTableBody.appendChild(tr);
      } else {
        myRows.forEach((en) => {
          const course = acadCourses.find((c) => c.id === en.course_id);
          const tr = document.createElement('tr');

          const tdTerm = document.createElement('td');
          tdTerm.textContent = en.term;
          const tdCourse = document.createElement('td');
          tdCourse.textContent = course ? course.title : en.course_id;
          const tdCredits = document.createElement('td');
          tdCredits.textContent = String(en.credits);
          const tdGrade = document.createElement('td');
          const pill = document.createElement('span');
          pill.className = `grade-pill${en.grade === 'F' ? ' warn' : en.grade !== '수강중' ? ' done' : ''}`;
          pill.textContent = en.grade;
          tdGrade.appendChild(pill);
          const tdNote = document.createElement('td');
          tdNote.textContent = en.note || '-';

          tr.append(tdTerm, tdCourse, tdCredits, tdGrade, tdNote);
          acadGradesTableBody.appendChild(tr);
        });
      }
    }

    if (acadStaffGradesBody && isLmsManager()) {
      acadStaffGradesBody.innerHTML = '';
      if (acadEnrollments.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 6;
        td.className = 'acad-empty-cell';
        td.textContent = t('acad_empty_grades');
        tr.appendChild(td);
        acadStaffGradesBody.appendChild(tr);
      } else {
        acadEnrollments.forEach((en) => {
          const prof = acadProfiles.find((p) => p.id === en.user_id);
          const course = acadCourses.find((c) => c.id === en.course_id);
          const tr = document.createElement('tr');

          const tdUser = document.createElement('td');
          const uWrap = document.createElement('div');
          uWrap.className = 'acad-user-cell';
          const uName = document.createElement('strong');
          uName.textContent = (prof && prof.full_name) || '-';
          const uEmail = document.createElement('span');
          uEmail.textContent = (prof && prof.email) || en.user_id;
          uWrap.append(uName, uEmail);
          tdUser.appendChild(uWrap);

          const tdCourse = document.createElement('td');
          tdCourse.textContent = course ? course.title : en.course_id;
          const tdTerm = document.createElement('td');
          tdTerm.textContent = en.term;

          const tdGrade = document.createElement('td');
          const gradeSelect = document.createElement('select');
          gradeSelect.className = 'form-input';
          GRADE_OPTIONS.forEach((g) => {
            const opt = document.createElement('option');
            opt.value = g;
            opt.textContent = g;
            gradeSelect.appendChild(opt);
          });
          gradeSelect.value = en.grade || '수강중';
          tdGrade.appendChild(gradeSelect);

          const tdNote = document.createElement('td');
          const noteInput = document.createElement('input');
          noteInput.type = 'text';
          noteInput.className = 'form-input';
          noteInput.value = en.note || '';
          tdNote.appendChild(noteInput);

          const tdSave = document.createElement('td');
          const saveBtn = document.createElement('button');
          saveBtn.type = 'button';
          saveBtn.className = 'btn btn-primary lms-mini-btn';
          saveBtn.textContent = t('acad_save_btn');
          saveBtn.addEventListener('click', async () => {
            if (!supabaseClient) return;
            const { error } = await supabaseClient
              .from('enrollments')
              .update({ grade: gradeSelect.value, note: noteInput.value.trim() })
              .eq('id', en.id);
            if (error) {
              showAcadMessage(error.message, 'error');
              return;
            }
            en.grade = gradeSelect.value;
            en.note = noteInput.value.trim();
            showAcadMessage(t('acad_saved_ok'), 'success', 'acad_saved_ok');
            renderAcadEnrollment();
            renderAcadGrades();
          });
          tdSave.appendChild(saveBtn);

          tr.append(tdUser, tdCourse, tdTerm, tdGrade, tdNote, tdSave);
          acadStaffGradesBody.appendChild(tr);
        });
      }
    }
  }

  function renderAcadRecord() {
    if (acadMyRecordGrid) {
      acadMyRecordGrid.innerHTML = '';
      const userEmail = currentSession && currentSession.user ? currentSession.user.email || '' : '';
      const p = myAcadProfile || {};
      const items = [
        [t('acad_rec_name'), p.full_name || currentDisplayName || '-'],
        [t('acad_rec_email'), userEmail || '-'],
        [t('acad_rec_student_id'), p.student_id || t('acad_rec_unassigned')],
        [t('acad_rec_program'), p.program || 'M.Div.'],
        [t('acad_rec_department'), p.department || '신학대학원'],
        [t('acad_rec_status'), p.academic_status || '재학'],
        [t('acad_rec_admission'), p.admission_term || CURRENT_TERM],
        [t('acad_rec_role'), `${getRoleLabel(currentRole)} (${currentApprovalStatus})`]
      ];
      items.forEach(([label, value]) => {
        const box = document.createElement('div');
        box.className = 'acad-record-item';
        const lEl = document.createElement('span');
        lEl.className = 'acad-record-label';
        lEl.textContent = label;
        const vEl = document.createElement('span');
        vEl.className = 'acad-record-value';
        vEl.textContent = value;
        box.append(lEl, vEl);
        acadMyRecordGrid.appendChild(box);
      });
    }

    if (acadAdminUsersBody && isAcadAdmin()) {
      acadAdminUsersBody.innerHTML = '';
      if (acadProfiles.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 7;
        td.className = 'acad-empty-cell';
        td.textContent = t('acad_empty_users');
        tr.appendChild(td);
        acadAdminUsersBody.appendChild(tr);
      } else {
        acadProfiles.forEach((prof) => {
          const tr = document.createElement('tr');

          const tdUser = document.createElement('td');
          const uWrap = document.createElement('div');
          uWrap.className = 'acad-user-cell';
          const uName = document.createElement('strong');
          uName.textContent = prof.full_name || '-';
          const uEmail = document.createElement('span');
          uEmail.textContent = prof.email || prof.id;
          uWrap.append(uName, uEmail);
          tdUser.appendChild(uWrap);

          const tdApproval = document.createElement('td');
          const statusSel = document.createElement('select');
          statusSel.className = 'form-input';
          ['pending', 'approved', 'rejected'].forEach((st) => {
            const opt = document.createElement('option');
            opt.value = st;
            opt.textContent = st === 'approved' ? 'approved (승인)' : st === 'rejected' ? 'rejected (보류)' : 'pending (대기)';
            statusSel.appendChild(opt);
          });
          statusSel.value = prof.status || 'pending';
          tdApproval.appendChild(statusSel);

          const tdRole = document.createElement('td');
          const roleSel = document.createElement('select');
          roleSel.className = 'form-input';
          ['student', 'faculty', 'admin'].forEach((r) => {
            const opt = document.createElement('option');
            opt.value = r;
            opt.textContent = getRoleLabel(r);
            roleSel.appendChild(opt);
          });
          roleSel.value = prof.role || 'student';
          tdRole.appendChild(roleSel);

          const tdStuId = document.createElement('td');
          const stuIdInput = document.createElement('input');
          stuIdInput.type = 'text';
          stuIdInput.className = 'form-input';
          stuIdInput.value = prof.student_id || '';
          stuIdInput.placeholder = '2026-001';
          tdStuId.appendChild(stuIdInput);

          const tdProg = document.createElement('td');
          const progSel = document.createElement('select');
          progSel.className = 'form-input';
          PROGRAM_OPTIONS.forEach((pg) => {
            const opt = document.createElement('option');
            opt.value = pg;
            opt.textContent = pg;
            progSel.appendChild(opt);
          });
          progSel.value = PROGRAM_OPTIONS.includes(prof.program) ? prof.program : 'M.Div.';
          tdProg.appendChild(progSel);

          const tdAcadStatus = document.createElement('td');
          const acadStSel = document.createElement('select');
          acadStSel.className = 'form-input';
          ACAD_STATUS_OPTIONS.forEach((as) => {
            const opt = document.createElement('option');
            opt.value = as;
            opt.textContent = as;
            acadStSel.appendChild(opt);
          });
          acadStSel.value = ACAD_STATUS_OPTIONS.includes(prof.academic_status) ? prof.academic_status : '재학';
          tdAcadStatus.appendChild(acadStSel);

          const tdSave = document.createElement('td');
          const actWrap = document.createElement('div');
          actWrap.className = 'acad-action-group';
          const saveBtn = document.createElement('button');
          saveBtn.type = 'button';
          saveBtn.className = 'btn btn-primary lms-mini-btn';
          saveBtn.textContent = t('acad_save_btn');
          saveBtn.addEventListener('click', async () => {
            if (!supabaseClient) return;
            const payload = {
              status: statusSel.value,
              role: roleSel.value,
              student_id: stuIdInput.value.trim(),
              program: progSel.value,
              academic_status: acadStSel.value
            };
            const { error } = await supabaseClient
              .from('profiles')
              .update(payload)
              .eq('id', prof.id);
            if (error) {
              showAcadMessage(error.message, 'error');
              return;
            }
            Object.assign(prof, payload);
            if (currentSession && currentSession.user && prof.id === currentSession.user.id) {
              myAcadProfile = prof;
              currentRole = prof.role;
              currentApprovalStatus = prof.status;
              renderAuthUI();
            }
            showAcadMessage(t('acad_saved_ok'), 'success', 'acad_saved_ok');
            renderAcadRecord();
          });
          actWrap.appendChild(saveBtn);

          const isSelfRow = Boolean(currentSession && currentSession.user && prof.id === currentSession.user.id);
          if (!isSelfRow) {
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'btn-danger-mini';
            delBtn.textContent = t('account_delete_btn');
            delBtn.addEventListener('click', () => {
              deleteUserAccount(prof.id, prof.full_name || prof.email || prof.id, false, showAcadMessage);
            });
            actWrap.appendChild(delBtn);
          }

          tdSave.appendChild(actWrap);

          tr.append(tdUser, tdApproval, tdRole, tdStuId, tdProg, tdAcadStatus, tdSave);
          acadAdminUsersBody.appendChild(tr);
        });
      }
    }
  }

  function renderAcademicAll() {
    renderAcadNotices();
    renderAcadCalendar();
    renderAcadCommunity();
    renderAcadEnrollment();
    renderAcadGrades();
    renderAcadRecord();
    if (lastAcadNotice && lastAcadNotice.key) {
      showAcadMessage(t(lastAcadNotice.key), lastAcadNotice.type, lastAcadNotice.key);
    }
  }

  async function loadAcademicData() {
    if (!supabaseClient || !currentSession || !currentSession.user) return;
    showAcadMessage('');

    const myId = currentSession.user.id;
    const isStaff = isLmsManager();

    try {
      const [postsRes, coursesRes, enrollRes, myProfRes, allProfRes] = await Promise.all([
        supabaseClient.from('portal_posts').select('*').order('created_at', { ascending: false }),
        supabaseClient.from('courses').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
        supabaseClient.from('enrollments').select('*').order('created_at', { ascending: false }),
        supabaseClient.from('profiles').select('*').eq('id', myId).maybeSingle(),
        isStaff
          ? supabaseClient.from('profiles').select('*').order('created_at', { ascending: false })
          : Promise.resolve({ data: [], error: null })
      ]);

      if (postsRes.error || enrollRes.error) {
        showAcadMessage(t('acad_err_setup_required'), 'error', 'acad_err_setup_required');
        acadPosts = postsRes.error ? [] : postsRes.data || [];
        acadEnrollments = enrollRes.error ? [] : enrollRes.data || [];
      } else {
        acadPosts = postsRes.data || [];
        acadEnrollments = enrollRes.data || [];
      }

      acadCourses = coursesRes.error ? [] : coursesRes.data || [];
      myAcadProfile = myProfRes && !myProfRes.error ? myProfRes.data : null;
      acadProfiles = allProfRes && !allProfRes.error ? allProfRes.data || [] : [];
    } catch (_) {
      showAcadMessage(t('acad_err_setup_required'), 'error', 'acad_err_setup_required');
    }

    renderAcademicAll();
  }

  async function deleteAcadPost(postId) {
    if (!supabaseClient) return;
    const { error } = await supabaseClient.from('portal_posts').delete().eq('id', postId);
    if (error) {
      showAcadMessage(error.message, 'error');
      return;
    }
    acadPosts = acadPosts.filter((p) => p.id !== postId);
    showAcadMessage(t('acad_deleted_ok'), 'success', 'acad_deleted_ok');
    renderAcadNotices();
    renderAcadCalendar();
    renderAcadCommunity();
  }

  async function deleteEnrollment(enrollId) {
    if (!supabaseClient) return;
    const { error } = await supabaseClient.from('enrollments').delete().eq('id', enrollId);
    if (error) {
      showAcadMessage(error.message, 'error');
      return;
    }
    acadEnrollments = acadEnrollments.filter((en) => en.id !== enrollId);
    showAcadMessage(t('acad_deleted_ok'), 'success', 'acad_deleted_ok');
    renderAcadEnrollment();
    renderAcadGrades();
  }

  function openAcademicModal(initialTab = 'notice') {
    if (!acadModal) return;
    setPortalHash('academic');
    if (acadRoleBadge) {
      acadRoleBadge.textContent = getRoleLabel(currentRole);
      applyRoleBadgeClass(acadRoleBadge, currentRole);
    }
    switchAcademicTab(initialTab);
    acadModal.classList.add('active');
    syncBodyScrollLock();
    loadAcademicData();
  }

  function closeAcademicModal() {
    if (!acadModal) return;
    clearPortalHash('academic');
    acadModal.classList.remove('active');
    syncBodyScrollLock();
  }

  // =========================================================================
  // Dedicated Faculty & Admin Dashboard Modal
  // =========================================================================
  function showAdminMessage(message, type = 'info', i18nKey = null) {
    if (!adminMessage) return;
    if (!message) {
      adminMessage.classList.add('hidden');
      adminMessage.textContent = '';
      adminMessage.classList.remove('success', 'error', 'info');
      lastAdminNotice = null;
      return;
    }
    adminMessage.textContent = message;
    adminMessage.classList.remove('hidden', 'success', 'error', 'info');
    adminMessage.classList.add(type);
    lastAdminNotice = { text: message, key: i18nKey, type };
  }

  function setHeaderPendingBadge(count) {
    const num = Number(count) || 0;
    if (headerPendingCount) {
      headerPendingCount.textContent = String(num);
      headerPendingCount.classList.toggle('hidden', num <= 0 || !isLmsManager());
    }
    if (adminKpiPendingCard) {
      adminKpiPendingCard.classList.toggle('admin-kpi-alert', num > 0);
    }
  }

  async function refreshPendingBadge() {
    if (!supabaseClient || !isLmsManager()) {
      setHeaderPendingBadge(0);
      return;
    }
    try {
      const { count, error } = await supabaseClient
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending');
      if (!error && typeof count === 'number') {
        setHeaderPendingBadge(count);
      }
    } catch (_) {
      setHeaderPendingBadge(0);
    }
  }

  function switchAdminTab(tabName) {
    activeAdminTab = adminTabPanels[tabName] ? tabName : 'users';
    Object.entries(adminTabPanels).forEach(([name, panel]) => {
      if (panel) panel.classList.toggle('hidden', name !== activeAdminTab);
    });
    adminTabBtns.forEach((btn) => {
      const active = btn.getAttribute('data-admin-tab') === activeAdminTab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function updateAdminKpis() {
    const pendingCount = adminProfiles.filter((p) => (p.status || 'pending') === 'pending').length;
    if (adminKpiPending) adminKpiPending.textContent = String(pendingCount);
    if (adminKpiUsers) adminKpiUsers.textContent = String(adminProfiles.length);
    if (adminKpiCourses) adminKpiCourses.textContent = String(adminCourses.length);
    if (adminKpiLectures) adminKpiLectures.textContent = String(adminLectures.length);
    setHeaderPendingBadge(pendingCount);
  }

  function renderAdminUsers() {
    if (!adminDashUsersBody) return;
    adminDashUsersBody.innerHTML = '';

    const canEdit = isAcadAdmin();
    if (adminFacultyReadonlyNote) {
      adminFacultyReadonlyNote.classList.toggle('hidden', canEdit);
    }

    const q = (adminUserSearch ? adminUserSearch.value : '').trim().toLowerCase();
    const filtered = adminProfiles.filter((prof) => {
      const st = prof.status || 'pending';
      if (adminUserFilter === 'pending' && st !== 'pending') return false;
      if (adminUserFilter === 'approved' && st !== 'approved') return false;
      if (!q) return true;
      return (
        String(prof.full_name || '').toLowerCase().includes(q) ||
        String(prof.email || '').toLowerCase().includes(q) ||
        String(prof.student_id || '').toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 7;
      td.className = 'acad-empty-cell';
      td.textContent = t('acad_empty_users');
      tr.appendChild(td);
      adminDashUsersBody.appendChild(tr);
      return;
    }

    filtered.forEach((prof) => {
      const tr = document.createElement('tr');

      const tdUser = document.createElement('td');
      const uWrap = document.createElement('div');
      uWrap.className = 'acad-user-cell';
      const uName = document.createElement('strong');
      uName.textContent = prof.full_name || '-';
      const uEmail = document.createElement('span');
      uEmail.textContent = prof.email || prof.id;
      uWrap.append(uName, uEmail);
      tdUser.appendChild(uWrap);

      const tdApproval = document.createElement('td');
      const statusSel = document.createElement('select');
      statusSel.className = 'form-input';
      ['pending', 'approved', 'rejected'].forEach((st) => {
        const opt = document.createElement('option');
        opt.value = st;
        opt.textContent =
          st === 'approved' ? 'approved (승인)' : st === 'rejected' ? 'rejected (보류)' : 'pending (대기)';
        statusSel.appendChild(opt);
      });
      statusSel.value = prof.status || 'pending';
      statusSel.disabled = !canEdit;
      tdApproval.appendChild(statusSel);

      const tdRole = document.createElement('td');
      const roleSel = document.createElement('select');
      roleSel.className = 'form-input';
      ['student', 'faculty', 'admin'].forEach((r) => {
        const opt = document.createElement('option');
        opt.value = r;
        opt.textContent = getRoleLabel(r);
        roleSel.appendChild(opt);
      });
      roleSel.value = prof.role || 'student';
      roleSel.disabled = !canEdit;
      tdRole.appendChild(roleSel);

      const tdStuId = document.createElement('td');
      const stuIdInput = document.createElement('input');
      stuIdInput.type = 'text';
      stuIdInput.className = 'form-input';
      stuIdInput.value = prof.student_id || '';
      stuIdInput.placeholder = '2026-001';
      stuIdInput.disabled = !canEdit;
      tdStuId.appendChild(stuIdInput);

      const tdProg = document.createElement('td');
      const progSel = document.createElement('select');
      progSel.className = 'form-input';
      PROGRAM_OPTIONS.forEach((pg) => {
        const opt = document.createElement('option');
        opt.value = pg;
        opt.textContent = pg;
        progSel.appendChild(opt);
      });
      progSel.value = PROGRAM_OPTIONS.includes(prof.program) ? prof.program : 'M.Div.';
      progSel.disabled = !canEdit;
      tdProg.appendChild(progSel);

      const tdAcadStatus = document.createElement('td');
      const acadStSel = document.createElement('select');
      acadStSel.className = 'form-input';
      ACAD_STATUS_OPTIONS.forEach((as) => {
        const opt = document.createElement('option');
        opt.value = as;
        opt.textContent = as;
        acadStSel.appendChild(opt);
      });
      acadStSel.value = ACAD_STATUS_OPTIONS.includes(prof.academic_status) ? prof.academic_status : '재학';
      acadStSel.disabled = !canEdit;
      tdAcadStatus.appendChild(acadStSel);

      const tdAct = document.createElement('td');
      const group = document.createElement('div');
      group.className = 'acad-action-group';

      if (canEdit) {
        if ((prof.status || 'pending') === 'pending') {
          const approveBtn = document.createElement('button');
          approveBtn.type = 'button';
          approveBtn.className = 'btn-approve-quick';
          approveBtn.textContent = t('admin_quick_approve');
          approveBtn.addEventListener('click', async () => {
            if (!supabaseClient) return;
            const { error } = await supabaseClient
              .from('profiles')
              .update({ status: 'approved' })
              .eq('id', prof.id);
            if (error) {
              showAdminMessage(error.message, 'error');
              return;
            }
            prof.status = 'approved';
            showAdminMessage(t('admin_approved_ok'), 'success', 'admin_approved_ok');
            updateAdminKpis();
            renderAdminUsers();
          });
          group.appendChild(approveBtn);
        }

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'btn btn-primary lms-mini-btn';
        saveBtn.textContent = t('acad_save_btn');
        saveBtn.addEventListener('click', async () => {
          if (!supabaseClient) return;
          const payload = {
            status: statusSel.value,
            role: roleSel.value,
            student_id: stuIdInput.value.trim(),
            program: progSel.value,
            academic_status: acadStSel.value
          };
          const { error } = await supabaseClient
            .from('profiles')
            .update(payload)
            .eq('id', prof.id);
          if (error) {
            showAdminMessage(error.message, 'error');
            return;
          }
          Object.assign(prof, payload);
          if (currentSession && currentSession.user && prof.id === currentSession.user.id) {
            myAcadProfile = prof;
            currentRole = prof.role;
            currentApprovalStatus = prof.status;
            renderAuthUI();
          }
          showAdminMessage(t('acad_saved_ok'), 'success', 'acad_saved_ok');
          updateAdminKpis();
          renderAdminUsers();
        });
        group.appendChild(saveBtn);

        const isSelfAdminRow = Boolean(currentSession && currentSession.user && prof.id === currentSession.user.id);
        if (!isSelfAdminRow) {
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'btn-danger-mini';
          delBtn.textContent = t('account_delete_btn');
          delBtn.addEventListener('click', () => {
            deleteUserAccount(prof.id, prof.full_name || prof.email || prof.id, false, showAdminMessage);
          });
          group.appendChild(delBtn);
        }
      } else {
        const ro = document.createElement('span');
        ro.style.color = '#94A3B8';
        ro.textContent = '-';
        group.appendChild(ro);
      }

      tdAct.appendChild(group);
      tr.append(tdUser, tdApproval, tdRole, tdStuId, tdProg, tdAcadStatus, tdAct);
      adminDashUsersBody.appendChild(tr);
    });
  }

  function renderAdminLms() {
    if (adminLectureCourseSelect) {
      const prev = adminLectureCourseSelect.value;
      adminLectureCourseSelect.innerHTML = '';
      if (adminCourses.length === 0) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = t('admin_select_course_ph');
        adminLectureCourseSelect.appendChild(opt);
      } else {
        adminCourses.forEach((c) => {
          const opt = document.createElement('option');
          opt.value = c.id;
          opt.textContent = `[${c.category || '기타'}] ${c.title}`;
          adminLectureCourseSelect.appendChild(opt);
        });
        if (prev && adminCourses.some((c) => c.id === prev)) {
          adminLectureCourseSelect.value = prev;
        }
      }
    }

    if (!adminRecentLectures) return;
    adminRecentLectures.innerHTML = '';

    const recent = [...adminLectures].reverse().slice(0, 20);
    if (recent.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'lms-empty-text';
      empty.textContent = t('lms_no_lectures');
      adminRecentLectures.appendChild(empty);
      return;
    }

    recent.forEach((lec) => {
      const course = adminCourses.find((c) => c.id === lec.course_id);
      const item = document.createElement('div');
      item.className = 'admin-mini-item';

      const info = document.createElement('div');
      info.className = 'admin-mini-info';
      const title = document.createElement('div');
      title.className = 'admin-mini-title';
      title.textContent = lec.title;
      const meta = document.createElement('div');
      meta.className = 'admin-mini-meta';
      meta.textContent = course ? `[${course.category || '기타'}] ${course.title}` : lec.course_id;
      info.append(title, meta);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'lms-delete-btn';
      delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
      delBtn.addEventListener('click', async () => {
        if (!supabaseClient || !isLmsManager()) return;
        const { error } = await supabaseClient.from('lectures').delete().eq('id', lec.id);
        if (error) {
          showAdminMessage(error.message, 'error');
          return;
        }
        adminLectures = adminLectures.filter((l) => l.id !== lec.id);
        showAdminMessage(t('acad_deleted_ok'), 'success', 'acad_deleted_ok');
        updateAdminKpis();
        renderAdminLms();
      });

      item.append(info, delBtn);
      adminRecentLectures.appendChild(item);
    });
  }

  function renderAdminPosts() {
    if (!adminRecentPosts) return;
    adminRecentPosts.innerHTML = '';

    const staffPosts = adminPosts.filter(
      (p) => p.board_type === 'notice' || p.board_type === 'calendar' || p.board_type === 'resource'
    );
    if (staffPosts.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'lms-empty-text';
      empty.textContent = t('acad_empty_posts');
      adminRecentPosts.appendChild(empty);
      return;
    }

    staffPosts.slice(0, 20).forEach((post) => {
      const item = document.createElement('div');
      item.className = 'admin-mini-item';

      const info = document.createElement('div');
      info.className = 'admin-mini-info';
      const title = document.createElement('div');
      title.className = 'admin-mini-title';
      title.textContent = post.title;

      const meta = document.createElement('div');
      meta.className = 'admin-mini-meta';
      const tag = document.createElement('span');
      tag.className = `acad-board-tag ${post.board_type === 'resource' ? 'resource' : post.board_type === 'calendar' ? 'fellowship' : 'qna'}`;
      tag.textContent = getBoardLabel(post.board_type);
      const dateSpan = document.createElement('span');
      dateSpan.textContent = post.event_date || formatShortDate(post.created_at);
      meta.append(tag, dateSpan);
      info.append(title, meta);

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'lms-delete-btn';
      delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
      delBtn.addEventListener('click', async () => {
        if (!supabaseClient || !isLmsManager()) return;
        const { error } = await supabaseClient.from('portal_posts').delete().eq('id', post.id);
        if (error) {
          showAdminMessage(error.message, 'error');
          return;
        }
        adminPosts = adminPosts.filter((p) => p.id !== post.id);
        showAdminMessage(t('acad_deleted_ok'), 'success', 'acad_deleted_ok');
        renderAdminPosts();
      });

      item.append(info, delBtn);
      adminRecentPosts.appendChild(item);
    });
  }

  function renderAdminGrades() {
    if (!adminDashGradesBody) return;
    adminDashGradesBody.innerHTML = '';

    const q = (adminGradeSearch ? adminGradeSearch.value : '').trim().toLowerCase();
    const filtered = adminEnrollments.filter((en) => {
      if (!q) return true;
      const prof = adminProfiles.find((p) => p.id === en.user_id);
      const course = adminCourses.find((c) => c.id === en.course_id);
      return (
        String((prof && prof.full_name) || '').toLowerCase().includes(q) ||
        String((prof && prof.email) || '').toLowerCase().includes(q) ||
        String((course && course.title) || '').toLowerCase().includes(q)
      );
    });

    if (filtered.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 6;
      td.className = 'acad-empty-cell';
      td.textContent = t('acad_empty_grades');
      tr.appendChild(td);
      adminDashGradesBody.appendChild(tr);
      return;
    }

    filtered.forEach((en) => {
      const prof = adminProfiles.find((p) => p.id === en.user_id);
      const course = adminCourses.find((c) => c.id === en.course_id);
      const tr = document.createElement('tr');

      const tdUser = document.createElement('td');
      const uWrap = document.createElement('div');
      uWrap.className = 'acad-user-cell';
      const uName = document.createElement('strong');
      uName.textContent = (prof && prof.full_name) || '-';
      const uEmail = document.createElement('span');
      uEmail.textContent = (prof && prof.email) || en.user_id;
      uWrap.append(uName, uEmail);
      tdUser.appendChild(uWrap);

      const tdCourse = document.createElement('td');
      tdCourse.textContent = course ? course.title : en.course_id;
      const tdTerm = document.createElement('td');
      tdTerm.textContent = en.term;

      const tdGrade = document.createElement('td');
      const gradeSelect = document.createElement('select');
      gradeSelect.className = 'form-input';
      GRADE_OPTIONS.forEach((g) => {
        const opt = document.createElement('option');
        opt.value = g;
        opt.textContent = g;
        gradeSelect.appendChild(opt);
      });
      gradeSelect.value = en.grade || '수강중';
      tdGrade.appendChild(gradeSelect);

      const tdNote = document.createElement('td');
      const noteInput = document.createElement('input');
      noteInput.type = 'text';
      noteInput.className = 'form-input';
      noteInput.value = en.note || '';
      tdNote.appendChild(noteInput);

      const tdSave = document.createElement('td');
      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn btn-primary lms-mini-btn';
      saveBtn.textContent = t('acad_save_btn');
      saveBtn.addEventListener('click', async () => {
        if (!supabaseClient) return;
        const { error } = await supabaseClient
          .from('enrollments')
          .update({ grade: gradeSelect.value, note: noteInput.value.trim() })
          .eq('id', en.id);
        if (error) {
          showAdminMessage(error.message, 'error');
          return;
        }
        en.grade = gradeSelect.value;
        en.note = noteInput.value.trim();
        showAdminMessage(t('acad_saved_ok'), 'success', 'acad_saved_ok');
      });
      tdSave.appendChild(saveBtn);

      tr.append(tdUser, tdCourse, tdTerm, tdGrade, tdNote, tdSave);
      adminDashGradesBody.appendChild(tr);
    });
  }

  function renderAdminAttendance() {
    if (adminAttendSetupNote) {
      adminAttendSetupNote.classList.toggle('hidden', !adminProgressSetupMissing);
    }

    if (adminAttendCourseFilter) {
      const prevCourse = adminAttendCourseFilter.value || 'ALL';
      adminAttendCourseFilter.innerHTML = '';
      const allOpt = document.createElement('option');
      allOpt.value = 'ALL';
      allOpt.textContent = t('admin_attend_all_courses');
      adminAttendCourseFilter.appendChild(allOpt);
      adminCourses.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `[${c.category || '기타'}] ${c.title}`;
        adminAttendCourseFilter.appendChild(opt);
      });
      if (prevCourse === 'ALL' || adminCourses.some((c) => c.id === prevCourse)) {
        adminAttendCourseFilter.value = prevCourse;
      }
    }

    const selectedCourse = adminAttendCourseFilter ? adminAttendCourseFilter.value : 'ALL';
    const q = (adminAttendSearch ? adminAttendSearch.value : '').trim().toLowerCase();

    // Base set filtered by course + search (used for summary stats)
    const baseRows = adminProgressRows.filter((row) => {
      if (selectedCourse && selectedCourse !== 'ALL' && row.course_id !== selectedCourse) return false;
      if (!q) return true;
      const prof = adminProfiles.find((p) => p.id === row.user_id);
      const course = adminCourses.find((c) => c.id === row.course_id);
      const lecture = adminLectures.find((l) => l.id === row.lecture_id);
      return (
        String((prof && prof.full_name) || '').toLowerCase().includes(q) ||
        String((prof && prof.email) || '').toLowerCase().includes(q) ||
        String((course && course.title) || '').toLowerCase().includes(q) ||
        String((lecture && lecture.title) || '').toLowerCase().includes(q)
      );
    });

    const totalCount = baseRows.length;
    const doneCount = baseRows.filter((r) => Boolean(r.completed)).length;
    const avgPct =
      totalCount > 0
        ? Math.round(baseRows.reduce((sum, r) => sum + (Number(r.progress_percent) || 0), 0) / totalCount)
        : 0;

    if (adminAttendTotalCount) adminAttendTotalCount.textContent = String(totalCount);
    if (adminAttendDoneCount) adminAttendDoneCount.textContent = String(doneCount);
    if (adminAttendAvgPct) adminAttendAvgPct.textContent = `${avgPct}%`;

    if (!adminDashAttendanceBody) return;
    adminDashAttendanceBody.innerHTML = '';

    const filtered = baseRows.filter((row) => {
      if (adminAttendanceFilter === 'completed') return Boolean(row.completed);
      if (adminAttendanceFilter === 'watching') return !row.completed;
      return true;
    });

    if (filtered.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 8;
      td.className = 'acad-empty-cell';
      td.textContent = t('admin_attend_empty');
      tr.appendChild(td);
      adminDashAttendanceBody.appendChild(tr);
      return;
    }

    filtered.forEach((row) => {
      const prof = adminProfiles.find((p) => p.id === row.user_id);
      const course = adminCourses.find((c) => c.id === row.course_id);
      const lecture = adminLectures.find((l) => l.id === row.lecture_id);
      const attempt = adminQuizAttempts.find(
        (a) => a.user_id === row.user_id && a.lecture_id === row.lecture_id
      );
      const pct = Math.min(100, Math.max(0, Number(row.progress_percent) || 0));
      const completed = Boolean(row.completed);

      const tr = document.createElement('tr');

      const tdUser = document.createElement('td');
      const uWrap = document.createElement('div');
      uWrap.className = 'acad-user-cell';
      const uName = document.createElement('strong');
      uName.textContent = (prof && prof.full_name) || '-';
      const uEmail = document.createElement('span');
      uEmail.textContent = (prof && prof.email) || row.user_id;
      uWrap.append(uName, uEmail);
      tdUser.appendChild(uWrap);

      const tdCourse = document.createElement('td');
      tdCourse.textContent = course ? course.title : row.course_id;

      const tdLecture = document.createElement('td');
      tdLecture.textContent = lecture ? lecture.title : row.lecture_id;

      const tdProgress = document.createElement('td');
      const pWrap = document.createElement('div');
      pWrap.className = 'admin-progress-cell';
      const pText = document.createElement('span');
      pText.className = `admin-progress-pct${completed ? ' done' : ''}`;
      pText.textContent = `${pct}%`;
      const pTrack = document.createElement('div');
      pTrack.className = 'admin-progress-track';
      const pFill = document.createElement('div');
      pFill.className = `admin-progress-fill${completed ? ' done' : ''}`;
      pFill.style.width = `${pct}%`;
      pTrack.appendChild(pFill);
      pWrap.append(pText, pTrack);
      tdProgress.appendChild(pWrap);

      const tdTime = document.createElement('td');
      tdTime.style.whiteSpace = 'nowrap';
      tdTime.textContent = `${formatTimeSec(row.last_position_sec)} / ${formatTimeSec(row.duration_sec)}`;

      const tdStatus = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = `grade-pill${completed ? ' done' : ''}`;
      pill.textContent = completed ? t('admin_attend_done') : t('admin_attend_watching');
      tdStatus.appendChild(pill);

      const tdQuiz = document.createElement('td');
      tdQuiz.style.whiteSpace = 'nowrap';
      if (attempt) {
        const qPill = document.createElement('span');
        qPill.className = `grade-pill${attempt.passed ? ' done' : ' warn'}`;
        qPill.textContent = `${attempt.score}${t('quiz_score_fmt')} (${attempt.passed ? t('quiz_pass_badge') : t('quiz_fail_badge')})`;
        tdQuiz.appendChild(qPill);
      } else {
        const none = document.createElement('span');
        none.style.color = '#94A3B8';
        none.style.fontSize = '0.78rem';
        none.textContent = t('admin_quiz_not_taken');
        tdQuiz.appendChild(none);
      }

      const tdUpdated = document.createElement('td');
      tdUpdated.style.whiteSpace = 'nowrap';
      tdUpdated.textContent = formatDateTimeShort(row.updated_at);

      tr.append(tdUser, tdCourse, tdLecture, tdProgress, tdTime, tdStatus, tdQuiz, tdUpdated);
      adminDashAttendanceBody.appendChild(tr);
    });
  }

  function renderAdminQuizEditorCards(questionsArr) {
    if (!adminQuizEditorList) return;
    adminQuizEditorList.innerHTML = '';
    const src = Array.isArray(questionsArr) ? questionsArr : [];

    for (let i = 0; i < 10; i += 1) {
      const q = src[i] || { question: '', options: ['', '', '', ''], answer: 0, explanation: '' };
      const opts = Array.isArray(q.options) ? q.options : ['', '', '', ''];

      const card = document.createElement('div');
      card.className = 'admin-quiz-q-card';
      card.setAttribute('data-editor-idx', String(i));

      const head = document.createElement('div');
      head.className = 'admin-quiz-q-head';
      head.textContent = `Q${i + 1}`;
      card.appendChild(head);

      const qInput = document.createElement('input');
      qInput.type = 'text';
      qInput.className = 'form-input';
      qInput.setAttribute('data-field', 'question');
      qInput.placeholder = `${i + 1}번 문제 내용을 입력하세요`;
      qInput.value = q.question || '';
      card.appendChild(qInput);

      const optsGrid = document.createElement('div');
      optsGrid.className = 'admin-quiz-opts-grid';
      for (let oi = 0; oi < 4; oi += 1) {
        const oInput = document.createElement('input');
        oInput.type = 'text';
        oInput.className = 'form-input';
        oInput.setAttribute('data-field', `opt-${oi}`);
        oInput.placeholder = `보기 ${oi + 1}`;
        oInput.value = opts[oi] || '';
        optsGrid.appendChild(oInput);
      }
      card.appendChild(optsGrid);

      const ansRow = document.createElement('div');
      ansRow.className = 'admin-quiz-answer-row';
      const ansSel = document.createElement('select');
      ansSel.className = 'form-input';
      ansSel.setAttribute('data-field', 'answer');
      for (let oi = 0; oi < 4; oi += 1) {
        const opt = document.createElement('option');
        opt.value = String(oi);
        opt.textContent = `정답: 보기 ${oi + 1}`;
        ansSel.appendChild(opt);
      }
      ansSel.value = String(Number(q.answer) >= 0 && Number(q.answer) < 4 ? Number(q.answer) : 0);

      const expInput = document.createElement('input');
      expInput.type = 'text';
      expInput.className = 'form-input';
      expInput.setAttribute('data-field', 'explanation');
      expInput.placeholder = '해설 (선택)';
      expInput.value = q.explanation || '';

      ansRow.append(ansSel, expInput);
      card.appendChild(ansRow);

      adminQuizEditorList.appendChild(card);
    }
  }

  function loadSelectedLectureIntoQuizEditor() {
    if (!adminQuizLectureSelect) return;
    const lecId = adminQuizLectureSelect.value;
    const lec = adminLectures.find((l) => l.id === lecId);
    if (!lec) {
      if (adminQuizPdfUrl) adminQuizPdfUrl.value = '';
      if (adminQuizTitle) adminQuizTitle.value = '';
      if (adminQuizPassScore) adminQuizPassScore.value = '70';
      renderQuizEditorEmpty();
      return;
    }

    const dbQuiz = adminQuizzesMap[lecId];
    const fallbackActs = isActsLessonOne(lec);
    if (adminQuizPdfUrl) {
      adminQuizPdfUrl.value = lec.summary_pdf_url || (fallbackActs ? DEFAULT_ACTS_01_PDF : '');
    }
    if (dbQuiz) {
      if (adminQuizTitle) adminQuizTitle.value = dbQuiz.title || `${lec.title} 퀴즈`;
      if (adminQuizPassScore) adminQuizPassScore.value = String(Number(dbQuiz.pass_score) || 70);
      renderAdminQuizEditorCards(dbQuiz.questions || []);
    } else if (fallbackActs) {
      if (adminQuizTitle) adminQuizTitle.value = DEFAULT_ACTS_01_QUIZ.title;
      if (adminQuizPassScore) adminQuizPassScore.value = String(DEFAULT_ACTS_01_QUIZ.pass_score);
      renderAdminQuizEditorCards(DEFAULT_ACTS_01_QUIZ.questions);
    } else {
      if (adminQuizTitle) adminQuizTitle.value = `${lec.title} 퀴즈`;
      if (adminQuizPassScore) adminQuizPassScore.value = '70';
      renderAdminQuizEditorCards([]);
    }
  }

  function renderQuizEditorEmpty() {
    renderAdminQuizEditorCards([]);
  }

  function renderAdminQuizManager() {
    if (!adminQuizLectureSelect) return;
    const prev = adminQuizLectureSelect.value;
    adminQuizLectureSelect.innerHTML = '';

    if (adminLectures.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = t('lms_no_lectures');
      adminQuizLectureSelect.appendChild(opt);
      renderQuizEditorEmpty();
      return;
    }

    adminLectures.forEach((lec) => {
      const course = adminCourses.find((c) => c.id === lec.course_id);
      const opt = document.createElement('option');
      opt.value = lec.id;
      opt.textContent = course ? `[${course.title}] ${lec.title}` : lec.title;
      adminQuizLectureSelect.appendChild(opt);
    });
    if (prev && adminLectures.some((l) => l.id === prev)) {
      adminQuizLectureSelect.value = prev;
    }
    loadSelectedLectureIntoQuizEditor();
  }

  function collectQuizQuestionsFromEditor() {
    if (!adminQuizEditorList) return [];
    const cards = adminQuizEditorList.querySelectorAll('.admin-quiz-q-card');
    const result = [];
    cards.forEach((card) => {
      const qVal = (card.querySelector('[data-field="question"]').value || '').trim();
      const opts = [0, 1, 2, 3].map((oi) => (card.querySelector(`[data-field="opt-${oi}"]`).value || '').trim());
      const ans = Number(card.querySelector('[data-field="answer"]').value) || 0;
      const exp = (card.querySelector('[data-field="explanation"]').value || '').trim();
      if (qVal && opts.some(Boolean)) {
        result.push({
          question: qVal,
          options: opts.map((o, idx) => o || `보기 ${idx + 1}`),
          answer: ans >= 0 && ans < 4 ? ans : 0,
          explanation: exp
        });
      }
    });
    return result;
  }

  function renderAdminAll() {
    updateAdminKpis();
    renderAdminUsers();
    renderAdminLms();
    renderAdminQuizManager();
    renderAdminPosts();
    renderAdminGrades();
    renderAdminAttendance();
    if (lastAdminNotice && lastAdminNotice.key) {
      showAdminMessage(t(lastAdminNotice.key), lastAdminNotice.type, lastAdminNotice.key);
    }
  }

  async function loadAdminData() {
    if (!supabaseClient || !isLmsManager()) return;
    showAdminMessage('');

    try {
      const [profRes, courseRes, lecRes, postRes, enrollRes, progRes, quizzesRes, attemptsRes] =
        await Promise.all([
          supabaseClient.from('profiles').select('*').order('created_at', { ascending: false }),
          supabaseClient.from('courses').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
          supabaseClient.from('lectures').select('*').order('created_at', { ascending: true }),
          supabaseClient.from('portal_posts').select('*').order('created_at', { ascending: false }),
          supabaseClient.from('enrollments').select('*').order('created_at', { ascending: false }),
          supabaseClient.from('lecture_progress').select('*').order('updated_at', { ascending: false }),
          supabaseClient.from('lecture_quizzes').select('*'),
          supabaseClient.from('quiz_attempts').select('*').order('submitted_at', { ascending: false })
        ]);

      adminProfiles = profRes.error ? [] : profRes.data || [];
      adminCourses = courseRes.error ? [] : courseRes.data || [];
      adminLectures = lecRes.error ? [] : lecRes.data || [];
      adminPosts = postRes.error ? [] : postRes.data || [];
      adminEnrollments = enrollRes.error ? [] : enrollRes.data || [];

      if (progRes && !progRes.error) {
        adminProgressRows = progRes.data || [];
        adminProgressSetupMissing = false;
      } else {
        adminProgressRows = [];
        adminProgressSetupMissing = true;
      }

      adminQuizzesMap = {};
      if (quizzesRes && !quizzesRes.error && Array.isArray(quizzesRes.data)) {
        quizzesRes.data.forEach((q) => {
          if (q && q.lecture_id) adminQuizzesMap[q.lecture_id] = q;
        });
      }
      adminQuizAttempts = attemptsRes && !attemptsRes.error ? attemptsRes.data || [] : [];

      if (postRes.error || enrollRes.error) {
        showAdminMessage(t('acad_err_setup_required'), 'error', 'acad_err_setup_required');
      }
    } catch (_) {
      showAdminMessage(t('acad_err_setup_required'), 'error', 'acad_err_setup_required');
    }

    renderAdminAll();
  }

  function openAdminModal(initialTab = 'users') {
    if (!adminModal || !isLmsManager()) return;
    setPortalHash('admin');
    if (adminDashRoleBadge) {
      adminDashRoleBadge.textContent = getRoleLabel(currentRole);
      applyRoleBadgeClass(adminDashRoleBadge, currentRole);
    }
    switchAdminTab(initialTab);
    adminModal.classList.add('active');
    syncBodyScrollLock();
    loadAdminData();
  }

  function closeAdminModal() {
    if (!adminModal) return;
    clearPortalHash('admin');
    adminModal.classList.remove('active');
    syncBodyScrollLock();
  }

  // =========================================================================
  // SRS Official Information Reader Modal (22 Migrated Pages)
  // =========================================================================
  function getCategoryLabel(cat) {
    if (!cat) return '';
    return cat.labelKey ? t(cat.labelKey) : cat.defaultLabel || '';
  }

  function getPageNavLabel(pageRef) {
    if (!pageRef) return '';
    return pageRef.labelKey ? t(pageRef.labelKey) : pageRef.label || '';
  }

  function renderInfoBlock(block) {
    const frag = document.createDocumentFragment();
    if (!block) return frag;

    if (block.type === 'paragraphs' && Array.isArray(block.items)) {
      block.items.forEach((text) => {
        const p = document.createElement('p');
        p.className = 'info-paragraph';
        p.textContent = text;
        frag.appendChild(p);
      });
    } else if (block.type === 'subheading') {
      const h = document.createElement('h4');
      h.className = 'info-subheading';
      h.textContent = block.text || '';
      frag.appendChild(h);
    } else if (block.type === 'signature') {
      const sig = document.createElement('div');
      sig.className = 'info-signature';
      const strong = document.createElement('strong');
      strong.textContent = block.name || '';
      const span = document.createElement('span');
      span.textContent = block.role || '';
      sig.append(strong, span);
      frag.appendChild(sig);
    } else if (block.type === 'callout') {
      const box = document.createElement('div');
      box.className = 'info-callout';
      if (block.title) {
        const h = document.createElement('h4');
        h.textContent = block.title;
        box.appendChild(h);
      }
      const p = document.createElement('p');
      p.textContent = block.text || '';
      box.appendChild(p);
      frag.appendChild(box);
    } else if (block.type === 'features' && Array.isArray(block.items)) {
      const grid = document.createElement('div');
      grid.className = 'info-feature-grid';
      block.items.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'info-feature-card';
        const head = document.createElement('div');
        head.className = 'info-feature-head';
        const icon = document.createElement('span');
        icon.className = 'info-feature-icon';
        icon.innerHTML = `<i class="${item.icon || 'fa-solid fa-star'}"></i>`;
        const titleBox = document.createElement('div');
        const tag = document.createElement('div');
        tag.className = 'info-card-badge';
        tag.textContent = item.tag || '';
        const h = document.createElement('h4');
        h.textContent = item.title || '';
        titleBox.append(tag, h);
        head.append(icon, titleBox);
        const p = document.createElement('p');
        p.textContent = item.text || '';
        card.append(head, p);
        grid.appendChild(card);
      });
      frag.appendChild(grid);
    } else if (block.type === 'cards' && Array.isArray(block.items)) {
      const grid = document.createElement('div');
      grid.className = 'info-cards-grid';
      block.items.forEach((item) => {
        const card = document.createElement('div');
        card.className = 'info-detail-card';
        if (item.badge) {
          const badge = document.createElement('span');
          badge.className = 'info-card-badge';
          badge.textContent = item.badge;
          card.appendChild(badge);
        }
        const h = document.createElement('h4');
        h.textContent = item.title || '';
        const p = document.createElement('p');
        p.textContent = item.text || '';
        card.append(h, p);
        grid.appendChild(card);
      });
      frag.appendChild(grid);
    } else if (block.type === 'faculty' && Array.isArray(block.departments)) {
      block.departments.forEach((dept) => {
        const sec = document.createElement('div');
        sec.className = 'info-faculty-dept';
        const h = document.createElement('h4');
        h.className = 'info-faculty-dept-title';
        h.textContent = dept.name || '';
        sec.appendChild(h);

        const grid = document.createElement('div');
        grid.className = 'info-faculty-grid';
        (dept.members || []).forEach((m) => {
          const card = document.createElement('div');
          card.className = 'info-faculty-card';
          const avatar = document.createElement('div');
          avatar.className = 'info-faculty-avatar';
          avatar.textContent = (m.name || 'S').trim().charAt(0);
          const info = document.createElement('div');
          info.className = 'info-faculty-info';
          const h5 = document.createElement('h5');
          h5.textContent = m.name || '';
          const role = document.createElement('div');
          role.className = 'info-faculty-role';
          role.textContent = m.role || '';
          const ul = document.createElement('ul');
          (m.credentials || []).forEach((c) => {
            const li = document.createElement('li');
            li.textContent = c;
            ul.appendChild(li);
          });
          info.append(h5, role, ul);
          card.append(avatar, info);
          grid.appendChild(card);
        });
        sec.appendChild(grid);
        frag.appendChild(sec);
      });
    } else if (block.type === 'courseGroups' && Array.isArray(block.groups)) {
      block.groups.forEach((g) => {
        const wrap = document.createElement('div');
        wrap.className = 'info-course-group';
        const h = document.createElement('h4');
        h.className = 'info-course-group-title';
        h.textContent = g.title || '';
        wrap.appendChild(h);
        if (g.meta) {
          const meta = document.createElement('p');
          meta.className = 'info-course-group-meta';
          meta.textContent = g.meta;
          wrap.appendChild(meta);
        }
        const grid = document.createElement('div');
        grid.className = 'info-course-grid';
        (g.courses || []).forEach((cname) => {
          const chip = document.createElement('div');
          chip.className = 'info-course-chip';
          chip.textContent = cname;
          grid.appendChild(chip);
        });
        wrap.appendChild(grid);
        frag.appendChild(wrap);
      });
    } else if (block.type === 'table' && Array.isArray(block.headers) && Array.isArray(block.rows)) {
      if (block.title) {
        const h = document.createElement('h4');
        h.className = 'info-subheading';
        h.style.marginTop = '0.25rem';
        h.textContent = block.title;
        frag.appendChild(h);
      }
      const wrap = document.createElement('div');
      wrap.className = 'acad-table-wrap';
      wrap.style.marginBottom = '1rem';
      const table = document.createElement('table');
      table.className = 'acad-table';
      const thead = document.createElement('thead');
      const headTr = document.createElement('tr');
      block.headers.forEach((ht) => {
        const th = document.createElement('th');
        th.textContent = ht;
        headTr.appendChild(th);
      });
      thead.appendChild(headTr);
      const tbody = document.createElement('tbody');
      block.rows.forEach((row) => {
        const tr = document.createElement('tr');
        row.forEach((cell) => {
          const td = document.createElement('td');
          td.textContent = cell;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.append(thead, tbody);
      wrap.appendChild(table);
      frag.appendChild(wrap);
      if (block.note) {
        const np = document.createElement('p');
        np.className = 'info-course-group-meta';
        np.textContent = block.note;
        frag.appendChild(np);
      }
    } else if (block.type === 'list' && Array.isArray(block.items)) {
      const list = document.createElement(block.ordered ? 'ol' : 'ul');
      list.className = 'info-list';
      block.items.forEach((text) => {
        const li = document.createElement('li');
        li.textContent = text;
        list.appendChild(li);
      });
      frag.appendChild(list);
    } else if (block.type === 'links' && Array.isArray(block.items)) {
      const row = document.createElement('div');
      row.className = 'info-links-row';
      block.items.forEach((item) => {
        const url = String(item.url || '').trim();
        if (!/^https?:\/\/|^mailto:/i.test(url)) return;
        const a = document.createElement('a');
        a.href = url;
        if (!/^mailto:/i.test(url)) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        a.className = 'btn btn-primary';
        a.innerHTML = `<i class="${item.icon || 'fa-solid fa-link'}"></i>`;
        const span = document.createElement('span');
        span.textContent = item.label || url;
        a.appendChild(span);
        row.appendChild(a);
      });
      frag.appendChild(row);
    }

    return frag;
  }

  function renderInfoModal(pageId) {
    const content = window.SRS_CONTENT;
    if (!content || !content.pages) return;
    const page = content.pages[pageId] || content.pages.s1_1;
    if (!page) return;
    activeInfoPageId = pageId in content.pages ? pageId : 's1_1';

    // Determine active category (preserve current category if shared page like s1_5/s1_4 belongs to it)
    const curCatObj = content.categories.find((c) => c.id === activeInfoCategory);
    if (!curCatObj || !curCatObj.pages.some((p) => p.id === activeInfoPageId)) {
      activeInfoCategory = page.category || 'intro';
    }
    const catObj = content.categories.find((c) => c.id === activeInfoCategory) || content.categories[0];

    if (infoModalTitle) infoModalTitle.textContent = getCategoryLabel(catObj);
    if (infoModalSub) infoModalSub.textContent = page.title || '';

    // Render 4 top category tabs
    if (infoCategoryTabs) {
      infoCategoryTabs.innerHTML = '';
      content.categories.forEach((cat) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `acad-tab${cat.id === activeInfoCategory ? ' active' : ''}`;
        btn.textContent = getCategoryLabel(cat);
        btn.addEventListener('click', () => {
          activeInfoCategory = cat.id;
          renderInfoModal(cat.defaultPage);
        });
        infoCategoryTabs.appendChild(btn);
      });
    }

    // Render left sidebar submenu
    if (infoSidebarList) {
      infoSidebarList.innerHTML = '';
      catObj.pages.forEach((pRef) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `info-nav-item${pRef.id === activeInfoPageId ? ' active' : ''}`;
        btn.textContent = getPageNavLabel(pRef);
        btn.addEventListener('click', () => {
          renderInfoModal(pRef.id);
        });
        infoSidebarList.appendChild(btn);
      });
    }

    // Render article body
    if (infoArticleBody) {
      infoArticleBody.innerHTML = '';
      if (page.badge) {
        const badge = document.createElement('span');
        badge.className = 'info-article-badge';
        badge.textContent = page.badge;
        infoArticleBody.appendChild(badge);
      }
      const h3 = document.createElement('h3');
      h3.className = 'info-article-title';
      h3.textContent = page.title || '';
      infoArticleBody.appendChild(h3);
      if (page.subtitle) {
        const sub = document.createElement('p');
        sub.className = 'info-article-sub';
        sub.textContent = page.subtitle;
        infoArticleBody.appendChild(sub);
      }
      (page.blocks || []).forEach((block) => {
        infoArticleBody.appendChild(renderInfoBlock(block));
      });
      infoArticleBody.scrollTop = 0;
    }
  }

  function openInfoModal(pageId, preferredCategory = null) {
    if (!infoModal || !window.SRS_CONTENT) return;
    if (preferredCategory) activeInfoCategory = preferredCategory;
    renderInfoModal(pageId);
    infoModal.classList.add('active');
    syncBodyScrollLock();
  }

  function closeInfoModal() {
    if (!infoModal) return;
    infoModal.classList.remove('active');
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
    if (lmsModal && lmsModal.classList.contains('active')) {
      setLmsFullscreen(isLmsFullscreen);
      renderLmsLectures();
    }
    if (acadModal && acadModal.classList.contains('active')) {
      if (acadRoleBadge) {
        acadRoleBadge.textContent = roleLabel;
        applyRoleBadgeClass(acadRoleBadge, badgeStyleKey);
      }
      renderAcademicAll();
    }
    if (adminModal && adminModal.classList.contains('active')) {
      if (adminDashRoleBadge) {
        adminDashRoleBadge.textContent = roleLabel;
        applyRoleBadgeClass(adminDashRoleBadge, badgeStyleKey);
      }
      renderAdminAll();
    }
    if (infoModal && infoModal.classList.contains('active')) {
      renderInfoModal(activeInfoPageId);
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
      closeAcademicModal();
      closeAdminModal();
      setHeaderPendingBadge(0);
    }
    renderAuthUI();
    if (currentSession && currentSession.user && isLmsManager()) {
      refreshPendingBadge();
    }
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
  if (closeAcadModalBtn) closeAcadModalBtn.addEventListener('click', closeAcademicModal);

  if (headerAdminPortalBtn) {
    headerAdminPortalBtn.addEventListener('click', () => {
      if (!isLmsManager()) {
        openAuthModal('login', t('auth_no_permission'), 'error', 'auth_no_permission');
        return;
      }
      openAdminModal('users');
    });
  }
  if (closeAdminModalBtn) closeAdminModalBtn.addEventListener('click', closeAdminModal);
  if (closeInfoModalBtn) closeInfoModalBtn.addEventListener('click', closeInfoModal);
  if (infoModal) {
    infoModal.addEventListener('click', (e) => {
      if (e.target === infoModal) closeInfoModal();
    });
  }
  document.querySelectorAll('[data-info-page]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const pageId = el.getAttribute('data-info-page');
      const navItem = el.closest('.nav-item');
      let prefCat = null;
      if (navItem) {
        const topLink = navItem.querySelector('[data-i18n]');
        const k = topLink ? topLink.getAttribute('data-i18n') : '';
        if (k === 'nav_about') prefCat = 'intro';
        else if (k === 'nav_academics') prefCat = 'graduate';
        else if (k === 'nav_extension') prefCat = 'extension';
        else if (k === 'nav_admissions') prefCat = 'admissions';
      }
      if (mainNav && mainNav.classList.contains('mobile-active')) {
        mainNav.classList.remove('mobile-active');
      }
      openInfoModal(pageId, prefCat);
    });
  });
  if (adminKpiPendingCard) {
    adminKpiPendingCard.addEventListener('click', () => {
      adminUserFilter = 'pending';
      adminUserFilterPills.forEach((b) =>
        b.classList.toggle('active', b.getAttribute('data-user-filter') === 'pending')
      );
      switchAdminTab('users');
      renderAdminUsers();
    });
  }
  adminTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchAdminTab(btn.getAttribute('data-admin-tab'));
      showAdminMessage('');
    });
  });
  adminUserFilterPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      adminUserFilter = btn.getAttribute('data-user-filter') || 'all';
      adminUserFilterPills.forEach((b) => b.classList.toggle('active', b === btn));
      renderAdminUsers();
    });
  });
  if (adminUserSearch) adminUserSearch.addEventListener('input', renderAdminUsers);

  async function deleteUserAccount(targetUserId, displayName, isSelf, notifyFn) {
    if (!supabaseClient || !currentSession) return;
    const label = displayName || targetUserId;
    const confirmMsg = isSelf
      ? t('self_delete_confirm')
      : t('admin_delete_confirm').replace('{name}', label);
    if (!window.confirm(confirmMsg)) return;

    const { data, error } = await supabaseClient.functions.invoke('delete-user-account', {
      body: { targetUserId: isSelf ? currentSession.user.id : targetUserId }
    });

    if (error || (data && data.error)) {
      const msg = (data && data.error) || (error && error.message) || t('account_delete_fail');
      if (typeof notifyFn === 'function') notifyFn(msg, 'error');
      else window.alert(msg);
      return;
    }

    if (isSelf) {
      window.alert(t('self_delete_done'));
      await supabaseClient.auth.signOut();
      if (academicSystemModal) closeModal(academicSystemModal);
      if (adminPortalModal) closeModal(adminPortalModal);
      return;
    }

    acadProfiles = acadProfiles.filter((p) => p.id !== targetUserId);
    if (typeof notifyFn === 'function') {
      notifyFn(t('admin_delete_done'), 'success');
    }
    updateAdminKpis();
    renderAdminUsers();
    renderAcadRecord();
  }

  const selfDeleteAccountBtn = document.getElementById('selfDeleteAccountBtn');
  if (selfDeleteAccountBtn) {
    selfDeleteAccountBtn.addEventListener('click', () => {
      if (!currentSession || !currentSession.user) return;
      const myName = (myAcadProfile && (myAcadProfile.full_name || myAcadProfile.email)) || currentSession.user.email || '';
      deleteUserAccount(currentSession.user.id, myName, true, showAcadMessage);
    });
  }
  if (adminGradeSearch) adminGradeSearch.addEventListener('input', renderAdminGrades);
  adminAttendFilterPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      adminAttendanceFilter = btn.getAttribute('data-attend-filter') || 'all';
      adminAttendFilterPills.forEach((b) => b.classList.toggle('active', b === btn));
      renderAdminAttendance();
    });
  });
  if (adminAttendCourseFilter) adminAttendCourseFilter.addEventListener('change', renderAdminAttendance);
  if (adminAttendSearch) adminAttendSearch.addEventListener('input', renderAdminAttendance);
  if (adminAttendRefreshBtn) adminAttendRefreshBtn.addEventListener('click', loadAdminData);
  if (lmsSpeedControls) {
    lmsSpeedControls.querySelectorAll('.lms-speed-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rate = Number(btn.getAttribute('data-speed'));
        if (!VALID_SPEEDS.includes(rate)) return;
        currentPlaybackRate = rate;
        localStorage.setItem('srs_playback_rate', String(rate));
        updateSpeedButtonsUI();
        applyPlaybackRateToPlayer(activePlayer, lmsVideoFrameEl, rate);
      });
    });
  }
  if (lmsRestartBtn) {
    lmsRestartBtn.addEventListener('click', () => {
      if (!currentPlayingLecture) return;
      currentPlaybackState.seconds = 0;
      if (lmsResumeHint) {
        lmsResumeHint.classList.add('hidden');
        lmsResumeHint.textContent = '';
      }
      if (activePlayer && typeof activePlayer.setCurrentTime === 'function') {
        try {
          activePlayer.setCurrentTime(0);
        } catch (_) {}
      }
      saveLectureProgress(currentPlayingLecture, 0, currentPlaybackState.duration, { immediate: true });
    });
  }
  if (lmsPdfBtn) {
    lmsPdfBtn.addEventListener('click', () => {
      const lecture = lmsLectures.find((l) => l.id === activeLectureId);
      if (!lecture) return;
      setPdfSplitMode(!isPdfSplitOpen, lecture);
    });
  }
  if (lmsPdfSplitBackBtn) {
    lmsPdfSplitBackBtn.addEventListener('click', () => {
      setPdfSplitMode(false);
    });
  }
  if (lmsQuizBtn) {
    lmsQuizBtn.addEventListener('click', () => {
      const lecture = lmsLectures.find((l) => l.id === activeLectureId);
      if (lecture) openQuizModal(lecture);
    });
  }
  if (closeQuizModalBtn) closeQuizModalBtn.addEventListener('click', closeQuizModal);
  if (quizCloseFooterBtn) quizCloseFooterBtn.addEventListener('click', closeQuizModal);
  if (quizSubmitBtn) quizSubmitBtn.addEventListener('click', submitActiveQuiz);
  if (quizRetryBtn) {
    quizRetryBtn.addEventListener('click', () => {
      if (!activeQuizData) return;
      activeQuizSubmitted = false;
      showQuizMessage('');
      if (quizResultBanner) quizResultBanner.classList.add('hidden');
      if (quizSubmitBtn) quizSubmitBtn.classList.remove('hidden');
      if (quizRetryBtn) quizRetryBtn.classList.add('hidden');
      renderQuizQuestions(activeQuizData, null, false);
      if (quizQuestionsContainer) quizQuestionsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
  if (closePdfModalBtn) closePdfModalBtn.addEventListener('click', closePdfModal);
  if (closeLibModalBtn) closeLibModalBtn.addEventListener('click', closeLibraryModal);
  if (openLiveRoomBtn) openLiveRoomBtn.addEventListener('click', openLiveClassroom);
  if (closeLiveModalBtn) closeLiveModalBtn.addEventListener('click', closeLiveClassroom);
  liveLayoutBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.getAttribute('data-live-view') || 'split';
      liveLayoutBtns.forEach((b) => b.classList.toggle('active', b === btn));
      if (liveSplitLayout) {
        liveSplitLayout.classList.remove('view-video', 'view-board');
        if (view === 'video') liveSplitLayout.classList.add('view-video');
        if (view === 'board') liveSplitLayout.classList.add('view-board');
      }
      requestAnimationFrame(() => resizeLiveCanvas(true));
    });
  });
  if (toggleLiveUrlBtn && liveRoomUrlForm) {
    toggleLiveUrlBtn.addEventListener('click', () => {
      liveRoomUrlForm.classList.toggle('hidden');
    });
  }
  if (liveRoomUrlForm) {
    liveRoomUrlForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient || !isLmsManager()) return;
      const rawUrl = (liveRoomUrlInput ? liveRoomUrlInput.value : '').trim();
      const safeUrl = sanitizeHttpUrl(rawUrl);
      if (!safeUrl) {
        showLiveMessage(t('live_url_invalid'), 'error');
        return;
      }
      const course = lmsCourses.find((c) => c.id === activeCourseId);
      if (!course) {
        showLiveMessage(t('acad_select_course_first'), 'error');
        return;
      }
      const { error } = await supabaseClient
        .from('courses')
        .update({ live_room_url: safeUrl })
        .eq('id', course.id);
      if (error) {
        showLiveMessage(error.message, 'error');
        return;
      }
      course.live_room_url = safeUrl;
      renderLiveVideoPane(course);
      liveRoomUrlForm.classList.add('hidden');
      showLiveMessage(t('live_url_saved'), 'success');
    });
  }
  liveColorDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      livePenColor = dot.getAttribute('data-color') || '#0F172A';
      liveIsEraser = false;
      if (liveEraserBtn) liveEraserBtn.classList.remove('active');
      liveColorDots.forEach((d) => d.classList.toggle('active', d === dot));
    });
  });
  if (liveEraserBtn) {
    liveEraserBtn.addEventListener('click', () => {
      liveIsEraser = !liveIsEraser;
      liveEraserBtn.classList.toggle('active', liveIsEraser);
    });
  }
  if (liveClearBoardBtn) {
    liveClearBoardBtn.addEventListener('click', () => {
      clearLocalWhiteboard();
      if (liveBoardChannel) {
        liveBoardChannel.send({ type: 'broadcast', event: 'clear', payload: {} });
      }
    });
  }
  if (liveSaveBoardBtn && liveCanvas) {
    liveSaveBoardBtn.addEventListener('click', () => {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = liveCanvas.width;
      exportCanvas.height = liveCanvas.height;
      const eCtx = exportCanvas.getContext('2d');
      if (!eCtx) return;
      eCtx.fillStyle = '#FFFFFF';
      eCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
      eCtx.drawImage(liveCanvas, 0, 0);
      const link = document.createElement('a');
      link.download = `srs-whiteboard-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.png`;
      link.href = exportCanvas.toDataURL('image/png');
      link.click();
    });
  }
  if (liveCanvas) {
    const startDraw = (e) => {
      e.preventDefault();
      if (liveCanvas.setPointerCapture) {
        try { liveCanvas.setPointerCapture(e.pointerId); } catch (_) {}
      }
      liveIsDrawing = true;
      liveLastPoint = getNormalizedCanvasPoint(e);
    };
    const moveDraw = (e) => {
      if (!liveIsDrawing || !liveLastPoint) return;
      e.preventDefault();
      const nextPt = getNormalizedCanvasPoint(e);
      const size = Number(livePenSize ? livePenSize.value : 4) || 4;
      const seg = {
        x0: liveLastPoint.x,
        y0: liveLastPoint.y,
        x1: nextPt.x,
        y1: nextPt.y,
        color: livePenColor,
        size: liveIsEraser ? Math.max(16, size * 3) : size,
        erase: liveIsEraser
      };
      drawNormalizedStroke(seg);
      if (liveBoardChannel) {
        liveBoardChannel.send({ type: 'broadcast', event: 'stroke', payload: seg });
      }
      liveLastPoint = nextPt;
    };
    const endDraw = () => {
      liveIsDrawing = false;
      liveLastPoint = null;
    };
    liveCanvas.addEventListener('pointerdown', startDraw);
    liveCanvas.addEventListener('pointermove', moveDraw);
    liveCanvas.addEventListener('pointerup', endDraw);
    liveCanvas.addEventListener('pointercancel', endDraw);
  }
  window.addEventListener('resize', () => {
    if (liveModal && liveModal.classList.contains('active')) {
      resizeLiveCanvas(true);
    }
  });
  libCategoryPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeLibCategory = btn.getAttribute('data-lib-cat') || 'ALL';
      libCategoryPills.forEach((b) => b.classList.toggle('active', b === btn));
      renderLibraryBooks();
    });
  });
  if (libSearchInput) libSearchInput.addEventListener('input', renderLibraryBooks);
  if (toggleLibUploadBtn && libUploadForm) {
    toggleLibUploadBtn.addEventListener('click', () => {
      libUploadForm.classList.toggle('hidden');
    });
  }
  if (libUploadForm) {
    libUploadForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient || !isLmsManager()) return;
      const title = document.getElementById('libBookTitle').value.trim();
      const author = document.getElementById('libBookAuthor').value.trim();
      const category = document.getElementById('libBookCategory').value || '청교도 원전';
      const pdfFile = document.getElementById('libBookPdfFile').files[0];
      const thumbFile = document.getElementById('libBookThumbFile').files[0];
      const useAutoThumb = document.getElementById('libAutoThumbCheck').checked;
      if (!title || !pdfFile) return;

      showLibMessage(t('admin_upload_init'), 'info');
      if (libUploadSubmitBtn) libUploadSubmitBtn.disabled = true;

      try {
        const ts = Date.now();
        const safePdfName = `${ts}_${pdfFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
        const { error: pdfErr } = await supabaseClient.storage
          .from('library-books')
          .upload(`pdfs/${safePdfName}`, pdfFile, { contentType: 'application/pdf', upsert: false });
        if (pdfErr) throw pdfErr;

        const { data: pdfPub } = supabaseClient.storage
          .from('library-books')
          .getPublicUrl(`pdfs/${safePdfName}`);
        const pdfUrl = pdfPub ? pdfPub.publicUrl : '';

        let thumbnailUrl = '';
        if (thumbFile) {
          const safeThumb = `${ts}_${thumbFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
          const { error: thErr } = await supabaseClient.storage
            .from('library-books')
            .upload(`thumbs/${safeThumb}`, thumbFile, { upsert: false });
          if (!thErr) {
            const { data: thPub } = supabaseClient.storage
              .from('library-books')
              .getPublicUrl(`thumbs/${safeThumb}`);
            if (thPub) thumbnailUrl = thPub.publicUrl;
          }
        } else if (useAutoThumb) {
          const autoBlob = await generateAutoBookCoverBlob(title, author, category);
          if (autoBlob) {
            const autoName = `${ts}_cover.png`;
            const { error: autoErr } = await supabaseClient.storage
              .from('library-books')
              .upload(`thumbs/${autoName}`, autoBlob, { contentType: 'image/png', upsert: false });
            if (!autoErr) {
              const { data: autoPub } = supabaseClient.storage
                .from('library-books')
                .getPublicUrl(`thumbs/${autoName}`);
              if (autoPub) thumbnailUrl = autoPub.publicUrl;
            }
          }
        }

        const { data: row, error: insErr } = await supabaseClient
          .from('library_books')
          .insert([{
            title,
            author,
            category,
            pdf_url: pdfUrl,
            thumbnail_url: thumbnailUrl,
            uploaded_by: currentSession && currentSession.user ? currentSession.user.id : null
          }])
          .select()
          .single();
        if (insErr) throw insErr;

        libBooks.unshift(row);
        libUploadForm.reset();
        document.getElementById('libAutoThumbCheck').checked = true;
        libUploadForm.classList.add('hidden');
        showLibMessage(t('lib_saved_ok'), 'success');
        renderLibraryBooks();
      } catch (err) {
        showLibMessage((err && err.message) || t('lib_setup_err'), 'error');
      } finally {
        if (libUploadSubmitBtn) libUploadSubmitBtn.disabled = false;
      }
    });
  }
  if (adminQuizLectureSelect) {
    adminQuizLectureSelect.addEventListener('change', loadSelectedLectureIntoQuizEditor);
  }
  if (adminQuizLoadSampleBtn) {
    adminQuizLoadSampleBtn.addEventListener('click', () => {
      if (adminQuizPdfUrl) adminQuizPdfUrl.value = DEFAULT_ACTS_01_PDF;
      if (adminQuizTitle) adminQuizTitle.value = DEFAULT_ACTS_01_QUIZ.title;
      if (adminQuizPassScore) adminQuizPassScore.value = String(DEFAULT_ACTS_01_QUIZ.pass_score);
      renderAdminQuizEditorCards(DEFAULT_ACTS_01_QUIZ.questions);
    });
  }
  if (adminQuizToggleJsonBtn && adminQuizJsonWrap) {
    adminQuizToggleJsonBtn.addEventListener('click', () => {
      adminQuizJsonWrap.classList.toggle('hidden');
    });
  }
  if (adminQuizApplyJsonBtn && adminQuizJsonInput) {
    adminQuizApplyJsonBtn.addEventListener('click', () => {
      try {
        const parsed = JSON.parse(adminQuizJsonInput.value.trim());
        if (!Array.isArray(parsed) || parsed.length === 0) {
          throw new Error('Not array');
        }
        renderAdminQuizEditorCards(parsed);
        if (adminQuizJsonWrap) adminQuizJsonWrap.classList.add('hidden');
      } catch (_) {
        showAdminMessage(t('admin_quiz_invalid_json'), 'error', 'admin_quiz_invalid_json');
      }
    });
  }
  if (adminQuizSaveBtn) {
    adminQuizSaveBtn.addEventListener('click', async () => {
      if (!supabaseClient || !isLmsManager()) return;
      const lectureId = adminQuizLectureSelect ? adminQuizLectureSelect.value : '';
      if (!lectureId) return;
      const pdfUrl = sanitizePdfUrl(adminQuizPdfUrl ? adminQuizPdfUrl.value : '');
      const title = (adminQuizTitle ? adminQuizTitle.value : '').trim();
      const passScore = Math.min(100, Math.max(0, Number(adminQuizPassScore ? adminQuizPassScore.value : 70) || 70));
      const questions = collectQuizQuestionsFromEditor();

      const pdfRes = await supabaseClient
        .from('lectures')
        .update({ summary_pdf_url: pdfUrl })
        .eq('id', lectureId);
      if (pdfRes.error) {
        showAdminMessage(pdfRes.error.message, 'error');
        return;
      }
      const lecObj = adminLectures.find((l) => l.id === lectureId);
      if (lecObj) lecObj.summary_pdf_url = pdfUrl;

      if (questions.length > 0) {
        const { data, error } = await supabaseClient
          .from('lecture_quizzes')
          .upsert(
            { lecture_id: lectureId, title, pass_score: passScore, questions, updated_at: new Date().toISOString() },
            { onConflict: 'lecture_id' }
          )
          .select()
          .single();
        if (error) {
          showAdminMessage(error.message, 'error');
          return;
        }
        adminQuizzesMap[lectureId] = data;
      }

      showAdminMessage(t('admin_quiz_saved_ok'), 'success', 'admin_quiz_saved_ok');
    });
  }
  window.addEventListener('pagehide', () => {
    flushActiveLectureProgress(true);
  });
  if (adminOpenLmsBtn) {
    adminOpenLmsBtn.addEventListener('click', () => {
      closeAdminModal();
      openLmsModal();
    });
  }
  if (adminPostBoard && adminPostDate) {
    adminPostBoard.addEventListener('change', () => {
      const isCal = adminPostBoard.value === 'calendar';
      adminPostDate.classList.toggle('hidden', !isCal);
      adminPostDate.required = isCal;
    });
  }
  if (adminCourseForm) {
    adminCourseForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient || !isLmsManager()) return;
      const category = (document.getElementById('adminCourseCategory').value || '').trim() || '조직신학';
      const title = document.getElementById('adminCourseTitle').value.trim();
      const description = document.getElementById('adminCourseDesc').value.trim();
      if (!title) return;

      const { data, error } = await supabaseClient
        .from('courses')
        .insert([{ title, description, category, sort_order: adminCourses.length + 1 }])
        .select()
        .single();
      if (error) {
        showAdminMessage(error.message, 'error');
        return;
      }
      adminCourses.push(data);
      adminCourseForm.reset();
      showAdminMessage(t('admin_course_created_ok'), 'success', 'admin_course_created_ok');
      updateAdminKpis();
      renderAdminLms();
      if (adminLectureCourseSelect) adminLectureCourseSelect.value = data.id;
    });
  }
  function formatFileSizeMB(bytes) {
    const num = Number(bytes) || 0;
    if (num <= 0) return '0 MB';
    return `${(num / (1024 * 1024)).toFixed(1)} MB`;
  }

  function resetAdminUploadFileUI() {
    adminSelectedVideoFile = null;
    if (adminLectureFileInput) adminLectureFileInput.value = '';
    if (adminUploadDropzone) adminUploadDropzone.classList.remove('has-file', 'drag-over');
    if (adminUploadFileName) adminUploadFileName.textContent = t('admin_upload_file_ph');
    if (adminUploadFileSize) {
      adminUploadFileSize.textContent = '';
      adminUploadFileSize.classList.add('hidden');
    }
    if (adminUploadProgressWrap) adminUploadProgressWrap.classList.add('hidden');
    if (adminUploadProgressFill) adminUploadProgressFill.style.width = '0%';
    if (adminUploadStatusText) adminUploadStatusText.textContent = '';
    if (adminLectureSubmitBtn) adminLectureSubmitBtn.disabled = false;
  }

  function setAdminUploadMode(mode) {
    adminLectureUploadMode = mode === 'url' ? 'url' : 'file';
    adminUploadModePills.forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-upload-mode') === adminLectureUploadMode);
    });
    if (adminLectureFileGroup) {
      adminLectureFileGroup.classList.toggle('hidden', adminLectureUploadMode !== 'file');
    }
    if (adminLectureUrlInput) {
      adminLectureUrlInput.classList.toggle('hidden', adminLectureUploadMode !== 'url');
    }
    if (adminLectureSubmitBtn) {
      adminLectureSubmitBtn.textContent =
        adminLectureUploadMode === 'file' ? t('admin_upload_submit_btn') : t('lms_create_lecture_submit');
    }
  }

  function applySelectedVideoFile(file) {
    if (!file) return;
    adminSelectedVideoFile = file;
    if (adminUploadDropzone) adminUploadDropzone.classList.add('has-file');
    if (adminUploadFileName) adminUploadFileName.textContent = file.name;
    if (adminUploadFileSize) {
      adminUploadFileSize.textContent = formatFileSizeMB(file.size);
      adminUploadFileSize.classList.remove('hidden');
    }
    const titleEl = document.getElementById('adminLectureTitle');
    if (titleEl && !titleEl.value.trim()) {
      titleEl.value = file.name.replace(/\.[^.]+$/, '');
    }
  }

  adminUploadModePills.forEach((btn) => {
    btn.addEventListener('click', () => {
      setAdminUploadMode(btn.getAttribute('data-upload-mode'));
    });
  });
  if (adminLectureFileInput) {
    adminLectureFileInput.addEventListener('change', () => {
      const f = adminLectureFileInput.files && adminLectureFileInput.files[0];
      if (f) applySelectedVideoFile(f);
    });
  }
  if (adminUploadDropzone) {
    ['dragenter', 'dragover'].forEach((evtName) => {
      adminUploadDropzone.addEventListener(evtName, (e) => {
        e.preventDefault();
        adminUploadDropzone.classList.add('drag-over');
      });
    });
    ['dragleave', 'drop'].forEach((evtName) => {
      adminUploadDropzone.addEventListener(evtName, (e) => {
        e.preventDefault();
        adminUploadDropzone.classList.remove('drag-over');
      });
    });
    adminUploadDropzone.addEventListener('drop', (e) => {
      const files = e.dataTransfer && e.dataTransfer.files;
      if (files && files[0]) applySelectedVideoFile(files[0]);
    });
  }
  if (adminUploadCancelBtn) {
    adminUploadCancelBtn.addEventListener('click', () => {
      if (activeTusUpload) {
        try {
          activeTusUpload.abort();
        } catch (_) {}
        activeTusUpload = null;
      }
      resetAdminUploadFileUI();
      showAdminMessage(t('admin_upload_canceled'), 'info', 'admin_upload_canceled');
    });
  }

  if (adminLectureForm) {
    adminLectureForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient || !isLmsManager()) return;
      const courseId = adminLectureCourseSelect ? adminLectureCourseSelect.value : '';
      const title = document.getElementById('adminLectureTitle').value.trim();
      if (!courseId) {
        showAdminMessage(t('admin_select_course_ph'), 'error', 'admin_select_course_ph');
        return;
      }
      if (!title) return;

      const courseLectures = adminLectures.filter((l) => l.course_id === courseId);
      const pdfEl = document.getElementById('adminLecturePdfUrl');
      const summaryPdfUrl = sanitizePdfUrl(pdfEl ? pdfEl.value : '');

      // Mode 1: Direct Video File Upload -> Bunny Stream via Edge Function + TUS
      if (adminLectureUploadMode === 'file') {
        const file = adminSelectedVideoFile || (adminLectureFileInput && adminLectureFileInput.files && adminLectureFileInput.files[0]);
        if (!file) {
          showAdminMessage(t('admin_upload_select_file'), 'error', 'admin_upload_select_file');
          return;
        }
        if (!window.tus || typeof window.tus.Upload !== 'function') {
          showAdminMessage('Upload client (tus) failed to load. Please refresh.', 'error');
          return;
        }

        showAdminMessage('');
        if (adminLectureSubmitBtn) adminLectureSubmitBtn.disabled = true;
        if (adminUploadProgressWrap) adminUploadProgressWrap.classList.remove('hidden');
        if (adminUploadProgressFill) adminUploadProgressFill.style.width = '2%';
        if (adminUploadStatusText) adminUploadStatusText.textContent = t('admin_upload_init');

        let initData = null;
        try {
          const { data, error } = await supabaseClient.functions.invoke('bunny-upload-init', {
            body: { title }
          });
          if (error || !data || !data.signature || !data.videoId || !data.libraryId) {
            const errMsg = (data && data.error) || (error && error.message) || '';
            if (
              !errMsg ||
              /not found|failed to send|edge function|missing bunny/i.test(errMsg)
            ) {
              showAdminMessage(t('admin_upload_edge_missing'), 'error', 'admin_upload_edge_missing');
            } else {
              showAdminMessage(errMsg, 'error');
            }
            if (adminUploadProgressWrap) adminUploadProgressWrap.classList.add('hidden');
            if (adminLectureSubmitBtn) adminLectureSubmitBtn.disabled = false;
            return;
          }
          initData = data;
        } catch (_) {
          showAdminMessage(t('admin_upload_edge_missing'), 'error', 'admin_upload_edge_missing');
          if (adminUploadProgressWrap) adminUploadProgressWrap.classList.add('hidden');
          if (adminLectureSubmitBtn) adminLectureSubmitBtn.disabled = false;
          return;
        }

        activeTusUpload = new window.tus.Upload(file, {
          endpoint: 'https://video.bunnycdn.com/tusupload',
          retryDelays: [0, 3000, 5000, 10000],
          metadata: {
            filetype: file.type || 'video/mp4',
            title
          },
          headers: {
            AuthorizationSignature: initData.signature,
            AuthorizationExpire: String(initData.expirationTime),
            VideoId: String(initData.videoId),
            LibraryId: String(initData.libraryId)
          },
          onError: (err) => {
            activeTusUpload = null;
            showAdminMessage(err && err.message ? err.message : t('auth_err_generic'), 'error');
            if (adminUploadProgressWrap) adminUploadProgressWrap.classList.add('hidden');
            if (adminLectureSubmitBtn) adminLectureSubmitBtn.disabled = false;
          },
          onProgress: (bytesUploaded, bytesTotal) => {
            const pct = bytesTotal > 0 ? Math.min(100, Math.round((bytesUploaded / bytesTotal) * 100)) : 0;
            if (adminUploadProgressFill) adminUploadProgressFill.style.width = `${pct}%`;
            if (adminUploadStatusText) {
              adminUploadStatusText.textContent = `${t('admin_upload_uploading')} ${pct}% (${formatFileSizeMB(bytesUploaded)} / ${formatFileSizeMB(bytesTotal)})`;
            }
          },
          onSuccess: async () => {
            activeTusUpload = null;
            if (adminUploadProgressFill) adminUploadProgressFill.style.width = '100%';
            if (adminUploadStatusText) adminUploadStatusText.textContent = t('admin_upload_saving');

            const payload = {
              course_id: courseId,
              title,
              embed_url: initData.embedUrl,
              sort_order: courseLectures.length + 1
            };
            if (summaryPdfUrl) payload.summary_pdf_url = summaryPdfUrl;

            const { data, error } = await supabaseClient
              .from('lectures')
              .insert([payload])
              .select()
              .single();

            if (error) {
              showAdminMessage(error.message, 'error');
              if (adminLectureSubmitBtn) adminLectureSubmitBtn.disabled = false;
              return;
            }

            adminLectures.push(data);

            // Trigger optional auto-captions in Bunny Stream
            const selectedCaptions = Array.from(
              document.querySelectorAll('input[name="adminCaptionLang"]:checked')
            ).map((el) => el.value);
            if (selectedCaptions.length > 0) {
              try {
                await supabaseClient.functions.invoke('bunny-upload-init', {
                  body: {
                    action: 'transcribe',
                    videoId: initData.videoId,
                    sourceLanguage: 'ko',
                    targetLanguages: selectedCaptions
                  }
                });
              } catch (_) {}
            }

            adminLectureForm.reset();
            resetAdminUploadFileUI();
            if (adminLectureCourseSelect) adminLectureCourseSelect.value = courseId;
            setAdminUploadMode('file');
            showAdminMessage(t('admin_upload_done'), 'success', 'admin_upload_done');
            updateAdminKpis();
            renderAdminLms();
            renderAdminQuizManager();
          }
        });

        activeTusUpload.start();
        return;
      }

      // Mode 2: Paste Bunny Embed URL / <iframe>
      const embedUrl = extractEmbedUrl(adminLectureUrlInput ? adminLectureUrlInput.value : '');
      if (!embedUrl) {
        showAdminMessage(t('lms_err_invalid_url'), 'error', 'lms_err_invalid_url');
        return;
      }

      const payload = { course_id: courseId, title, embed_url: embedUrl, sort_order: courseLectures.length + 1 };
      if (summaryPdfUrl) payload.summary_pdf_url = summaryPdfUrl;
      const { data, error } = await supabaseClient
        .from('lectures')
        .insert([payload])
        .select()
        .single();
      if (error) {
        showAdminMessage(error.message, 'error');
        return;
      }
      adminLectures.push(data);
      adminLectureForm.reset();
      if (adminLectureCourseSelect) adminLectureCourseSelect.value = courseId;
      setAdminUploadMode('url');
      showAdminMessage(t('admin_lecture_created_ok'), 'success', 'admin_lecture_created_ok');
      updateAdminKpis();
      renderAdminLms();
      renderAdminQuizManager();
    });
  }
  if (adminPostForm) {
    adminPostForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient || !isLmsManager()) return;
      const boardType = adminPostBoard ? adminPostBoard.value : 'notice';
      const eventDate = boardType === 'calendar' && adminPostDate ? adminPostDate.value.trim() : '';
      const title = document.getElementById('adminPostTitle').value.trim();
      const content = document.getElementById('adminPostContent').value.trim();
      const attachmentUrl = document.getElementById('adminPostUrl').value.trim();
      if (!title || !content) return;

      const { data, error } = await supabaseClient
        .from('portal_posts')
        .insert([{
          board_type: boardType,
          title,
          content,
          event_date: eventDate,
          attachment_url: attachmentUrl,
          author_id: currentSession.user.id,
          author_name: currentDisplayName || currentSession.user.email
        }])
        .select()
        .single();
      if (error) {
        showAdminMessage(error.message, 'error');
        return;
      }
      adminPosts.unshift(data);
      adminPostForm.reset();
      if (adminPostDate) {
        adminPostDate.classList.add('hidden');
        adminPostDate.required = false;
      }
      showAdminMessage(t('acad_saved_ok'), 'success', 'acad_saved_ok');
      renderAdminPosts();
    });
  }

  if (topCalendarLink) {
    topCalendarLink.addEventListener('click', (e) => {
      e.preventDefault();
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
      openAcademicModal('calendar');
    });
  }

  acadTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchAcademicTab(btn.getAttribute('data-acad-tab'));
      showAcadMessage('');
    });
  });

  if (toggleNoticeFormBtn && acadNoticeForm) {
    toggleNoticeFormBtn.addEventListener('click', () => acadNoticeForm.classList.toggle('hidden'));
  }
  if (toggleCalendarFormBtn && acadCalendarForm) {
    toggleCalendarFormBtn.addEventListener('click', () => acadCalendarForm.classList.toggle('hidden'));
  }
  if (toggleCommunityFormBtn && acadCommunityForm) {
    toggleCommunityFormBtn.addEventListener('click', () => acadCommunityForm.classList.toggle('hidden'));
  }

  acadCommunityFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCommFilter = btn.getAttribute('data-comm-filter') || 'ALL';
      acadCommunityFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderAcadCommunity();
    });
  });

  if (acadNoticeForm) {
    acadNoticeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient || !isLmsManager()) return;
      const title = document.getElementById('acadNoticeTitle').value.trim();
      const content = document.getElementById('acadNoticeContent').value.trim();
      const attachmentUrl = document.getElementById('acadNoticeUrl').value.trim();
      if (!title || !content) return;

      const { data, error } = await supabaseClient
        .from('portal_posts')
        .insert([{
          board_type: 'notice',
          title,
          content,
          attachment_url: attachmentUrl,
          author_id: currentSession.user.id,
          author_name: currentDisplayName || currentSession.user.email
        }])
        .select()
        .single();
      if (error) {
        showAcadMessage(error.message, 'error');
        return;
      }
      acadPosts.unshift(data);
      acadNoticeForm.reset();
      acadNoticeForm.classList.add('hidden');
      showAcadMessage(t('acad_saved_ok'), 'success', 'acad_saved_ok');
      renderAcadNotices();
    });
  }

  if (acadCalendarForm) {
    acadCalendarForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient || !isLmsManager()) return;
      const eventDate = document.getElementById('acadCalendarDate').value.trim();
      const title = document.getElementById('acadCalendarTitle').value.trim();
      const content = document.getElementById('acadCalendarContent').value.trim();
      if (!eventDate || !title) return;

      const { data, error } = await supabaseClient
        .from('portal_posts')
        .insert([{
          board_type: 'calendar',
          title,
          content,
          event_date: eventDate,
          author_id: currentSession.user.id,
          author_name: currentDisplayName || currentSession.user.email
        }])
        .select()
        .single();
      if (error) {
        showAcadMessage(error.message, 'error');
        return;
      }
      acadPosts.unshift(data);
      acadCalendarForm.reset();
      acadCalendarForm.classList.add('hidden');
      showAcadMessage(t('acad_saved_ok'), 'success', 'acad_saved_ok');
      renderAcadCalendar();
    });
  }

  if (acadCommunityForm) {
    acadCommunityForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient || !currentSession || !currentSession.user) return;
      let boardType = acadCommunityBoard ? acadCommunityBoard.value : 'fellowship';
      if (boardType === 'resource' && !isLmsManager()) boardType = 'fellowship';

      const title = document.getElementById('acadCommunityTitle').value.trim();
      const content = document.getElementById('acadCommunityContent').value.trim();
      const attachmentUrl = document.getElementById('acadCommunityUrl').value.trim();
      if (!title || !content) return;

      const { data, error } = await supabaseClient
        .from('portal_posts')
        .insert([{
          board_type: boardType,
          title,
          content,
          attachment_url: attachmentUrl,
          author_id: currentSession.user.id,
          author_name: currentDisplayName || currentSession.user.email
        }])
        .select()
        .single();
      if (error) {
        showAcadMessage(error.message, 'error');
        return;
      }
      acadPosts.unshift(data);
      acadCommunityForm.reset();
      acadCommunityForm.classList.add('hidden');
      showAcadMessage(t('acad_saved_ok'), 'success', 'acad_saved_ok');
      renderAcadCommunity();
    });
  }

  if (acadEnrollForm) {
    acadEnrollForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!supabaseClient || !currentSession || !currentSession.user) return;
      const courseId = acadCourseSelect ? acadCourseSelect.value : '';
      const credits = acadCreditSelect ? Number(acadCreditSelect.value) || 3 : 3;
      if (!courseId) {
        showAcadMessage(t('acad_select_course_first'), 'error', 'acad_select_course_first');
        return;
      }
      const exists = acadEnrollments.some(
        (en) => en.user_id === currentSession.user.id && en.course_id === courseId && en.term === CURRENT_TERM
      );
      if (exists) {
        showAcadMessage(t('acad_already_enrolled'), 'info', 'acad_already_enrolled');
        return;
      }

      const { data, error } = await supabaseClient
        .from('enrollments')
        .insert([{
          user_id: currentSession.user.id,
          course_id: courseId,
          term: CURRENT_TERM,
          credits,
          grade: '수강중'
        }])
        .select()
        .single();
      if (error) {
        showAcadMessage(error.message, 'error');
        return;
      }
      acadEnrollments.unshift(data);
      showAcadMessage(t('acad_enrolled_ok'), 'success', 'acad_enrolled_ok');
      renderAcadEnrollment();
      renderAcadGrades();
    });
  }
  if (toggleLmsFullscreenBtn) {
    toggleLmsFullscreenBtn.addEventListener('click', () => {
      setLmsFullscreen(!isLmsFullscreen);
    });
  }
  if (toggleLmsMindmapBtn) {
    toggleLmsMindmapBtn.addEventListener('click', () => {
      setMindmapMode(!isMindmapOpen);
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

  if (lmsCourseSearch) {
    lmsCourseSearch.addEventListener('input', () => {
      renderLmsCourses();
    });
  }

  if (lmsPrevLectureBtn) {
    lmsPrevLectureBtn.addEventListener('click', () => {
      const courseLectures = lmsLectures.filter((l) => l.course_id === activeCourseId);
      const idx = courseLectures.findIndex((l) => l.id === activeLectureId);
      if (idx > 0) {
        activeLectureId = courseLectures[idx - 1].id;
        renderLmsLectures();
        renderLmsPlayer();
      }
    });
  }

  if (lmsNextLectureBtn) {
    lmsNextLectureBtn.addEventListener('click', () => {
      const courseLectures = lmsLectures.filter((l) => l.course_id === activeCourseId);
      if (courseLectures.length === 0) return;
      const idx = courseLectures.findIndex((l) => l.id === activeLectureId);
      if (idx === -1) {
        activeLectureId = courseLectures[0].id;
      } else if (idx < courseLectures.length - 1) {
        activeLectureId = courseLectures[idx + 1].id;
      }
      renderLmsLectures();
      renderLmsPlayer();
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
      const pdfInputEl = document.getElementById('lmsLecturePdfInput');
      const summaryPdfUrl = sanitizePdfUrl(pdfInputEl ? pdfInputEl.value : '');
      const payload = { course_id: activeCourseId, title, embed_url: embedUrl, sort_order: courseLectures.length + 1 };
      if (summaryPdfUrl) payload.summary_pdf_url = summaryPdfUrl;
      const { data, error } = await supabaseClient
        .from('lectures')
        .insert([payload])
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
      if (pdfModal && pdfModal.classList.contains('active')) {
        closePdfModal();
      } else if (infoModal && infoModal.classList.contains('active')) {
        closeInfoModal();
      } else if (adminModal && adminModal.classList.contains('active')) {
        closeAdminModal();
      } else if (acadModal && acadModal.classList.contains('active')) {
        closeAcademicModal();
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
      .then(async ({ data, error }) => {
        if (error) {
          console.error('[SRS Auth] Session error:', error);
          await applyAuthState(null);
          return;
        }
        const session = data && data.session ? data.session : null;
        await applyAuthState(session);
        if (
          !isRecoveryMode &&
          window.location.hash &&
          window.location.hash.includes('type=recovery')
        ) {
          isRecoveryMode = true;
          openAuthModal('updatePassword', t('auth_recovery_prompt'), 'info', 'auth_recovery_prompt');
          return;
        }
        if (session) {
          const h = window.location.hash;
          if (h === '#lms') openLmsModal();
          else if (h === '#academic') openAcademicModal();
          else if (h === '#admin' && isLmsManager()) openAdminModal();
          else if (h === '#library') openLibraryModal();
        }
      })
      .catch((err) => {
        console.error('[SRS Auth] Initial session check failed:', err);
        applyAuthState(null);
      });
  }
});
