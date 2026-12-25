export const price = (n: number) => new Intl.NumberFormat('vi-VN').format(n) + 'đ';
export const uid = () => Math.random().toString(36).slice(2, 10);
export const now = () =>
  new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
