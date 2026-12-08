export const telegramFormat = {
  escapeHtml(text) {
    return String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  },

  formatNumber(value) {
    return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 4 }).format(value);
  },
};
