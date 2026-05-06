const providers = [
  {
    id: 1, initials: 'KM', color: '#00022E', name: "Keenan's Cuts", location: 'Parow Central', category: 'Barber', 
    statusText: 'Open', statusClass: 'badge-open', rating: 4.9, reviews: 87, priceFrom: 'R100', wait: '15 min', bookings: '320+',
    services: [
      { id: 1, name: 'Fade + line-up', price: 150 },
      { id: 2, name: 'Full cut + beard', price: 200 },
      { id: 3, name: 'Beard trim', price: 80 }
    ]
  },
  {
    id: 2, initials: 'ZS', color: '#3949AB', name: 'Zara Style Studio', location: 'Goodwood', category: 'Salon',
    statusText: '★ 4.8', statusClass: 'badge-ver', rating: 4.8, reviews: 124, priceFrom: 'R180', wait: '10 min', bookings: '500+',
    services: [
      { id: 4, name: 'Wash & Blow Dry', price: 180 },
      { id: 5, name: 'Hair Coloring', price: 450 },
      { id: 6, name: 'Trimming', price: 120 }
    ]
  },
  {
    id: 3, initials: 'TL', color: '#455A64', name: 'The Lining Barbershop', location: 'UWC Area', category: 'Barber',
    statusText: 'Busy', statusClass: 'badge-busy', rating: 4.7, reviews: 65, priceFrom: 'R90', wait: '45 min', bookings: '210+',
    services: [
      { id: 7, name: 'Standard Cut', price: 90 },
      { id: 8, name: 'Student Fade', price: 80 }
    ]
  },
  {
    id: 4, initials: 'NB', color: '#00695C', name: "Nadia's Beauty Bar", location: 'Bellville', category: 'Nails',
    statusText: 'Open', statusClass: 'badge-open', rating: 4.9, reviews: 302, priceFrom: 'R200', wait: '5 min', bookings: '1k+',
    services: [
      { id: 9, name: 'Acrylic Nails', price: 250 },
      { id: 10, name: 'Gel Overlay', price: 200 },
      { id: 11, name: 'Manicure', price: 150 }
    ]
  },
  {
    id: 5, initials: 'RK', color: '#4527A0', name: 'Royal Kutz', location: 'Parow East', category: 'Barber',
    statusText: '★ 4.8', statusClass: 'badge-ver', rating: 4.8, reviews: 112, priceFrom: 'R120', wait: '20 min', bookings: '450+',
    services: [
      { id: 12, name: 'Premium Cut', price: 150 },
      { id: 13, name: 'Kids Cut', price: 100 }
    ]
  },
  {
    id: 6, initials: 'SK', color: '#BF360C', name: 'Salon Khumalo', location: 'CPUT Area', category: 'Salon',
    statusText: 'Open', statusClass: 'badge-open', rating: 4.6, reviews: 45, priceFrom: 'R150', wait: '0 min', bookings: '150+',
    services: [
      { id: 14, name: 'Braiding', price: 350 },
      { id: 15, name: 'Relaxer', price: 200 },
      { id: 16, name: 'Wash & Style', price: 150 }
    ]
  },
  {
    id: 7, initials: 'MB', color: '#1565C0', name: 'MJ Blades', location: 'Parow', category: 'Barber',
    statusText: '★ 4.9', statusClass: 'badge-ver', rating: 4.9, reviews: 198, priceFrom: 'R110', wait: '15 min', bookings: '600+',
    services: [
      { id: 17, name: 'Signature Fade', price: 130 },
      { id: 18, name: 'Hot Towel Shave', price: 90 }
    ]
  },
  {
    id: 8, initials: 'GL', color: '#2E7D32', name: 'Glow Lab', location: 'Tygervalley', category: 'Salon',
    statusText: 'Busy', statusClass: 'badge-busy', rating: 4.5, reviews: 34, priceFrom: 'R300', wait: '30 min', bookings: '120+',
    services: [
      { id: 19, name: 'Facial', price: 350 },
      { id: 20, name: 'Massage (60min)', price: 450 }
    ]
  },
  {
    id: 9, initials: 'VC', color: '#6A1B9A', name: 'Velvet Curls', location: 'Bellville', category: 'Salon',
    statusText: 'Open', statusClass: 'badge-open', rating: 4.7, reviews: 88, priceFrom: 'R220', wait: '10 min', bookings: '280+',
    services: [
      { id: 21, name: 'Curly Cut', price: 250 },
      { id: 22, name: 'Deep Conditioning', price: 220 }
    ]
  }
];

let activeProviderId = providers[0].id;
let activeServiceId = providers[0].services[0].id;
let currentFilter = 'All';
let currentSearch = '';

document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  initSearch();
  initNav();
  renderProviders();
  renderDetailPanel();
});

