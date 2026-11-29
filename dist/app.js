const select = selector => document.querySelector(selector);
const money = value => new Intl.NumberFormat('vi-VN', {style:'currency', currency:'VND'}).format(value);
const dialog = select('#cart-dialog');
const cartContent = select('#cart-content');
let notificationTimer;
let cartBusy = false;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[char]);
}

function notify(message) {
  const status = select(dialog.open ? '#cart-status' : '#status');
  status.textContent = message;
  status.hidden = false;
  clearTimeout(notificationTimer);
  notificationTimer = setTimeout(() => { status.hidden = true; }, 3500);
}

function updateCount() {
  select('#cart-count').textContent = passio.cart().reduce((count, item) => count + item.quantity, 0);
}

function renderMenu() {
  const items = passio.products();
  const filters = select('#filters');
  const search = select('#search');
  const categories = ['Tất cả', ...new Set(items.map(item => item.category))];
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
  let category = categories[0];

  function updateMenu() {
    for (const button of filters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.textContent === category));
    }
    const term = normalize(search.value.trim());
    const visible = items.filter(item => (category === categories[0] || item.category === category)
      && normalize(item.name + ' ' + item.category).includes(term));
    const message = select('#menu-status');
    message.textContent = visible.length ? `${visible.length} món` : 'Không tìm thấy món phù hợp.';
    message.classList.toggle('visually-hidden', visible.length > 0);
    select('#products').innerHTML = visible.map(item => {
      const href = 'detail.html?id=' + encodeURIComponent(item.id);
      return `<article class="product"><a href="${href}" aria-label="Xem ${escapeHtml(item.name)}">
        <img loading="lazy" src="images/${escapeHtml(item.image)}.jpg" alt="">
      </a><div class="product-body"><span class="category">${escapeHtml(item.category)}</span>
      <h3><a href="${href}">${escapeHtml(item.name)}</a></h3>
      <p>${escapeHtml(item.description)}</p>
      <div class="product-bottom"><strong>Từ ${money(item.price)}</strong><a class="button" href="${href}">Chọn món</a></div>
      </div></article>`;
    }).join('');
  }

  for (const name of categories) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'outline';
    button.textContent = name;
    button.addEventListener('click', () => { category = name; updateMenu(); });
    filters.append(button);
  }
  search.addEventListener('input', updateMenu);
  updateMenu();
}

function renderDetail() {
  const item = passio.product(new URLSearchParams(location.search).get('id') || 'bac-xiu');
  const detail = select('#detail');
  if (!item) {
    detail.innerHTML = '<h1>Không tìm thấy món</h1><p>Quay lại thực đơn để chọn món khác.</p>';
    return;
  }
  document.title = item.name + ' | Passio Coffee';
  detail.innerHTML = `<article class="detail-card"><img src="images/${escapeHtml(item.image)}.jpg" alt="Ảnh minh họa nhóm ${escapeHtml(item.category)}">
    <div class="detail-copy"><p class="eyebrow">${escapeHtml(item.category)}</p>
    <h1>${escapeHtml(item.name)}</h1><p>${escapeHtml(item.description)}</p>
    <form id="add-form"><label>Kích cỡ
    <select name="size">${['S','M','L'].map(size => `<option value="${size}">${size} · ${money(passio.price(item,size))}</option>`).join('')}</select>
    </label><button class="button" type="submit">Thêm vào giỏ</button></form></div></article>`;
  select('#add-form').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      await passio.add(item.id, form.elements.size.value);
      updateCount();
      if (dialog.open) renderCart();
      notify('Đã thêm ' + item.name + ' vào giỏ.');
    } catch {
      notify('Không lưu được giỏ hàng. Vui lòng thử lại.');
    } finally {
      button.disabled = false;
    }
  });
}

