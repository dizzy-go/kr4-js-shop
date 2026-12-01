const orderForm = document.getElementById('order-form');

if (orderForm) {
  const nameInput = document.getElementById('order-name');
  const emailInput = document.getElementById('order-email');
  const phoneInput = document.getElementById('order-phone');
  const agreementInput = document.getElementById('order-agreement');
  const submitBtn = orderForm.querySelector('button[type="submit"]');

  const nameError = document.getElementById('name-error');
  const emailError = document.getElementById('email-error');
  const phoneError = document.getElementById('phone-error');
  const agreementError = document.getElementById('agreement-error');
  const successMessage = document.getElementById('success-message');

  function setFieldError(input, errorEl, message) {
    if (!input || !errorEl) return;
    errorEl.textContent = message;
    errorEl.style.display = message ? 'block' : 'none';
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      if (errorEl.id) input.setAttribute('aria-describedby', errorEl.id);
    } else {
      input.removeAttribute('aria-invalid');
    }
  }

  function normalizePhone(raw) {
    const value = raw.trim();
    if (!/^\+?[0-9\s()-]+$/.test(value)) return null;

    const digits = value.replace(/\D/g, '');
    if (value.startsWith('+')) return /^7\d{10}$/.test(digits) ? digits.slice(1) : null;
    if (/^\d{10}$/.test(digits)) return digits;
    return /^[78]\d{10}$/.test(digits) ? digits.slice(1) : null;
  }

  function formatPhone(digits) {
    return `+7 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 8)}-${digits.slice(8)}`;
  }

  function validateName() {
    if (!nameInput) return true;
    const val = nameInput.value.trim();
    if (val.length < 2) {
      setFieldError(nameInput, nameError, 'Введите имя (минимум 2 символа).');
      return false;
    }
    setFieldError(nameInput, nameError, '');
    return true;
  }

  function validateEmail() {
    if (!emailInput) return true;
    const val = emailInput.value.trim();
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(val)) {
      setFieldError(emailInput, emailError, 'Введите корректный e-mail.');
      return false;
    }
    setFieldError(emailInput, emailError, '');
    return true;
  }

  function validatePhone(format = false) {
    if (!phoneInput) return true;
    const digits = normalizePhone(phoneInput.value);
    if (!digits) {
      setFieldError(phoneInput, phoneError, 'Введите корректный телефон в формате +7 (900) 000-00-00.');
      return false;
    }
    if (format) phoneInput.value = formatPhone(digits);
    setFieldError(phoneInput, phoneError, '');
    return true;
  }

  function validateAgreement() {
    if (!agreementInput) return true;
    if (!agreementInput.checked) {
      setFieldError(agreementInput, agreementError, 'Необходимо согласие на обработку персональных данных.');
      return false;
    }
    setFieldError(agreementInput, agreementError, '');
    return true;
  }

  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      if (phoneInput.hasAttribute('aria-invalid')) validatePhone();
    });
    phoneInput.addEventListener('blur', () => {
      if (phoneInput.value.trim()) validatePhone(true);
    });
  }

  if (nameInput) nameInput.addEventListener('input', validateName);
  if (emailInput) emailInput.addEventListener('input', validateEmail);
  if (agreementInput) agreementInput.addEventListener('change', validateAgreement);

  orderForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (successMessage) successMessage.hidden = true;

    const validName = validateName();
    const validEmail = validateEmail();
    const validPhone = validatePhone(true);
    const validAgreement = validateAgreement();

    if (!validName || !validEmail || !validPhone || !validAgreement) {
      orderForm.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    if (submitBtn) submitBtn.disabled = true;

    const applicantName = nameInput ? nameInput.value.trim() : 'покупатель';

    window.setTimeout(() => {
      if (successMessage) {
        successMessage.textContent = `Заявка подготовлена для ${applicantName}! Данные не отправлены на сервер (учебная имитация).`;
        successMessage.hidden = false;
      }
      if (submitBtn) submitBtn.disabled = false;
      orderForm.reset();
    }, 400);
  });
}
