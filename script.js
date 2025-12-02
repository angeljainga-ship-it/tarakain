let cart = [];
const currency = (v) => 'PHP ' + Number(v).toFixed(0);

document.addEventListener('DOMContentLoaded', () => {
  updateCartUI();
});

function toggleMobileMenu(){
  const m = document.getElementById('mobileMenu');
  m.style.display = (m.style.display === 'none' || m.style.display === '') ? 'block' : 'none';
}

function filterTara(cat, btnEl){
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  if(btnEl) btnEl.classList.add('active');

  document.querySelectorAll('#taraGrid .tara-item').forEach(item=>{
    if(cat === 'all' || item.dataset.category === cat) item.style.display = '';
    else item.style.display = 'none';
  });
}

function addToCartFromNode(button){
  const tara = button.closest('.tara-item');
  const name = tara.dataset.name;
  const price = Number(tara.dataset.price);
  const img = tara.dataset.img;
  const qtyInput = tara.querySelector('.qty-input');
  let qty = parseInt(qtyInput.value) || 1;
  if(qty < 1) qty = 1;
  addToCart(name, price, qty, img);
}

function addToCart(name, unitPrice, qty=1, img=''){
  const found = cart.find(i=>i.name === name);
  if(found){
    found.qty += qty;
    found.subtotal = found.qty * found.unitPrice;
  } else {
    cart.push({ name, unitPrice: Number(unitPrice), qty: qty, img: img, subtotal: Number(unitPrice) * qty });
  }
  cart.forEach(i => i.subtotal = i.unitPrice * i.qty);

  updateCartUI();
  showToast(`${name} added (${qty} pcs)`);
}

function removeFromCart(name){
  cart = cart.filter(i=> i.name !== name);
  updateCartUI();
}

function updateCartUI(){
  const cartItems = document.getElementById('cartItems');
  const countBadge = document.getElementById('cartCount');
  const cartTotalEl = document.getElementById('cartTotal');
  const cartList = document.getElementById('cart-list');
  const totalEl = document.getElementById('total');

  cartItems.innerHTML = '';
  cartList.innerHTML = '';

  if(cart.length === 0){
    cartItems.innerHTML = '<p style="color:#999;text-align:center;padding:1.5rem">Your cart is empty.</p>';
    countBadge.style.opacity = '0';
    cartTotalEl.innerText = currency(0);
    totalEl.innerText = '0';
  } else {
    let total = 0; let count = 0;
    cart.forEach(item=>{
      total += item.subtotal;
      count += item.qty;

      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <div class="item-left">
          <img src="${item.img}" class="item-img" alt="">
          <div class="item-info">
            <h4>${item.name}</h4>
            <p>${currency(item.unitPrice)} x ${item.qty}</p>
          </div>
        </div>
        <button class="btn-remove" onclick="removeFromCart('${item.name.replace(/'/g,"\\'")}')"><i class="fa-solid fa-trash"></i></button>
      `;
      cartItems.appendChild(div);

      const li = document.createElement('li');
      li.innerHTML = `${item.name} - ${item.qty} pcs - ${currency(item.subtotal)} <button onclick="removeFromCart('${item.name.replace(/'/g,"\\'")}')" style="float:right;background:var(--accent);color:#fff;border:none;border-radius:6px;padding:4px 8px">Remove</button>`;
      cartList.appendChild(li);
    });

    cartTotalEl.innerText = currency(total);
    totalEl.innerText = total;
    countBadge.innerText = count;
    countBadge.style.opacity = '1';
  }
}

function toggleCart(){
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  if(sidebar.classList.contains('open')){
    sidebar.classList.remove('open'); overlay.classList.remove('active');
  } else {
    sidebar.classList.add('open'); overlay.classList.add('active');
  }
}

function showToast(msg){
  const t = document.getElementById('toast');
  document.getElementById('toastMsg').innerText = msg;
  t.classList.add('show');
  setTimeout(()=> t.classList.remove('show'), 2200);
}

function openCheckoutModal(){
  if(cart.length === 0){ alert('Your cart is empty.'); return; }

  const receiptDiv = document.getElementById('receiptDetails');
  receiptDiv.innerHTML = `
    <p style="font-weight:bold;text-align:center;color:var(--accent);margin-bottom:8px">Thank you for your order - TaraKain is preparing it!</p>
    <p><strong>Items</strong></p>
    <ul class="receipt-items" style="list-style:none;padding-left:0">
      ${cart.map(it => `<li><span>${it.name} (${it.qty} pcs)</span><span>${currency(it.subtotal)}</span></li>`).join('')}
    </ul>
    <div class="receipt-total">TOTAL: <span style="color:var(--accent)">${currency(cart.reduce((s,i)=>s+i.subtotal,0))}</span></div>

    <hr style="margin:12px 0;border:none;border-top:1px dashed #ddd">

    <p><strong>Your Details</strong></p>
    <div style="display:flex;gap:8px;flex-direction:column">
      <input id="rc-name" type="text" placeholder="Name" style="padding:8px;border-radius:6px;border:1px solid #ccc">
      <input id="rc-address" type="text" placeholder="Address" style="padding:8px;border-radius:6px;border:1px solid #ccc">
      <input id="rc-contact" type="text" placeholder="Contact Number" style="padding:8px;border-radius:6px;border:1px solid #ccc">
      <select id="rc-payment" style="padding:8px;border-radius:6px;border:1px solid #ccc">
        <option value="">Select Payment</option><option value="GCash">GCash</option><option value="Cash on Delivery">Cash on Delivery</option>
      </select>
    </div>
  `;
  document.getElementById('receiptModal').style.display = 'flex';
}

function closeReceipt(){ document.getElementById('receiptModal').style.display = 'none' }

function confirmOrder(){
  const name = document.getElementById('rc-name').value.trim();
  const addr = document.getElementById('rc-address').value.trim();
  const contact = document.getElementById('rc-contact').value.trim();
  const payment = document.getElementById('rc-payment').value;

  if(!name || !addr || !contact){ alert('Please fill your details.'); return; }
  if(!payment){ alert('Please select a payment method.'); return; }

  const btn = event?.target;
  if(btn) btn.disabled = true;
  showToast('Processing order...');

  setTimeout(()=>{
    cart = []; updateCartUI();
    closeReceipt();
    document.getElementById('cartSidebar').classList.remove('open');
    document.getElementById('cartOverlay').classList.remove('active');
    showToast('Order placed! Your food is on the way.');
    if(btn) btn.disabled = false;
  },1400);
}

document.addEventListener('keydown', (e)=>{
  if(e.key === 'Escape'){
    const modal = document.getElementById('receiptModal');
    if(modal.style.display === 'flex') closeReceipt();
    const sidebar = document.getElementById('cartSidebar');
    if(sidebar.classList.contains('open')) toggleCart();
  }
});

function toggleDarkMode(){ document.body.classList.toggle('dark-mode'); }

filterTara('all');




