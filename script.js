// ===== Settings =====
// Enquiries are emailed to this address through FormSubmit (https://formsubmit.co), free, no backend needed.
const ENQUIRY_EMAIL = 'anandnjp2026@gmail.com';
// Enrolment applications are emailed here, and the parent gets an automatic copy.
const ENROL_EMAIL = 'anandnjp2026@gmail.com';
const WHATSAPP_NUMBER = '919686457788';

document.addEventListener('DOMContentLoaded', () => {
  // Adds FormSubmit's own reason (e.g. "This form needs Activation") under an error message
  const showReason = (el, err) => {
    const reason = (err && err.message) ? String(err.message) : 'Unknown error';
    console.warn('[Fist Bump form]', reason);
    const small = document.createElement('small');
    small.className = 'form-reason';
    small.textContent = 'Reason: ' + reason;
    el.appendChild(document.createElement('br'));
    el.appendChild(small);
  };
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
      const out = await res.json().catch(() => ({ message: `Server replied ${res.status} ${res.statusText}` }));
      if (res.ok && String(out.success) === 'true') {
        msg.className = 'form-msg ok';
        msg.textContent = 'Thank you! We’ve received your enquiry and will call you within a day.';
        form.reset();
      } else {
        throw new Error(out.message || 'Send failed');
      }
    } catch (err) {
      msg.innerHTML = 'Sorry, that didn’t go through. Please call <a href="tel:+919686457788">+91 96864 57788</a> or <a href="https://wa.me/' + WHATSAPP_NUMBER + '" target="_blank" rel="noopener">message us on WhatsApp</a>.';
      showReason(msg, err);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Enquiry by Email';
    }
  });

  // ===== Enrolment form -> emailed to ENROL_EMAIL via FormSubmit, with a copy to the parent =====
  const enrolForm = document.getElementById('enrolForm');
  const enrolBtn = document.getElementById('enrolBtn');
  const enrolMsg = document.getElementById('enrolMsg');
  const enrolDone = document.getElementById('enrolDone');
  const enrolPlan = document.getElementById('enrolPlan');
  const dobInput = document.getElementById('dob');
  const ageHint = document.getElementById('ageHint');
  const startInput = document.getElementById('startDate');

  const isoDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const niceDate = iso => {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  const ageOn = (dobIso, onDate) => {
    const [y, m, d] = dobIso.split('-').map(Number);
    let age = onDate.getFullYear() - y;
    if (onDate.getMonth() + 1 < m || (onDate.getMonth() + 1 === m && onDate.getDate() < d)) age--;
    return age;
  };
  const tenDigits = v => {
    let n = (v || '').replace(/\D/g, '');
    if (n.length === 12 && n.startsWith('91')) n = n.slice(2);
    if (n.length === 11 && n.startsWith('0')) n = n.slice(1);
    return n.length === 10 ? n : null;
  };

  const today = new Date();
  dobInput.max = isoDate(today);
  startInput.min = isoDate(today);

  // Show the child's age as the date of birth is entered
  const childAge = () => {
    if (!dobInput.value) return null;
    const start = startInput.value ? new Date(startInput.value + 'T00:00') : today;
    return ageOn(dobInput.value, start);
  };
  const updateAgeHint = () => {
    const age = childAge();
    ageHint.classList.remove('err');
    if (age === null) { ageHint.textContent = 'Ages 3 to 10'; return; }
    if (age < 3 || age > 10) {
      ageHint.textContent = `Age ${Math.max(age, 0)}: Fist Bump is for children aged 3 to 10`;
      ageHint.classList.add('err');
    } else {
      ageHint.textContent = `Age ${age} years`;
    }
  };
  dobInput.addEventListener('change', updateAgeHint);
  startInput.addEventListener('change', updateAgeHint);

  // "Enrol in Core / Plus" buttons pre-select the plan
  document.querySelectorAll('[data-enrol-plan]').forEach(btn => {
    btn.addEventListener('click', () => { enrolPlan.value = btn.dataset.enrolPlan; });
  });

  // Clear the red outline as soon as a field is corrected
  enrolForm.addEventListener('input', e => {
    e.target.classList.remove('invalid');
    if (e.target.type === 'checkbox') e.target.closest('label').classList.remove('invalid');
  });

  const markInvalid = el => {
    el.classList.add('invalid');
    if (el.type === 'checkbox') el.closest('label').classList.add('invalid');
  };

  enrolForm.addEventListener('submit', async e => {
    e.preventDefault();
    enrolMsg.className = 'form-msg';
    enrolMsg.textContent = '';
    enrolForm.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
    const f = new FormData(enrolForm);
    if (f.get('_honey')) return; // spam bot

    // 1. Check every field before sending
    const problems = [];
    enrolForm.querySelectorAll('[required]').forEach(el => {
      const empty = el.type === 'checkbox' ? !el.checked : !String(el.value).trim();
      if (empty) markInvalid(el);
    });
    if (enrolForm.querySelector('.invalid')) problems.push('fill in every field marked *');

    const mobile = tenDigits(f.get('mobile'));
    if (f.get('mobile') && !mobile) { markInvalid(enrolForm.elements.mobile); problems.push('enter a 10-digit mobile number'); }
    const emergency = tenDigits(f.get('emergencyMobile'));
    if (f.get('emergencyMobile') && !emergency) { markInvalid(enrolForm.elements.emergencyMobile); problems.push('enter a 10-digit emergency mobile number'); }
    const alt = f.get('altMobile') ? tenDigits(f.get('altMobile')) : '';
    if (alt === null) { markInvalid(enrolForm.elements.altMobile); problems.push('check the alternate mobile number'); }

    const email = (f.get('email') || '').trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { markInvalid(enrolForm.elements.email); problems.push('enter a valid email address'); }

    const age = childAge();
    if (age !== null && (age < 3 || age > 10)) { markInvalid(dobInput); problems.push('check the date of birth (ages 3 to 10)'); }
    if (startInput.value && startInput.value < isoDate(today)) { markInvalid(startInput); problems.push('choose a start date from today onwards'); }

    if (problems.length) {
      const list = [...new Set(problems)];
      enrolMsg.textContent = 'Please ' + list.join(', ') + '.';
      const first = enrolForm.querySelector('.invalid');
      if (first) first.focus({ preventScroll: false });
      return;
    }

    // 2. Build the email
    const childName = f.get('childName').trim();
    const parentName = f.get('parentName').trim();
    const plan = f.get('plan');
    const ref = 'FB-' + isoDate(today).slice(2).replace(/-/g, '') + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    const payload = {
      _subject: `New enrolment: ${childName} (${plan}) — ${ref}`,
      _template: 'table',
      _replyto: email,
      _autoresponse: `Thank you for enrolling ${childName} at Fist Bump — The Kids Club. Your reference number is ${ref}. We will call you on ${mobile} within one working day to confirm the start date and fees. For any change, call or WhatsApp +91 96864 57788.`,
      'Reference': ref,
      'Submitted on': new Date().toLocaleString('en-IN'),
      'Child name': childName,
      'Date of birth': `${niceDate(f.get('dob'))} (age ${age})`,
      'Gender': f.get('gender') || '-',
      'Class': f.get('grade'),
      'School': f.get('school').trim(),
      'Parent / guardian': `${parentName} (${f.get('relationship')})`,
      'Mobile': mobile,
      'email': email,
      'Alternate mobile': alt || '-',
      'Area': f.get('area').trim(),
      'Address': f.get('address').trim(),
      'Plan': plan,
      'Billing': f.get('billing'),
      'Start date': niceDate(f.get('startDate')),
      'Sibling at Fist Bump': f.get('sibling'),
      'School pick-up': f.get('schoolPickup'),
      'School dismissal time': f.get('dismissal') || '-',
      'External trainings': (f.get('externalTraining') || '').trim() || '-',
      'Allergies / medical needs': (f.get('health') || '').trim() || 'None given',
      'Emergency contact': `${f.get('emergencyName').trim()}, ${emergency}`,
      'Authorised pick-up': f.get('authorisedPickup').trim(),
      'Heard about us': f.get('source') || '-',
      'Notes': (f.get('notes') || '').trim() || '-',
      'Photo consent': f.get('consentPhotos') ? 'Yes' : 'No',
      'Declarations': 'Details confirmed; safety and OTP pick-up policy accepted'
    };

    // 3. Send it
    enrolBtn.disabled = true;
    enrolBtn.textContent = 'Submitting…';
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${ENROL_EMAIL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      const out = await res.json().catch(() => ({ message: `Server replied ${res.status} ${res.statusText}` }));
      if (!(res.ok && String(out.success) === 'true')) throw new Error(out.message || 'Send failed');

      // 4. Show the confirmation
      document.getElementById('enrolRef').textContent = ref;
      document.getElementById('enrolDoneText').textContent =
        `${childName} — ${plan} plan, starting ${niceDate(f.get('startDate'))}. We’ll call ${parentName} on ${mobile} within one working day.`;
      enrolForm.hidden = true;
      enrolDone.hidden = false;
      enrolDone.scrollIntoView({ behavior: 'smooth', block: 'center' });
      enrolDone.focus({ preventScroll: true });
      enrolForm.reset();
      updateAgeHint();
    } catch (err) {
      const summary = `Hi Fist Bump! I'd like to enrol my child.\nRef: ${ref}\nChild: ${childName}, age ${age}\nPlan: ${plan}, start ${niceDate(f.get('startDate'))}\nParent: ${parentName}, ${mobile}`;
      enrolMsg.innerHTML = 'Sorry, the form couldn’t be sent just now. Your details are still here — please try again, or <a href="https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(summary) + '" target="_blank" rel="noopener">send your enrolment on WhatsApp</a> or call <a href="tel:+919686457788">+91 96864 57788</a>.';
      showReason(enrolMsg, err);
    } finally {
      enrolBtn.disabled = false;
      enrolBtn.textContent = 'Submit Enrolment';
    }
  });

  document.getElementById('enrolAgain').addEventListener('click', () => {
    enrolDone.hidden = true;
    enrolForm.hidden = false;
    enrolMsg.textContent = '';
    enrolForm.elements.childName.focus();
  });

  // Back-to-top button
  const toTop = document.getElementById('toTop');
  window.addEventListener('scroll', () => {
    toTop.classList.toggle('show', window.scrollY > 600);
  }, { passive: true });

  document.getElementById('year').textContent = new Date().getFullYear();
});
