// ===== Settings: put your WhatsApp business number here (country code + number, digits only) =====
const WHATSAPP_NUMBER = '910000000000';

document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu: expand / collapse
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');

  const closeMenu = () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  };

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });

  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', () => { if (window.innerWidth > 860) closeMenu(); });

  // Pricing buttons pre-select the plan in the enquiry form
  const planSelect = document.getElementById('planSelect');
  document.querySelectorAll('[data-plan]').forEach(btn => {
    btn.addEventListener('click', () => { planSelect.value = btn.dataset.plan; });
  });

  // Enquiry form -> opens WhatsApp with the details filled in (works on static hosting like GitHub Pages)
  const form = document.getElementById('enquiryForm');
  const msg = document.getElementById('formMsg');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(form);
    const parent = (data.get('parent') || '').trim();
    const phone = (data.get('phone') || '').replace(/\D/g, '');
    const age = data.get('age');
    if (!parent || phone.length < 10 || !age) {
      msg.textContent = 'Please enter your name, a 10-digit phone number and your child’s age.';
      return;
    }
    const text = [
      'Hi Fist Bump! I’d like to book a free trial.',
      `Parent: ${parent}`,
      `Phone: ${phone}`,
      `Child’s age: ${age}`,
      `Plan: ${data.get('plan')}`,
      data.get('message') ? `Message: ${data.get('message').trim()}` : ''
    ].filter(Boolean).join('\n');
    msg.textContent = 'Opening WhatsApp…';
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    form.reset();
  });

  // Back-to-top button
  const toTop = document.getElementById('toTop');
  window.addEventListener('scroll', () => {
    toTop.classList.toggle('show', window.scrollY > 600);
  }, { passive: true });

  document.getElementById('year').textContent = new Date().getFullYear();
});
