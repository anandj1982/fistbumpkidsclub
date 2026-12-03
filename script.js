// ===== Settings =====
// Enquiries are emailed to this address through FormSubmit (https://formsubmit.co), free, no backend needed.
const ENQUIRY_EMAIL = 'anandnjp2026@gmail.com';
const WHATSAPP_NUMBER = '919686457788';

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

  // Enquiry form -> emailed to ENQUIRY_EMAIL via FormSubmit
  const form = document.getElementById('enquiryForm');
  const msg = document.getElementById('formMsg');
  const submitBtn = document.getElementById('submitBtn');

  // Shared check for both buttons
  function readForm() {
    msg.className = 'form-msg';
    const data = new FormData(form);
    if (data.get('_honey')) return null; // spam bot
    const parent = (data.get('parent') || '').trim();
    const phone = (data.get('phone') || '').replace(/\D/g, '');
    const age = data.get('age');
    if (!parent || phone.length < 10 || !age) {
      msg.textContent = 'Please enter your name, a 10-digit phone number and your child’s age.';
      return null;
    }
    return { data, parent, phone, age };
  }

  // "Send on WhatsApp" -> opens WhatsApp with the enquiry typed in, ready to send
  document.getElementById('waBtn').addEventListener('click', () => {
    const v = readForm();
    if (!v) return;
    const text = [
      'Hi Fist Bump! I’d like to book a free trial.',
      `Parent: ${v.parent}`,
      `Phone: ${v.phone}`,
      `Child’s age: ${v.age}`,
      `Plan: ${v.data.get('plan')}`,
      (v.data.get('message') || '').trim() ? `Message: ${v.data.get('message').trim()}` : ''
    ].filter(Boolean).join('\n');
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    msg.className = 'form-msg ok';
    msg.textContent = 'WhatsApp opened. Tap send there to reach us.';
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    msg.className = 'form-msg';
    const v = readForm();
    if (!v) return;
    const { data, parent, phone, age } = v;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${ENQUIRY_EMAIL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          _subject: `New Fist Bump enquiry from ${parent}`,
          _template: 'table',
          'Parent name': parent,
          'Phone': phone,
          'Child age': age,
          'Plan': data.get('plan'),
          'Message': (data.get('message') || '').trim() || '-'
        })
      });
      const out = await res.json().catch(() => ({}));
      if (res.ok && String(out.success) === 'true') {
        msg.className = 'form-msg ok';
        msg.textContent = 'Thank you! We’ve received your enquiry and will call you within a day.';
        form.reset();
      } else {
        throw new Error(out.message || 'Send failed');
      }
    } catch (err) {
      msg.innerHTML = 'Sorry, that didn’t go through. Please call <a href="tel:+919686457788">+91 96864 57788</a> or <a href="https://wa.me/' + WHATSAPP_NUMBER + '" target="_blank" rel="noopener">message us on WhatsApp</a>.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Enquiry by Email';
    }
  });

  // Back-to-top button
  const toTop = document.getElementById('toTop');
  window.addEventListener('scroll', () => {
    toTop.classList.toggle('show', window.scrollY > 600);
  }, { passive: true });

  document.getElementById('year').textContent = new Date().getFullYear();
});
