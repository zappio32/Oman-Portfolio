// Main interactions for White Point site
(function(){
  'use strict';

  // Mobile menu toggle
  const hamburger = document.getElementById('hamburger');
  const nav = document.querySelector('.nav');
  function setNavState(open){
    if(!nav || !hamburger) return;
    nav.classList.toggle('is-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    if(window.innerWidth <= 980){
      nav.style.display = open ? 'block' : 'none';
    } else {
      nav.style.display = '';
    }
  }

  if(hamburger){
    hamburger.addEventListener('click', ()=>{
      const expanded = hamburger.getAttribute('aria-expanded') === 'true';
      setNavState(!expanded);
    });
  }

  document.querySelectorAll('.nav-list a').forEach(link => {
    link.addEventListener('click', ()=> {
      if(window.innerWidth <= 980) setNavState(false);
    });
  });

  // Theme toggle
  const themeToggle = document.getElementById('themeToggle');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedTheme = localStorage.getItem('white-point-theme');
  const applyTheme = (theme) => {
    document.body.setAttribute('data-theme', theme);
    if(themeToggle){
      const isDark = theme === 'dark';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      const icon = themeToggle.querySelector('.theme-icon');
      const label = themeToggle.querySelector('.theme-label');
      if(icon){ icon.textContent = isDark ? '☀' : '☾'; }
      if(label){ label.textContent = isDark ? 'Light' : 'Dark'; }
    }
  };

  const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
  applyTheme(initialTheme);

  if(themeToggle){
    themeToggle.addEventListener('click', ()=>{
      const current = document.body.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      localStorage.setItem('white-point-theme', next);
      applyTheme(next);
    });
  }

  // Smooth scroll for in-page links
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', function(e){
      const target = document.querySelector(this.getAttribute('href'));
      if(target){
        e.preventDefault();
        target.scrollIntoView({behavior:'smooth',block:'start'});
      }
    });
  });

  // Counter animation when visible
  const counters = document.querySelectorAll('.counter');
  const counterObserver = new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        const el = entry.target;
        const target = +el.getAttribute('data-target') || 0;
        const duration = 1600;
        const start = performance.now();
        const step = (now)=>{
          const progress = Math.min((now - start)/duration, 1);
          el.textContent = Math.floor(progress * target);
          if(progress < 1) requestAnimationFrame(step);
          else el.textContent = target;
        };
        requestAnimationFrame(step);
        counterObserver.unobserve(el);
      }
    });
  },{threshold:0.3});
  counters.forEach(c=>counterObserver.observe(c));

  // Project filters
  const filters = document.querySelectorAll('.filter-btn');
  const projectsGrid = document.getElementById('projectsGrid');
  if(filters && projectsGrid){
    filters.forEach(btn=>{
      btn.addEventListener('click', ()=>{
        filters.forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');
        const cards = projectsGrid.querySelectorAll('.project-card');
        cards.forEach(c=>{
          const cat = c.getAttribute('data-category');
          if(filter === 'all' || (cat && cat.indexOf(filter) > -1)){
            c.style.display = '';
          } else {
            c.style.display = 'none';
          }
        });
      });
    });
  }

  // Project modal
  const modal = document.getElementById('projectModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalMeta = document.getElementById('modalMeta');
  const modalOverview = document.getElementById('modalOverview');
  const modalStatus = document.getElementById('modalStatus');
  const modalLocation = document.getElementById('modalLocation');
  const modalGallery = document.getElementById('modalGallery');
  const modalClose = document.querySelector('.modal-close');

  document.querySelectorAll('.btn-modal').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      try{
        const data = JSON.parse(btn.getAttribute('data-project'));
        openModal(data);
      }catch(e){console.error('Invalid project data', e)}
    });
  });

  function openModal(data){
    if(!modal) return;
    modal.setAttribute('aria-hidden','false');
    modalTitle.textContent = data.title || '';
    modalMeta.textContent = data.category ? `${data.category} — ${data.location || ''}` : (data.location || '');
    modalOverview.textContent = data.overview || '';
    modalStatus.textContent = data.status || '';
    modalLocation.textContent = data.location || '';
    modalGallery.innerHTML = '';
    if(Array.isArray(data.images)){
      data.images.forEach(src=>{
        const img = document.createElement('img');
        img.src = src;
        img.alt = data.title || 'Project image';
        modalGallery.appendChild(img);
      });
    }
    // trap focus briefly
    modal.querySelector('.modal-close').focus();
  }

  function closeModal(){
    if(!modal) return;
    modal.setAttribute('aria-hidden','true');
  }

  if(modalClose) modalClose.addEventListener('click', closeModal);
  if(modal) modal.addEventListener('click', (e)=>{ if(e.target === modal) closeModal(); });

  // Simple contact form validation and user feedback
  const form = document.getElementById('contactForm');
  const formMessage = document.getElementById('formMessage');
  if(form){
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      if(!name || !email || !message){
        formMessage.textContent = 'Please fill in the required fields.';
        formMessage.style.color = '#f3d0b0';
        return;
      }
      // Basic email format check
      const re = /^\S+@\S+\.\S+$/;
      if(!re.test(email)){
        formMessage.textContent = 'Please provide a valid email address.';
        formMessage.style.color = '#f3d0b0';
        return;
      }

      // Show sending state
      const submitBtn = form.querySelector('button[type="submit"]');
      const original = submitBtn.textContent;
      submitBtn.textContent = 'Sending...';
      submitBtn.disabled = true;

      // Simulate async submit — replace with real fetch to backend/email service
      setTimeout(()=>{
        submitBtn.textContent = original;
        submitBtn.disabled = false;
        formMessage.textContent = 'Thank you — your message has been received. We will get back to you shortly.';
        formMessage.style.color = '#d4b47b';
        form.reset();
      }, 900);
    });
  }

  // Accessibility: close modal on ESC
  document.addEventListener('keydown', (e)=>{
    if(e.key === 'Escape'){
      const mod = document.getElementById('projectModal');
      if(mod && mod.getAttribute('aria-hidden') === 'false') closeModal();
    }
  });

})();