/* ==========================================================================
   LEDGER — Admin Dashboard Script
   Modules:
   1. Data (mock)
   2. Sidebar toggle (mobile)
   3. Dark / light mode
   4. Active sidebar menu highlighting
   5. Notification counter
   6. Animated stat counters
   7. Sales chart (pure CSS/JS bars)
   8. Recent activity render
   9. Orders table render + search filtering
   10. Init
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- 1. MOCK DATA ---------- */

  const orders = [
    { id: '#ORD-7291', customer: 'Amelia Carter',  product: 'Wireless Headphones', status: 'Completed',  date: 'Jun 28, 2026' },
    { id: '#ORD-7290', customer: 'Noah Bennett',    product: '4K Monitor',          status: 'Pending',    date: 'Jun 28, 2026' },
    { id: '#ORD-7289', customer: 'Sophia Nguyen',   product: 'Mechanical Keyboard', status: 'Processing', date: 'Jun 27, 2026' },
    { id: '#ORD-7288', customer: 'Liam O\u2019Reilly', product: 'Standing Desk',    status: 'Completed',  date: 'Jun 27, 2026' },
    { id: '#ORD-7287', customer: 'Isabella Rossi',  product: 'Smart Watch',         status: 'Cancelled',  date: 'Jun 26, 2026' },
    { id: '#ORD-7286', customer: 'Ethan Walker',    product: 'USB-C Hub',           status: 'Completed',  date: 'Jun 26, 2026' },
    { id: '#ORD-7285', customer: 'Mia Thompson',    product: 'Desk Lamp',           status: 'Pending',    date: 'Jun 25, 2026' },
    { id: '#ORD-7284', customer: 'Lucas Martin',    product: 'Bluetooth Speaker',   status: 'Processing', date: 'Jun 24, 2026' },
  ];

  const activity = [
    { icon: '✔', color: 'var(--accent)',  bg: 'rgba(34,195,166,0.14)', text: '<strong>Amelia Carter</strong> completed order #ORD-7291', time: '3 minutes ago' },
    { icon: '＋', color: 'var(--primary)', bg: 'rgba(76,95,213,0.12)', text: '<strong>Noah Bennett</strong> placed a new order', time: '22 minutes ago' },
    { icon: '★', color: 'var(--amber)',   bg: 'rgba(240,169,58,0.16)', text: '<strong>Sophia Nguyen</strong> left a 5-star review', time: '1 hour ago' },
    { icon: '✎', color: 'var(--purple)',  bg: 'rgba(155,111,224,0.14)', text: '<strong>Ethan Walker</strong> updated shipping address', time: '3 hours ago' },
    { icon: '✕', color: 'var(--danger)',  bg: 'rgba(228,87,76,0.14)', text: '<strong>Isabella Rossi</strong> cancelled order #ORD-7287', time: '5 hours ago' },
  ];

  const salesData = [
    { label: 'Mon', value: 32 },
    { label: 'Tue', value: 48 },
    { label: 'Wed', value: 41 },
    { label: 'Thu', value: 62 },
    { label: 'Fri', value: 78 },
    { label: 'Sat', value: 55 },
    { label: 'Sun', value: 90 },
  ];

  /* ---------- 2. SIDEBAR TOGGLE (mobile) ---------- */

  function initSidebarToggle() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebarToggle');
    const overlay = document.getElementById('overlay');

    function openSidebar() {
      sidebar.classList.add('open');
      overlay.classList.add('visible');
    }
    function closeSidebar() {
      sidebar.classList.remove('open');
      overlay.classList.remove('visible');
    }

    toggleBtn.addEventListener('click', () => {
      sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
    });
    overlay.addEventListener('click', closeSidebar);

    // Close drawer automatically when a menu item is tapped on mobile
    document.querySelectorAll('.nav-item a').forEach((link) => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 860) closeSidebar();
      });
    });
  }

  /* ---------- 3. DARK / LIGHT MODE ---------- */

  function initThemeToggle() {
    const root = document.documentElement;
    const themeBtn = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');

    const stored = window.__ledgerTheme || null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initial = stored || (prefersDark ? 'dark' : 'light');
    applyTheme(initial);

    themeBtn.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') || 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    function applyTheme(theme) {
      root.setAttribute('data-theme', theme);
      themeIcon.textContent = theme === 'dark' ? '☀' : '☾';
      window.__ledgerTheme = theme; // kept in memory only (no storage APIs)
    }
  }

  /* ---------- 4. ACTIVE SIDEBAR HIGHLIGHTING ---------- */

  function initSidebarActiveState() {
    const items = document.querySelectorAll('.nav-item');
    items.forEach((item) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        items.forEach((i) => i.classList.remove('active'));
        item.classList.add('active');
      });
    });
  }

  /* ---------- 5. NOTIFICATION COUNTER ---------- */

  function initNotifications() {
    const notifBtn = document.getElementById('notifBtn');
    const notifCount = document.getElementById('notifCount');
    let count = parseInt(notifCount.textContent, 10) || 0;

    notifBtn.addEventListener('click', () => {
      // Clicking clears the notifications, simulating "mark as read"
      count = count > 0 ? 0 : 4;
      notifCount.textContent = count;
      notifCount.style.display = count === 0 ? 'none' : 'flex';
    });
  }

  /* ---------- 6. ANIMATED STAT COUNTERS ---------- */

  function animateCounters() {
    const counters = document.querySelectorAll('.stat-value');

    counters.forEach((el) => {
      const target = parseInt(el.dataset.target, 10) || 0;
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const duration = 1200; // ms
      const startTime = performance.now();

      function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        // ease-out cubic for a natural deceleration
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(target * eased);
        el.textContent = prefix + current.toLocaleString() + suffix;

        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = prefix + target.toLocaleString() + suffix;
      }

      requestAnimationFrame(tick);
    });
  }

  /* ---------- 7. SALES CHART (pure CSS/JS) ---------- */

  function renderChart() {
    const chart = document.getElementById('salesChart');
    const max = Math.max(...salesData.map((d) => d.value));

    chart.innerHTML = salesData
      .map((d) => `
        <div class="chart-col">
          <span class="chart-value">$${d.value}k</span>
          <div class="chart-bar-track">
            <div class="chart-bar" data-height="${(d.value / max) * 100}"></div>
          </div>
          <span class="chart-label">${d.label}</span>
        </div>
      `)
      .join('');

    // Animate bars growing upward after they are in the DOM
    requestAnimationFrame(() => {
      chart.querySelectorAll('.chart-bar').forEach((bar, i) => {
        setTimeout(() => {
          bar.style.height = bar.dataset.height + '%';
        }, i * 70);
      });
    });
  }

  /* ---------- 8. RECENT ACTIVITY ---------- */

  function renderActivity() {
    const list = document.getElementById('activityList');
    list.innerHTML = activity
      .map(
        (a) => `
        <li class="activity-item">
          <div class="activity-dot" style="background:${a.bg}; color:${a.color};">${a.icon}</div>
          <div>
            <div class="activity-text">${a.text}</div>
            <div class="activity-time">${a.time}</div>
          </div>
        </li>
      `
      )
      .join('');
  }

  /* ---------- 9. ORDERS TABLE + SEARCH FILTER ---------- */

  function statusClass(status) {
    return 'status-' + status.toLowerCase();
  }

  function renderOrders(list) {
    const body = document.getElementById('ordersBody');
    const noResults = document.getElementById('noResults');

    if (list.length === 0) {
      body.innerHTML = '';
      noResults.hidden = false;
      return;
    }
    noResults.hidden = true;

    body.innerHTML = list
      .map(
        (o) => `
        <tr>
          <td class="order-id">${o.id}</td>
          <td>${o.customer}</td>
          <td>${o.product}</td>
          <td><span class="status-badge ${statusClass(o.status)}">${o.status}</span></td>
          <td>${o.date}</td>
        </tr>
      `
      )
      .join('');
  }

  function initSearch() {
    const input = document.getElementById('searchInput');

    input.addEventListener('input', () => {
      const query = input.value.trim().toLowerCase();

      if (!query) {
        renderOrders(orders);
        return;
      }

      const filtered = orders.filter((o) =>
        [o.id, o.customer, o.product, o.status]
          .join(' ')
          .toLowerCase()
          .includes(query)
      );

      renderOrders(filtered);
    });
  }

  /* ---------- 10. INIT ---------- */

  document.addEventListener('DOMContentLoaded', () => {
    initSidebarToggle();
    initThemeToggle();
    initSidebarActiveState();
    initNotifications();
    initSearch();

    renderChart();
    renderActivity();
    renderOrders(orders);
    animateCounters();
  });
})();