function renderCart() {
  const items = passio.cart();
  const amount = passio.total(items);
  const orders = passio.orders();
  const previousForm = select('#checkout');
  const customer = previousForm?.elements.customer.value || '';
  const method = previousForm?.elements.method.value || 'Mang đi';
  const payment = previousForm?.elements.payment.value || 'cash';
  const historyOpen = select('#history')?.open;
  const rows = items.map(item => {
    const key = `data-id="${escapeHtml(item.id)}" data-size="${escapeHtml(item.size)}"`;
    return `<li class="cart-row"><div><strong>${escapeHtml(item.name)}</strong>
      <small>Cỡ ${item.size} · ${money(passio.price(item,item.size))}</small></div>
      <div class="quantity"><button type="button" data-action="minus" ${key} aria-label="Giảm số lượng ${escapeHtml(item.name)}">−</button>
      <span>${item.quantity}</span><button type="button" data-action="plus" ${key} aria-label="Tăng số lượng ${escapeHtml(item.name)}">+</button>
      <button type="button" data-action="remove" ${key} aria-label="Xóa ${escapeHtml(item.name)}">Xóa</button></div></li>`;
  }).join('');
  const history = orders.map(order => {
    const names = JSON.parse(order.items).map(item => `${item.quantity} × ${item.name} (${item.size})`).join(', ');
    return `<li><strong>#${order.id} · ${money(order.total)}</strong>
      <p>${escapeHtml(order.customer)} · ${escapeHtml(order.method)}</p><p>${escapeHtml(names)}</p>
      ${order.payment ? `<p>Thanh toán (mô phỏng) · ${escapeHtml(passio.payments[order.payment] || order.payment)}</p>` : ''}</li>`;
  }).join('');
  cartContent.innerHTML = `${items.length ? `<ul class="cart-list">${rows}</ul>
    <p class="total">Tổng cộng · ${money(amount)}</p>
    <form class="checkout" id="checkout"><label>Tên người đặt<input name="customer" maxlength="60" required></label>
    <label>Hình thức<select name="method"><option>Mang đi</option><option>Dùng tại quán</option></select></label>
    <label>Phương thức thanh toán<select name="payment">
    ${Object.entries(passio.payments).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}
    </select></label>
    <div id="payment-preview" class="payment-preview"></div>
    <button class="button" type="submit">Xác nhận thanh toán</button></form>` : '<p>Giỏ hàng đang trống.</p>'}
    <p id="cart-status" role="status" hidden></p>
    <details id="history" ${historyOpen ? 'open' : ''}><summary>Lịch sử đơn thử (${orders.length})</summary>
    ${orders.length ? `<ul class="order-list">${history}</ul>` : '<p>Chưa có đơn thử.</p>'}</details>`;
  const form = select('#checkout');
  if (form) {
    form.elements.customer.value = customer;
    form.elements.method.value = method;
    form.elements.payment.value = payment;
    form.dataset.amount = amount;
    const preview = select('#payment-preview');
    function updatePaymentPreview() {
      const option = form.elements.payment.value;
      preview.replaceChildren();
      const text = document.createElement('p');
      text.textContent = option === 'cash'
        ? 'Chọn xác nhận để lưu đơn thử và phương thức trả tại quầy.'
        : `${passio.payments[option]} · ${money(amount)} · Mã QR chỉ chứa dữ liệu thử, không chuyển tiền.`;
      preview.append(text);
      if (option === 'cash') return;
      const code = qrcode(0, 'M');
      code.addData(`PASSIO DEMO | ${option.toUpperCase()} | ${amount} VND`);
      code.make();
      const image = document.createElement('img');
      image.src = code.createDataURL(4, 16);
      image.alt = `Mã QR mô phỏng cho ${passio.payments[option]}`;
      preview.append(image);
    }
    form.elements.payment.addEventListener('change', updatePaymentPreview);
    updatePaymentPreview();
  }
}

cartContent.addEventListener('click', async event => {
  const button = event.target.closest('[data-action]');
  if (!button || cartBusy) return;
  const { id, size, action } = button.dataset;
  cartBusy = true;
  try {
    if (action === 'remove') await passio.remove(id, size);
    else await passio.changeQuantity(id, size, action === 'plus' ? 1 : -1);
    updateCount();
    renderCart();
    const next = [...cartContent.querySelectorAll('[data-action]')].find(node =>
      node.dataset.id === id && node.dataset.size === size && node.dataset.action === action);
    (next || dialog.querySelector('.ghost')).focus();
    notify('Đã cập nhật giỏ hàng.');
  } catch {
    notify('Không lưu được thay đổi. Vui lòng thử lại.');
  } finally {
    cartBusy = false;
  }
});

cartContent.addEventListener('submit', async event => {
  event.preventDefault();
  if (cartBusy) return;
  const { customer, method, payment } = event.target.elements;
  cartBusy = true;
  try {
    const id = await passio.checkout(customer.value, method.value, payment.value, Number(event.target.dataset.amount));
    updateCount();
    renderCart();
    select('#history').open = true;
    select('#history summary').focus();
    notify('Đã lưu đơn thử #' + id + '.');
  } catch (error) {
    updateCount();
    renderCart();
    notify(error.message || 'Không tạo được đơn thử.');
  } finally {
    cartBusy = false;
  }
});

const toggle = select('#cart-toggle');
toggle.disabled = true;
passio.init().then(() => {
  if (document.body.dataset.page === 'home') renderMenu();
  if (document.body.dataset.page === 'detail') renderDetail();
  updateCount();
  toggle.disabled = false;
  toggle.addEventListener('click', () => {
    passio.refresh();
    updateCount();
    renderCart();
    dialog.showModal();
  });
  window.addEventListener('storage', event => {
    if (event.key !== passio.storageKey) return;
    passio.refresh();
    updateCount();
    if (dialog.open) renderCart();
  });
}).catch(error => {
  console.error(error);
  const message = 'Không mở được cơ sở dữ liệu. Hãy tải lại trang và kiểm tra quyền lưu trữ của trình duyệt.';
  const target = select('#menu-status') || select('#detail');
  if (target) target.textContent = message;
  else notify(message);
});

