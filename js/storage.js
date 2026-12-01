const STORAGE_KEYS = {
  cart: 'technova_kr4_cart_v1',
  favorites: 'technova_kr4_favorites_v1',
  theme: 'theme'
};

function loadCartState() {
  const empty = { items: [], promoCode: '' };

  try {
    const raw = localStorage.getItem(STORAGE_KEYS.cart);
    if (!raw) return empty;

    const parsed = JSON.parse(raw);
    const savedItems = Array.isArray(parsed) ? parsed : parsed?.items;
    if (!Array.isArray(savedItems)) return empty;

    const items = savedItems.filter((item) =>
      Number.isSafeInteger(item?.quantity) &&
      item.quantity > 0 &&
      products.some((product) => product.id === item.productId && product.isAvailable)
    );
    const code = parsed.promoCode;
    const promoCode = items.length && typeof code === 'string' && Object.hasOwn(promoCodes, code)
      ? code
      : '';
    return { items, promoCode };
  } catch {
    return empty;
  }
}

function saveCartState({ items, promoCode }) {
  try {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify({
      items,
      promoCode: items.length ? promoCode : ''
    }));
  } catch {
  }
}

function loadFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.favorites);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => typeof id === 'number');
  } catch {
    return [];
  }
}

function saveFavorites(ids) {
  try {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(ids));
  } catch {
  }
}

function loadSavedTheme() {
  try {
    const value = localStorage.getItem(STORAGE_KEYS.theme);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null;
  }
}

function saveThemeValue(theme) {
  try {
    localStorage.setItem(STORAGE_KEYS.theme, theme);
  } catch {  }
}