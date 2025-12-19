// safely attach menu toggle if the element exists
(function(){
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', function(){
      navLinks.classList.toggle('active');
    });
  }
})();

/* Booking form logic: store bookings in localStorage and render list */
(function () {
  const form = document.getElementById('booking-form');
  const listEl = document.getElementById('bookings-list');
  const noBookings = document.getElementById('no-bookings');
  const clearBtn = document.getElementById('clear-bookings');

  function loadBookings() {
    try {
      const raw = localStorage.getItem('bookings');
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('Failed to parse bookings', e);
      return [];
    }
  }

  function saveBookings(bookings) {
    localStorage.setItem('bookings', JSON.stringify(bookings));
  }

  function render() {
    const bookings = loadBookings();
    listEl.innerHTML = '';
    if (!bookings.length) {
      noBookings.style.display = 'block';
      return;
    }
    noBookings.style.display = 'none';
    bookings.forEach(b => {
      const li = document.createElement('li');
      const left = document.createElement('div');
      left.innerHTML = `<strong>${escapeHtml(b.name)}</strong> <span class="meta">• ${b.guests} guest${b.guests>1?'s':''}</span>`;
      const right = document.createElement('div');
      right.className = 'meta';
      right.textContent = b.when ? new Date(b.when).toLocaleString() : '';
      li.appendChild(left);
      li.appendChild(right);
      listEl.appendChild(li);
    });
  }

  function escapeHtml(s){
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = form.name.value.trim();
      const guests = parseInt(form.guests.value, 10) || 1;
      const when = form.when.value || '';
      if (!name) return alert('Please enter your name.');
      const bookings = loadBookings();
      bookings.push({ id: Date.now(), name, guests, when });
      saveBookings(bookings);
      form.reset();
      render();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      if (!confirm('Clear all bookings?')) return;
      localStorage.removeItem('bookings');
      render();
    });
  }

  // initial render
  render();
})();

/* Auto-typing effect for elements with .auto-type and data-phrases */
(function(){
  function Typist(el, phrases, opts){
    this.el = el;
    this.phrases = phrases;
    this.speed = opts.speed || 80; // ms per char
    this.deleteSpeed = opts.deleteSpeed || 40;
    this.pause = opts.pause || 1000;
    this.colors = opts.colors || ['#8B0000', '#FFA500', '#fff9f2', '#6b4a3b'];
    this.index = 0;
    this.isDeleting = false;
    this.text = '';
    this.loop();
  }
  Typist.prototype.tick = function(){
    const current = this.index % this.phrases.length;
    const full = this.phrases[current];
    if (this.isDeleting) {
      this.text = full.substring(0, this.text.length - 1);
    } else {
      this.text = full.substring(0, this.text.length + 1);
    }
    this.el.textContent = this.text;
    // color per phrase
    this.el.style.color = this.colors[current % this.colors.length];

    let delta = this.isDeleting ? this.deleteSpeed : this.speed;
    if (!this.isDeleting && this.text === full) {
      delta = this.pause;
      this.isDeleting = true;
    } else if (this.isDeleting && this.text === '') {
      this.isDeleting = false;
      this.index++;
      delta = Math.max(200, this.speed);
    }
    setTimeout(() => this.tick(), delta);
  };
  Typist.prototype.loop = function(){
    this.tick();
  };

  document.addEventListener('DOMContentLoaded', function(){
    const nodes = document.querySelectorAll('.auto-type');
    nodes.forEach(node => {
      const raw = node.getAttribute('data-phrases') || '';
      const phrases = raw.split('|').map(s => s.trim()).filter(Boolean);
      if (!phrases.length) return;
      // gentle speed so it's not too fast
      new Typist(node, phrases, { speed: 70, deleteSpeed: 35, pause: 1100, colors: ['#8B0000','#e07a00','#fff9f2','#5b3c2a'] });
    });
  });
})();
