/**
 * Indica Plywood — Dedicated Enquiry Page Controller
 * Handles interactive validation, real-time feedback, character counter,
 * anti-double submission, and official confirmation receipt with WhatsApp connect.
 */

(function () {
  'use strict';

  // Set current year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const form = document.getElementById('dedicatedEnquiryForm');
  const successView = document.getElementById('enquirySuccessView');
  const submitBtn = document.getElementById('enqSubmitBtn');
  const resetBtn = document.getElementById('successResetBtn');
  const charCounter = document.getElementById('enqCharCounter');

  // Input references
  const nameInput = document.getElementById('enqFullName');
  const emailInput = document.getElementById('enqEmail');
  const phoneInput = document.getElementById('enqPhone');
  const companyInput = document.getElementById('enqCompany');
  const subjectInput = document.getElementById('enqSubject');
  const locationInput = document.getElementById('enqLocation');
  const messageInput = document.getElementById('enqMessage');

  // Field validation definitions
  const fields = [
    {
      input: nameInput,
      groupId: 'fg-name',
      errId: 'err-name',
      validate: val => val.trim().length >= 2,
      msg: 'Please enter your full name (minimum 2 characters).'
    },
    {
      input: emailInput,
      groupId: 'fg-email',
      errId: 'err-email',
      validate: val => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim()),
      msg: 'Please enter a valid email address.'
    },
    {
      input: phoneInput,
      groupId: 'fg-phone',
      errId: 'err-phone',
      validate: val => {
        const digits = val.replace(/\D/g, '');
        return digits.length >= 10 && digits.length <= 15;
      },
      msg: 'Please enter a valid 10-digit mobile number.'
    },
    {
      input: subjectInput,
      groupId: 'fg-subject',
      errId: 'err-subject',
      validate: val => Boolean(val && val.trim().length > 0),
      msg: 'Please select an enquiry category.'
    },
    {
      input: locationInput,
      groupId: 'fg-location',
      errId: 'err-location',
      validate: val => val.trim().length >= 2,
      msg: 'Please enter your city and state.'
    },
    {
      input: messageInput,
      groupId: 'fg-message',
      errId: 'err-message',
      validate: val => val.trim().length >= 10,
      msg: 'Please provide details of your project (at least 10 characters).'
    }
  ];

  // Helper to validate a single field
  function validateField(f) {
    if (!f.input) return true;
    const group = document.getElementById(f.groupId);
    const err = document.getElementById(f.errId);
    const isValid = f.validate(f.input.value);

    if (group) {
      if (isValid) {
        group.classList.remove('has-error');
      } else {
        group.classList.add('has-error');
      }
    }
    if (err && !isValid && f.msg) {
      err.textContent = f.msg;
    }
    return isValid;
  }

  // Bind live blur & input listeners for instant feedback
  fields.forEach(f => {
    if (!f.input) return;
    f.input.addEventListener('blur', () => {
      if (f.input.value.trim().length > 0) {
        validateField(f);
      }
    });

    f.input.addEventListener('input', () => {
      const group = document.getElementById(f.groupId);
      if (group && group.classList.contains('has-error')) {
        validateField(f);
      }
    });

    if (f.input.tagName.toLowerCase() === 'select') {
      f.input.addEventListener('change', () => validateField(f));
    }
  });

  // Message character counter
  if (messageInput && charCounter) {
    messageInput.addEventListener('input', () => {
      const len = messageInput.value.length;
      charCounter.textContent = `${len} / 1000 characters`;
    });
  }

  // Pre-fill subject from URL query string if passed (e.g. ?subject=dealership)
  try {
    const params = new URLSearchParams(window.location.search);
    const qSubject = params.get('subject') || params.get('interest');
    if (qSubject && subjectInput) {
      const lower = qSubject.toLowerCase();
      for (let i = 0; i < subjectInput.options.length; i++) {
        if (subjectInput.options[i].value.toLowerCase().includes(lower)) {
          subjectInput.selectedIndex = i;
          break;
        }
      }
    }
  } catch (_) {}

  // Form submission handler
  let isSubmitting = false;
  let lastSubmittedAt = 0;

  function cleanVal(v, maxLen) {
    return String(v || '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim().slice(0, maxLen);
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (isSubmitting || Date.now() - lastSubmittedAt < 3000) return;

      // Validate all fields
      let allValid = true;
      let firstInvalidInput = null;

      fields.forEach(f => {
        const valid = validateField(f);
        if (!valid) {
          allValid = false;
          if (!firstInvalidInput && f.input) {
            firstInvalidInput = f.input;
          }
        }
      });

      if (!allValid) {
        if (firstInvalidInput) {
          firstInvalidInput.focus();
          firstInvalidInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      // Lock submit button
      isSubmitting = true;
      lastSubmittedAt = Date.now();
      if (submitBtn) {
        submitBtn.classList.add('is-loading');
        const btnText = submitBtn.querySelector('.btn-text');
        if (btnText) btnText.textContent = 'Submitting Enquiry...';
      }

      // Collect values
      const payload = {
        name: nameInput ? cleanVal(nameInput.value, 100) : '',
        email: emailInput ? cleanVal(emailInput.value, 150) : '',
        phone: phoneInput ? cleanVal(phoneInput.value, 24) : '',
        company: companyInput ? cleanVal(companyInput.value, 120) : '',
        subject: subjectInput ? cleanVal(subjectInput.value, 120) : '',
        location: locationInput ? cleanVal(locationInput.value, 120) : '',
        message: messageInput ? cleanVal(messageInput.value, 1500) : '',
        submittedAt: new Date().toISOString()
      };

      // Generate Reference Code
      let randNum = Math.floor(10000 + Math.random() * 90000);
      if (window.crypto && window.crypto.getRandomValues) {
        const buf = new Uint32Array(1);
        window.crypto.getRandomValues(buf);
        randNum = 10000 + (buf[0] % 90000);
      }
      const refCode = `#IND-${new Date().getFullYear()}-${randNum}`;

      // Dispatch Email directly to Indica Plywood (plyindica@gmail.com)
      const INDICA_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzHSELzbDLEc2uvPqfmx2S9tIBQQE0IYylCPau0GTJqSrILsJ8pfrtPotIdaTzWRIW2vw/exec";
      const targetUrl = INDICA_APPS_SCRIPT_URL.trim();
      const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tid = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;

      if (targetUrl) {
        const gasPayload = {
          refCode,
          source: 'Dedicated Enquiry Page',
          name: payload.name || '',
          email: payload.email || '',
          phone: payload.phone || '',
          company: payload.company || 'Not Specified',
          subject: payload.subject || 'General Enquiry',
          location: payload.location || '',
          message: payload.message || '',
          timestamp
        };
        fetch(targetUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(gasPayload),
          redirect: "follow",
          keepalive: true,
          signal: ctrl ? ctrl.signal : undefined
        })
          .then(r => r.json().catch(() => null).then(d => {
            if (tid) clearTimeout(tid);
            if (!r.ok || (d && d.ok === false)) {
              console.warn("Mail dispatch notice:", d && d.error ? d.error : r.status);
            }
          }))
          .catch(err => {
            if (tid) clearTimeout(tid);
            console.warn("Mail dispatch notice:", err);
          });
      } else {
        const emailEndpoint = "https://formsubmit.co/ajax/plyindica@gmail.com";
        const emailData = {
          "Company (Recipient)": "Indica Plywood",
          "Reference ID": refCode,
          "Customer Name": payload.name,
          "Customer Email": payload.email,
          "Phone Number": payload.phone,
          "Customer Company": payload.company || "Not Specified",
          "Enquiry Category": payload.subject,
          "Customer Location": payload.location,
          "Project Requirements": payload.message,
          "Timestamp": timestamp,
          "_replyto": payload.email,
          "_subject": `Website Enquiry: ${payload.subject} from ${payload.name} [Ref: ${refCode}]`,
          "_template": "table",
          "_honey": "",
          "_captcha": "false"
        };
        fetch(emailEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(emailData),
          keepalive: true,
          signal: ctrl ? ctrl.signal : undefined
        })
          .then(r => r.json().catch(() => null).then(d => {
            if (tid) clearTimeout(tid);
            if (!r.ok || (d && d.success === "false")) {
              console.warn("Mail dispatch notice:", d && d.message ? d.message : r.status);
            }
          }))
          .catch(err => {
            if (tid) clearTimeout(tid);
            console.warn("Mail dispatch notice:", err);
          });
      }

      // Clear & reset the form so it is fresh and new ("form new hojae")
      form.reset();
      if (charCounter) {
        charCounter.textContent = '0 / 1000 characters';
      }
      fields.forEach(f => {
        const group = document.getElementById(f.groupId);
        if (group) group.classList.remove('has-error');
      });

      // Transition with seamless feedback
      setTimeout(() => {
        // Unlock state
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.classList.remove('is-loading');
          const btnText = submitBtn.querySelector('.btn-text');
          if (btnText) btnText.textContent = 'Submit Enquiry';
        }

        // Populate Success Card
        const resName = document.getElementById('sResName');
        const resSubject = document.getElementById('sResSubject');
        const resLocation = document.getElementById('sResLocation');
        const resContact = document.getElementById('sResContact');
        const resRef = document.getElementById('successRefCode');
        const waBtn = document.getElementById('successWhatsAppBtn');

        if (resRef) resRef.textContent = `Ref: ${refCode}`;
        if (resName) resName.textContent = payload.company ? `${payload.name} (${payload.company})` : payload.name;
        if (resSubject) resSubject.textContent = payload.subject;
        if (resLocation) resLocation.textContent = payload.location;
        if (resContact) resContact.textContent = `${payload.phone} · ${payload.email}`;

        // Configure WhatsApp instant chat link pre-filled with reference
        if (waBtn) {
          const waText = encodeURIComponent(
            `Hi Indica Plywood,\nI have submitted an enquiry to plyindica@gmail.com.\nRef: ${refCode}\nName: ${payload.name}\nSubject: ${payload.subject}\nLocation: ${payload.location}\nPhone: ${payload.phone}`
          );
          waBtn.href = `https://wa.me/918810886168?text=${waText}`;
        }

        // Hide form and display success view
        form.hidden = true;
        if (successView) {
          successView.hidden = false;
          successView.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 750);
    });
  }

  // Reset & submit another enquiry
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (form) {
        form.reset();
        form.hidden = false;
      }
      if (charCounter) {
        charCounter.textContent = '0 / 1000 characters';
      }
      fields.forEach(f => {
        const group = document.getElementById(f.groupId);
        if (group) group.classList.remove('has-error');
      });
      if (successView) {
        successView.hidden = true;
      }
      if (nameInput) {
        nameInput.focus();
        nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  // Floating sidebar Enquiry button smooth scroll
  const fcbEnqBtn = document.getElementById('fcbEnquiryBtn');
  if (fcbEnqBtn) {
    fcbEnqBtn.addEventListener('click', e => {
      e.preventDefault();
      if (nameInput) {
        nameInput.focus();
        nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

})();
