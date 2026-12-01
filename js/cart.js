const cartTbody = document.querySelector('[data-cart-items]');
const cartEmpty = document.querySelector('[data-cart-empty]');
const cartContent = document.querySelector('[data-cart-content]');
const subtotalEl = document.querySelector('[data-cart-subtotal]');
const discountEl = document.querySelector('[data-cart-discount]');
const totalEl = document.querySelector('[data-cart-total]');
const promoForm = document.querySelector('[data-promo-form]');
const promoInput = document.querySelector('#promo-code');
const promoMessage = document.querySelector('[data-promo-message]');
const clearCartBtn = document.querySelector('[data-clear-cart]');

const orderSummary = document.querySelector('[data-order-summary]');

function updateCounters() {
  const { items } = loadCartState();
  const favorites = loadFavorites();

  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);

  document.querySelectorAll('[data-cart-count]').forEach((el) => {
    el.textContent = String(totalQty);
  });

  document.querySelectorAll('[data-fav-count]').forEach((el) => {
    el.textContent = String(favorites.length);
  });
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product || !product.isAvailable) return;

  const { items, promoCode } = loadCartState();
  const existing = items.find((item) => item.productId === productId);

  if (existing) {
    existing.quantity += 1;
  } else {
    items.push({ productId, quantity: 1 });
  }

  saveCartState({ items, promoCode });
  updateCounters();
  renderCart();
}

function updateItemQuantity(productId, delta) {
  const { items, promoCode } = loadCartState();
  const target = items.find((item) => item.productId === productId);
  if (!target) return;

  target.quantity += delta;
  const nextCart = target.quantity <= 0
    ? items.filter((item) => item.productId !== productId)
    : items;

  saveCartState({ items: nextCart, promoCode });
  updateCounters();
  renderCart();
}

function removeCartItem(productId) {
  const { items, promoCode } = loadCartState();
  const nextCart = items.filter((item) => item.productId !== productId);
  saveCartState({ items: nextCart, promoCode });
  updateCounters();
  renderCart();
}

function toggleFavorite(productId) {
  const favorites = loadFavorites();
  const exists = favorites.includes(productId);
  const nextFavorites = exists
    ? favorites.filter((id) => id !== productId)
    : [...favorites, productId];

  saveFavorites(nextFavorites);
  updateCounters();
}

function getCartSummary({ items, promoCode }) {
  const lines = items.map(({ productId, quantity }) => {
    const product = products.find((item) => item.id === productId);
    const unitPrice = calculateFinalPrice(product.price, product.discountPercent);
    return { product, quantity, unitPrice, lineSum: unitPrice * quantity };
  });
  const subtotal = lines.reduce((sum, line) => sum + line.lineSum, 0);
  const promoPercent = promoCodes[promoCode] ?? 0;
  const discount = Math.round(subtotal * promoPercent / 100);
  return { lines, subtotal, promoCode, promoPercent, discount, total: subtotal - discount };
}

