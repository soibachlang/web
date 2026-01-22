import { fetchJSON, el, qs } from './api.js';
import { renderTopbar, renderFooter } from './ui.js';
import { trackClick } from './analytics.js';

function planCard(plan, contact) {
  const cls = ['plan', plan.best ? 'best' : ''].filter(Boolean).join(' ');
  const card = el('div', { class: cls });

  if (plan.best) card.appendChild(el('div', { class: 'badge' }, 'Phổ biến'));

  card.appendChild(el('div', { class: 'planTitle' }, plan.label || ''));

  if (plan.promoPrice) {
    card.appendChild(el('div', { class: 'strike' }, plan.price));
    card.appendChild(el('div', { class: 'price' }, plan.promoPrice));
  } else {
    card.appendChild(el('div', { class: 'price' }, plan.price));
  }
  if (plan.unit) card.appendChild(el('div', { class: 'unit' }, plan.unit));

  if (Array.isArray(plan.bullets) && plan.bullets.length) {
    const ul = el('ul', { class: 'ul' });
    for (const b of plan.bullets) ul.appendChild(el('li', {}, b));
    card.appendChild(ul);
  }

  const href = contact?.telegram || contact?.zalo;
  if (href) {
    const msg = plan.ctaMsg || plan.msg || `Mình muốn đăng ký: ${plan.label}. Nhờ tư vấn giúp mình nhé!`;
    const cta = contact?.telegram
      ? `https://t.me/${(contact.telegram.split('t.me/')[1] || '').replace('/', '')}?text=${encodeURIComponent(msg)}`
      : `${contact.zalo}`;

    const btn = el('a', {
      class: 'btn primary',
      href: cta,
      target: '_blank',
      rel: 'noopener'
    }, 'Nhắn tư vấn');

    btn.addEventListener('click', () => trackClick({ label: `Plan/${plan.label}`, href: cta }));

    card.appendChild(el('div', { class: 'planActions' }, btn));
  }

  return card;
}

async function main() {
  const root = qs('#app');
  const slug = document.body.getAttribute('data-product');
  const [site, products] = await Promise.all([
    fetchJSON('/data/site.json'),
    fetchJSON('/data/products.json')
  ]);

  const product = products[slug];
  if (!product) throw new Error(`Unknown product slug: ${slug}`);

  document.title = `${product.pageTitle} | ${site.brand.name}`;

  root.appendChild(renderTopbar({ brand: site.brand, contact: site.contact, backHref: '/' }));

  root.appendChild(el('h1', { class: 'pageTitle' }, product.pageTitle));
  if (product.subtitle) root.appendChild(el('p', { class: 'pageSub' }, product.subtitle));

  if (Array.isArray(product.plans) && product.plans.length) {
    const grid = el('div', { class: 'planGrid' });
    for (const p of product.plans) grid.appendChild(planCard(p, site.contact));
    root.appendChild(grid);
  }

  if (Array.isArray(product.highlights) && product.highlights.length) {
    const section = el('div', { class: 'section' }, [
      el('div', { class: 'sectionTitle' }, 'Tính năng nổi bật')
    ]);
    const hl = el('div', { class: 'hl' });
    for (const h of product.highlights) {
      hl.appendChild(el('div', { class: 'hlItem' }, [
        el('div', { class: 'dot' }),
        el('div', { class: 'hlText' }, h)
      ]));
    }
    section.appendChild(hl);
    root.appendChild(section);
  }

  root.appendChild(renderFooter());
}

main().catch((e) => {
  console.error(e);
  const root = document.getElementById('app');
  root.textContent = 'Lỗi tải dữ liệu. Vui lòng thử lại.';
});
