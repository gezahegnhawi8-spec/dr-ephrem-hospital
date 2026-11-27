/**
 * Dr. Ephrem Hospital - Doctors Directory Filter & Search Script
 */

document.addEventListener('DOMContentLoaded', () => {
  initDoctorsDirectory();
});

function initDoctorsDirectory() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const doctorCards = document.querySelectorAll('.doctor-item');
  const searchInput = document.getElementById('doctorSearchInput');
  const noResultsAlert = document.getElementById('noDoctorsFound');

  let currentCategory = 'all';
  let searchQuery = '';

  function applyFilters() {
    let visibleCount = 0;

    doctorCards.forEach(card => {
      const category = card.getAttribute('data-department') || '';
      const doctorName = card.querySelector('h4')?.textContent.toLowerCase() || '';
      const doctorRole = card.querySelector('.doctor-designation')?.textContent.toLowerCase() || '';
      const doctorBio = card.querySelector('.doctor-bio')?.textContent.toLowerCase() || '';

      const matchesCategory = (currentCategory === 'all' || category.toLowerCase() === currentCategory.toLowerCase());
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = !query || doctorName.includes(query) || doctorRole.includes(query) || doctorBio.includes(query);

      if (matchesCategory && matchesSearch) {
        card.style.display = 'block';
        card.classList.add('animate__fadeIn');
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (noResultsAlert) {
      noResultsAlert.style.display = visibleCount === 0 ? 'block' : 'none';
    }
  }

  // Filter button clicks
  filterButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.getAttribute('data-filter') || 'all';
      applyFilters();
    });
  });

  // Search input live filtering
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      applyFilters();
    });
  }
}

