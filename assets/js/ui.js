import { el } from './api.js';
import { trackClick } from './analytics.js';

export function renderTopbar({ brand, contact, backHref = '/' }) {
  const bar = el('div', { class: 'topbar' }, [
    el('a', { class: 'brand', href: backHref, onclick: () => trackClick({ label: 'Back/Home', href: backHref }) }, [
      el('div', { class: 'mark' }, brand.markText || 'VH'),
      el('div', {}, [
        el('div', { class: 'brandText' }, brand.name || ''),
        brand.subtitle ? el('div', { class: 'brandSub' }, brand.subtitle) : null
      ])
    ]),
    el('div', { class: 'topActions' }, [
      contact?.zalo ? el('a', { class: 'btn', href: contact.zalo, target: '_blank', rel: 'noopener', onclick: () => trackClick({ label: 'Contact/Zalo', href: contact.zalo }) }, 'Zalo') : null,
      contact?.telegram ? el('a', { class: 'btn primary', href: contact.telegram, target: '_blank', rel: 'noopener', onclick: () => trackClick({ label: 'Contact/Telegram', href: contact.telegram }) }, 'Telegram') : null
    ].filter(Boolean))
  ]);
  return bar;
}

export function renderFooter() {
  return el('div', { class: 'footer' }, [
    '© ',
    String(new Date().getFullYear()),
    ' • ',
    el('a', { href: '/', onclick: () => trackClick({ label: 'Footer/Home', href: '/' }) }, 'Trang chủ')
  ]);
}