function renderCart() {
  if (!cartTbody) return;

  const summary = getCartSummary(loadCartState());
  const hasItems = summary.lines.length > 0;
  cartEmpty.hidden = hasItems;
  cartContent.hidden = !hasItems;
  if (!hasItems) {
    promoInput.value = '';
    promoMessage.hidden = true;
  }
  cartTbody.replaceChildren();

  summary.lines.forEach(({ product, quantity, unitPrice, lineSum }) => {
    const tr = document.createElement('tr');

    const titleTd = document.createElement('td');
    titleTd.dataset.label = 'Товар';
    titleTd.textContent = product.title;

    const priceTd = document.createElement('td');
    priceTd.dataset.label = 'Цена';
    priceTd.textContent = formatPrice(unitPrice);

    const qtyTd = document.createElement('td');
    qtyTd.dataset.label = 'Количество';

    const decBtn = document.createElement('button');
    decBtn.type = 'button';
    decBtn.className = 'button button--secondary';
    decBtn.textContent = '−';
    decBtn.dataset.cartOp = 'dec';
    decBtn.dataset.productId = String(product.id);

    const qtyVal = document.createElement('span');
    qtyVal.textContent = ` ${quantity} `;
    qtyVal.style.paddingInline = '0.4rem';

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.className = 'button button--secondary';
    incBtn.textContent = '+';
    incBtn.dataset.cartOp = 'inc';
    incBtn.dataset.productId = String(product.id);

    qtyTd.append(decBtn, qtyVal, incBtn);

    const sumTd = document.createElement('td');
    sumTd.dataset.label = 'Сумма';
    sumTd.textContent = formatPrice(lineSum);

    const actTd = document.createElement('td');
    actTd.dataset.label = 'Действие';
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'button button--danger';
    delBtn.textContent = 'Удалить';
    delBtn.dataset.cartOp = 'remove';
    delBtn.dataset.productId = String(product.id);
    actTd.append(delBtn);

    tr.append(titleTd, priceTd, qtyTd, sumTd, actTd);
    cartTbody.append(tr);
  });

  subtotalEl.textContent = formatPrice(summary.subtotal);
  discountEl.textContent = formatPrice(summary.discount);
  totalEl.textContent = formatPrice(summary.total);
}

function renderOrderSummary() {
  if (!orderSummary) return;

  const { lines, subtotal, promoCode, promoPercent, discount, total } = getCartSummary(loadCartState());
  orderSummary.querySelector('[data-order-empty]').hidden = lines.length > 0;
  orderSummary.querySelector('[data-order-content]').hidden = lines.length === 0;
  const list = orderSummary.querySelector('[data-order-items]');

  lines.forEach(({ product, quantity, lineSum }) => {
    const item = document.createElement('li');
    item.textContent = `${product.title} × ${quantity} — ${formatPrice(lineSum)}`;
    list.append(item);
  });

  orderSummary.querySelector('[data-order-subtotal]').textContent = formatPrice(subtotal);
  orderSummary.querySelector('[data-order-promo]').textContent = promoCode ? `${promoCode} (−${promoPercent}%)` : 'Без промокода';
  orderSummary.querySelector('[data-order-discount]').textContent = formatPrice(discount);
  orderSummary.querySelector('[data-order-total]').textContent = formatPrice(total);
}

if (cartTbody) {
  cartTbody.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-cart-op]');
    if (!btn) return;

    const productId = Number(btn.dataset.productId);
    const op = btn.dataset.cartOp;

    if (op === 'inc') updateItemQuantity(productId, 1);
    if (op === 'dec') updateItemQuantity(productId, -1);
    if (op === 'remove') removeCartItem(productId);
  });
}

if (promoForm) {
  function showAppliedPromo(code) {
    promoMessage.textContent = `Промокод ${code} применён — скидка ${promoCodes[code]}%.`;
    promoMessage.hidden = false;
  }

  const { promoCode } = loadCartState();
  if (promoCode) {
    promoInput.value = promoCode;
    showAppliedPromo(promoCode);
  }

  promoForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const code = promoInput.value.trim().toUpperCase();
    const { items } = loadCartState();
    const validCode = Object.hasOwn(promoCodes, code);
    saveCartState({ items, promoCode: validCode ? code : '' });
    renderCart();

    if (validCode) {
      promoInput.value = code;
      showAppliedPromo(code);
    } else {
      promoMessage.hidden = false;
      promoMessage.textContent = code
        ? 'Неизвестный промокод. Попробуйте TECHNOVA10 или START5.'
        : 'Промокод сброшен.';
    }
  });
}

if (clearCartBtn) {
  clearCartBtn.addEventListener('click', () => {
    saveCartState({ items: [], promoCode: '' });
    updateCounters();
    renderCart();
  });
}

updateCounters();
renderCart();
renderOrderSummary();
