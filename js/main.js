/**
 * Dr. Ephrem Hospital - Main JavaScript
 * Handles navigation, stats counters, toasts, and global UI behaviors
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initStatsCounter();
  initScrollTop();
  initNewsletter();
});

/**
 * Navbar scroll behavior & mobile drawer closing
 */
function initNavbar() {
  const navbar = document.querySelector('.main-navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }

  // Close mobile navbar on nav-link click
  const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
  const navCollapse = document.querySelector('.navbar-collapse');
  if (navCollapse && window.bootstrap) {
    const bsCollapse = new bootstrap.Collapse(navCollapse, { toggle: false });
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth < 992 && navCollapse.classList.contains('show')) {
          bsCollapse.hide();
        }
      });
    });
  }
}

/**
 * Animated statistics counter with IntersectionObserver
 */
function initStatsCounter() {
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');
  if (!statNumbers.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const targetElement = entry.target;
        const targetNumber = parseInt(targetElement.getAttribute('data-target'), 10);
        const suffix = targetElement.getAttribute('data-suffix') || '';
        animateValue(targetElement, 0, targetNumber, 1800, suffix);
        obs.unobserve(targetElement);
      }
    });
  }, { threshold: 0.4 });

  statNumbers.forEach(stat => observer.observe(stat));
}

function animateValue(element, start, end, duration, suffix) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const easeOutQuad = 1 - (1 - progress) * (1 - progress);
    const current = Math.floor(easeOutQuad * (end - start) + start);
    element.textContent = current.toLocaleString() + suffix;
    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      element.textContent = end.toLocaleString() + suffix;
    }
  };
  window.requestAnimationFrame(step);
}

/**
 * Scroll to Top Button
 */
function initScrollTop() {
  let scrollBtn = document.querySelector('.btn-scroll-top');
  if (!scrollBtn) {
    scrollBtn = document.createElement('button');
    scrollBtn.className = 'btn-scroll-top';
    scrollBtn.setAttribute('aria-label', 'Scroll to top');
    scrollBtn.innerHTML = '<i class="fas fa-chevron-up"></i>';
    document.body.appendChild(scrollBtn);
  }

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      scrollBtn.classList.add('visible');
    } else {
      scrollBtn.classList.remove('visible');
    }
  });

  scrollBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/**
 * Newsletter Subscription Toast & Validation
 */
function initNewsletter() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailInput = form.querySelector('input[type="email"]');
    const email = emailInput.value.trim();

    if (!email || !isValidEmail(email)) {
      showToast('Validation Error', 'Please enter a valid email address.', 'warning');
      emailInput.focus();
      return;
    }

    // Success simulation
    showToast('Subscribed!', 'Thank you for subscribing to Dr. Ephrem Hospital updates.', 'success');
    emailInput.value = '';
  });
}

/**
 * Global Email validator helper
 */
function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

/**
 * Global Toast Notification Generator
 */
function showToast(title, message, type = 'info') {
  let toastContainer = document.querySelector('.custom-toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3 custom-toast-container';
    toastContainer.style.zIndex = '1090';
    document.body.appendChild(toastContainer);
  }

  const iconMap = {
    success: 'fa-check-circle text-success',
    warning: 'fa-exclamation-triangle text-warning',
    danger: 'fa-times-circle text-danger',
    info: 'fa-info-circle text-primary'
  };

  const toastId = 'toast-' + Date.now();
  const icon = iconMap[type] || iconMap.info;

  const toastHtml = `
    <div id="${toastId}" class="toast align-items-center border-0 shadow-lg" role="alert" aria-live="assertive" aria-atomic="true" style="border-radius: 14px; overflow: hidden; background: #ffffff;">
      <div class="d-flex p-3 align-items-center">
        <i class="fas ${icon} fa-2x me-3"></i>
        <div class="flex-grow-1">
          <h6 class="mb-1 font-weight-bold" style="color: #0a2540;">${title}</h6>
          <p class="mb-0 text-muted small">${message}</p>
        </div>
        <button type="button" class="btn-close ms-2" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    </div>
  `;

  toastContainer.insertAdjacentHTML('beforeend', toastHtml);
  const toastElement = document.getElementById(toastId);
  if (window.bootstrap) {
    const bsToast = new bootstrap.Toast(toastElement, { delay: 4500 });
    bsToast.show();
    toastElement.addEventListener('hidden.bs.toast', () => {
      toastElement.remove();
    });
  }
}

