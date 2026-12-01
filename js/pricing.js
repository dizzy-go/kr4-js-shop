function calculateFinalPrice(price, discountPercent) {
  const discount = Number.isFinite(discountPercent) && discountPercent > 0 ? discountPercent : 0;
  return Math.round(price * (1 - discount / 100));
}

function formatPrice(price) {
  return `${Number(price).toLocaleString('ru-RU')} руб.`;
}
