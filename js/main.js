/* ==========================================================================
   Southwestern Reformed Seminary (SRS) - Main Interactions & Modal Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Mobile Menu Toggle
  const mobileToggle = document.getElementById('mobileToggle');
  const mainNav = document.getElementById('mainNav');

  if (mobileToggle && mainNav) {
    mobileToggle.addEventListener('click', () => {
      mainNav.classList.toggle('mobile-active');
      const isExpanded = mainNav.classList.contains('mobile-active');
      mobileToggle.setAttribute('aria-expanded', isExpanded);
    });
  }

  // Student Login Modal Controls
  const loginModal = document.getElementById('studentLoginModal');
  const openModalBtns = document.querySelectorAll('.open-login-modal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalCancelBtn = document.getElementById('modalCancelBtn');

  function openModal(e) {
    if (e) e.preventDefault();
    if (loginModal) {
      loginModal.classList.add('active');
      document.body.style.overflow = 'hidden';
      // Focus on first input
      setTimeout(() => {
        const studentIdInput = document.getElementById('studentId');
        if (studentIdInput) studentIdInput.focus();
      }, 200);
    }
  }

  function closeModal(e) {
    if (e) e.preventDefault();
    if (loginModal) {
      loginModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  openModalBtns.forEach(btn => {
    btn.addEventListener('click', openModal);
  });

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
  if (modalCancelBtn) modalCancelBtn.addEventListener('click', closeModal);

  // Close on outside click
  if (loginModal) {
    loginModal.addEventListener('click', (e) => {
      if (e.target === loginModal) {
        closeModal();
      }
    });
  }

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && loginModal && loginModal.classList.contains('active')) {
      closeModal();
    }
  });

  // Login Form Submission Mock / Notification
  const loginForm = document.getElementById('studentLoginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('studentId').value;
      const pw = document.getElementById('studentPw').value;
      
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerText;
      submitBtn.innerText = 'Connecting to LMS...';
      submitBtn.disabled = true;

      setTimeout(() => {
        alert(`[SRS Student Portal]\n환영합니다! (${id})\nLMS 온라인 강의실 및 학생 학사정보 시스템으로 안전하게 연결됩니다.`);
        submitBtn.innerText = originalText;
        submitBtn.disabled = false;
        closeModal();
      }, 900);
    });
  }

  // Smooth Scroll for Internal Anchors
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length > 1) {
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          targetElement.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
          // Close mobile menu if open
          if (mainNav && mainNav.classList.contains('mobile-active')) {
            mainNav.classList.remove('mobile-active');
          }
        }
      }
    });
  });

  // Program Tab / Filter Interactions
  const programCards = document.querySelectorAll('.program-card');
  programCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.borderColor = 'var(--accent-gold)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.borderColor = 'var(--border-color)';
    });
  });
});
