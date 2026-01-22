import { fetchJSON, el } from './api.js';
import { renderTopbar, renderFooter } from './ui.js';
import { trackClick } from './analytics.js';

function cardTitle(lines = []) {
  const t = el('div', { class: 'homeTitle' });
  for (const line of lines) t.appendChild(el('span', {}, line));
  return t;
}

function buildHomeCard({ product, href, tall = false, style = 'light' }) {
  const cls = ['homeCard', style, tall ? 'tall' : ''].filter(Boolean).join(' ');
  const card = el('a', { class: cls, href });
  card.appendChild(el('div', { class: 'plus' }, '+'));
  card.appendChild(cardTitle(product.cardTitleLines || [product.pageTitle]));

  const meta = el('div', { class: 'homeMeta' }, [
    el('div', { class: 'hint' }, 'Click để xem chi tiết'),
    el('div', { class: 'arrow' }, '→')
  ]);
  card.appendChild(meta);

  card.addEventListener('click', () => trackClick({ label: `Home/${product.pageTitle}`, href }));
  return card;
}

async function main() {
  const root = document.getElementById('app');
  const [site, products] = await Promise.all([
    fetchJSON('/data/site.json'),
    fetchJSON('/data/products.json')
  ]);

  root.appendChild(renderTopbar({ brand: site.brand, contact: site.contact, backHref: '/' }));

  const layout = el('div', { class: 'homeLayout' });
  const left = el('div', { class: 'homeCol' });
  const right = el('div', { class: 'homeGrid' });

  const leftSlug = site.home?.layout?.leftTallSlug;
  const rightSlugs = site.home?.layout?.rightSlugs || [];

  if (leftSlug && products[leftSlug]) {
    left.appendChild(buildHomeCard({ product: products[leftSlug], href: `/${leftSlug}.html`, tall: true, style: 'primary' }));
  }

  for (const slug of rightSlugs) {
    if (!products[slug]) continue;
    right.appendChild(buildHomeCard({ product: products[slug], href: `/${slug}.html` }));
  }

  layout.appendChild(left);
  layout.appendChild(right);
  root.appendChild(layout);

  const contact = el('div', { class: 'contactCard' }, [
    el('div', {}, [
      el('div', { class: 'contactTitle' }, 'Liên hệ tư vấn / Mua hàng'),
      el('div', { class: 'contactSub' }, 'Nhấn để nhắn tin trực tiếp qua Zalo hoặc Telegram.')
    ]),
    el('div', { class: 'btns' }, [
      el('a', { class: 'btn', href: site.contact.zalo, target: '_blank', rel: 'noopener' }, 'Zalo'),
      el('a', { class: 'btn primary', href: site.contact.telegram, target: '_blank', rel: 'noopener' }, 'Telegram')
    ])
  ]);
  root.appendChild(el('div', { class: 'contact' }, contact));

  root.appendChild(renderFooter());
}

main().catch((e) => {
  console.error(e);
  const root = document.getElementById('app');
  root.textContent = 'Lỗi tải dữ liệu. Vui lòng thử lại.';
});