function initTabs() {
  const tabs = document.querySelectorAll('.tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      tabs.forEach(t => t.classList.remove('active'));
      e.target.classList.add('active');
      currentFilter = e.target.textContent;
      renderProviders();
    });
  });
}

function initSearch() {
  const searchInput = document.querySelector('.search-box input');
  searchInput.addEventListener('input', (e) => {
    currentSearch = e.target.value.toLowerCase();
    renderProviders();
  });
  searchInput.removeAttribute('readonly');
}

function initNav() {
  const navItems = document.querySelectorAll('.sidebar .nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navItems.forEach(n => n.classList.remove('active'));
      item.classList.add('active');
    });
  });
}

function renderProviders() {
  const listEl = document.querySelector('.provider-list');
  listEl.innerHTML = '';
  
  const filtered = providers.filter(p => {
    const matchesFilter = currentFilter === 'All' || 
                          (currentFilter === 'Barbers' && p.category === 'Barber') ||
                          (currentFilter === 'Salons' && (p.category === 'Salon' || p.category === 'Nails'));
    const matchesSearch = p.name.toLowerCase().includes(currentSearch) || 
                          p.location.toLowerCase().includes(currentSearch);
    return matchesFilter && matchesSearch;
  });

  if (filtered.length === 0) {
    listEl.innerHTML = '<div style="padding: 20px; text-align: center; color: #999; font-size: 12px;">No providers found</div>';
    return;
  }

  filtered.forEach(p => {
    const item = document.createElement('div');
    item.className = `p-item ${p.id === activeProviderId ? 'selected' : ''}`;
    item.onclick = () => {
      activeProviderId = p.id;
      activeServiceId = p.services.length > 0 ? p.services[0].id : null;
      renderProviders();
      renderDetailPanel();
    };

    item.innerHTML = `
      <div class="p-avatar" style="background:${p.color};">${p.initials}</div>
      <div class="p-info">
        <div class="p-name">${p.name}</div>
        <div class="p-sub">${p.location} · ${p.category}</div>
      </div>
      <div class="p-badge ${p.statusClass}">${p.statusText}</div>
    `;
    listEl.appendChild(item);
  });
}

function renderDetailPanel() {
  const provider = providers.find(p => p.id === activeProviderId);
  if (!provider) return;

  const detailPanel = document.querySelector('.detail-panel');
  detailPanel.classList.remove('fade-in');
  void detailPanel.offsetWidth; // trigger reflow
  detailPanel.classList.add('fade-in');

  const activeService = provider.services.find(s => s.id === activeServiceId) || provider.services[0];
  const servicePrice = activeService ? activeService.price : 0;

  // Header
  document.querySelector('.dp-avatar').textContent = provider.initials;
  document.querySelector('.dp-avatar').style.background = provider.color;
  document.querySelector('.dp-name').textContent = provider.name;
  document.querySelector('.dp-meta').textContent = `${provider.category} · ${provider.location} · ${provider.statusText === 'Open' ? 'Open now' : 'Schedule'}`;
  document.querySelector('.rating-num').textContent = `${provider.rating} (${provider.reviews} reviews)`;

  // Info Strip
  const infoStrip = document.querySelector('.info-strip');
  infoStrip.innerHTML = `
    <div class="info-kv">
      <div class="info-k">Location</div>
      <div class="info-v">${provider.location}</div>
    </div>
    <div class="info-div"></div>
    <div class="info-kv">
      <div class="info-k">From</div>
      <div class="info-v">${provider.priceFrom}</div>
    </div>
    <div class="info-div"></div>
    <div class="info-kv">
      <div class="info-k">Avg wait</div>
      <div class="info-v">${provider.wait}</div>
    </div>
    <div class="info-div"></div>
    <div class="info-kv">
      <div class="info-k">Bookings</div>
      <div class="info-v">${provider.bookings}</div>
    </div>
  `;

  // Services
  const servicesRow = document.querySelector('.services-row');
  servicesRow.innerHTML = '';
  provider.services.forEach(svc => {
    const chip = document.createElement('div');
    chip.className = `svc-chip ${svc.id === activeServiceId ? 'sel' : ''}`;
    chip.onclick = () => {
      activeServiceId = svc.id;
      renderDetailPanel();
    };
    chip.innerHTML = `
      <div class="svc-name">${svc.name}</div>
      <div class="svc-price">R${svc.price}</div>
    `;
    servicesRow.appendChild(chip);
  });

  // Book Button
  const bookBtn = document.querySelector('.book-btn');
  bookBtn.innerHTML = `
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke="#fff" stroke-width="1.3"/><path d="M4.5 7l2 2 3-3" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
    Confirm booking · R${servicePrice}
  `;
  bookBtn.onclick = () => {
    const text = document.querySelector('.bc-textarea').value;
    alert(`Booking confirmed for ${activeService.name} at ${provider.name} for R${servicePrice}.\nNotes: ${text || 'None'}`);
    document.querySelector('.bc-textarea').value = '';
  };
}
