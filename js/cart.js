// OTAKUYA Interactive Shopping Cart, Product Quick-View, Invisible Auto-Slider & VIP Membership
let cart = JSON.parse(localStorage.getItem('otakuya_cart')) || [];
let currentModalProduct = null;
let currentModalCard = null;

function formatRM(amount) {
    return 'RM ' + Number(amount).toLocaleString('en-MY', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function saveCart() {
    localStorage.setItem('otakuya_cart', JSON.stringify(cart));
    updateCartCount();
    renderCart();
}

function updateCartCount() {
    const countEl = document.getElementById('cart-count');
    if (countEl) {
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        countEl.textContent = totalItems;
    }
}

function addToCart(name, price, badgeText, qtyToAdd) {
    const qty = qtyToAdd || 1;
    const existing = cart.find(item => item.name === name);
    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({ name: name, price: parseFloat(price), badge: badgeText || 'In Stock', qty: qty });
    }
    saveCart();
    showToast(name + ' added to cart!');
}

function changeQty(index, delta) {
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    saveCart();
}

function removeItem(index) {
    cart.splice(index, 1);
    saveCart();
}

function toggleCart() {
    const modal = document.getElementById('cart-modal');
    if (modal) {
        modal.style.display = (modal.style.display === 'block') ? 'none' : 'block';
        renderCart();
    }
}

// =========================================================
// OTAKUYA Brand Membership: Sign In, Create Account & Points
// =========================================================
function getMembersDB() {
    return JSON.parse(localStorage.getItem('otakuya_members_db') || '{}');
}

function saveMembersDB(db) {
    localStorage.setItem('otakuya_members_db', JSON.stringify(db));
}

function isMemberLoggedIn() {
    return Boolean(localStorage.getItem('otakuyaMemberEmail'));
}

function getCurrentMember() {
    const email = localStorage.getItem('otakuyaMemberEmail');
    if (!email) return null;
    const db = getMembersDB();
    return db[email] || {
        name: localStorage.getItem('otakuyaMemberName') || 'Member',
        email: email,
        points: 100,
        birthday: ''
    };
}

function switchAuthTab(tab) {
    const signInTab = document.getElementById('tab-signin');
    const signUpTab = document.getElementById('tab-signup');
    const signInPane = document.getElementById('pane-signin');
    const signUpPane = document.getElementById('pane-signup');

    if (tab === 'signup') {
        signInTab.classList.remove('active');
        signUpTab.classList.add('active');
        signInPane.style.display = 'none';
        signUpPane.style.display = 'block';
    } else {
        signUpTab.classList.remove('active');
        signInTab.classList.add('active');
        signUpPane.style.display = 'none';
        signInPane.style.display = 'block';
    }
}
function closeLoginModal() {
    const modal = document.getElementById('login-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}
document.addEventListener('click', function (e) {
    const modal = document.getElementById('login-modal');
    if (modal && e.target === modal) {
        closeLoginModal();
    }
});

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        closeLoginModal();
    }
});

function openLoginModal(defaultTab) {
    let modal = document.getElementById('login-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'login-modal';
        modal.innerHTML = `
            <div class="login-modal-box">
                <button type="button" class="login-close-btn" onclick="closeLoginModal()" aria-label="Close">&times;</button>
                <div class="login-split-grid">
                    <!-- Left Brand Panel -->
                    <div class="login-brand-side">
                        <img src="images/logo.jfif" alt="OTAKUYA Logo" class="login-brand-logo" />
                        <span class="login-vip-pill">BRAND MEMBERSHIP</span>
                        <h3>Join OTAKUYA Membership.</h3>
                        <ul class="login-perks">
                            <li>Earn <strong>1 point</strong> for every RM1.00 spent</li>
                            <li>Get <strong>100 bonus points</strong> when you sign up</li>
                            <li>Enjoy exclusive <strong>birthday benefits</strong></li>
                        </ul>
                        <p class="login-brand-foot">Malaysia's Premier Gaming Store Since 2017</p>
                    </div>

                    <!-- Right Form Panel -->
                    <div class="login-form-side">
                        <div class="auth-tabs">
                            <button type="button" id="tab-signin" class="auth-tab active" onclick="switchAuthTab('signin')">Sign In</button>
                            <button type="button" id="tab-signup" class="auth-tab" onclick="switchAuthTab('signup')">Create Account</button>
                        </div>

                        <!-- Sign In Pane -->
                        <div id="pane-signin">
                            <p class="login-sub">Welcome back! Sign in to access your points and VIP member prices.</p>
                            <form action="#" onsubmit="loginMember(event)">
                                <div class="form-group">
                                    <label for="member-email">Email Address</label>
                                    <input type="text" id="member-email" placeholder="name@email.com" />
                                </div>
                                <div class="form-group">
                                    <label for="member-pass">Password</label>
                                    <input type="password" id="member-pass" placeholder="Enter your password" />
                                </div>
                                <button type="submit" class="shopee-btn login-submit-btn">Sign In</button>
                            </form>
                            <p class="login-note">New here? Click <strong>Create Account</strong> above to claim 100 bonus points.</p>
                        </div>

                        <!-- Create Account / Join Membership Pane -->
                        <div id="pane-signup" style="display:none;">
                            <p class="login-sub">Join free to get <strong>100 bonus points</strong> immediately and earn points on every order.</p>
                            <form action="#" onsubmit="registerMember(event)">
                                <div class="form-group">
                                    <label for="reg-name">Full Name</label>
                                    <input type="text" id="reg-name" placeholder="e.g. Alya Antasya" />
                                </div>
                                <div class="form-group">
                                    <label for="reg-email">Email Address</label>
                                    <input type="text" id="reg-email" placeholder="name@email.com" />
                                </div>
                                <div class="form-group">
                                    <label for="reg-pass">Create Password</label>
                                    <input type="password" id="reg-pass" placeholder="Minimum 6 characters" />
                                </div>
                                <div class="form-group">
                                    <label for="reg-bday">Birthday (For Birthday Benefits)</label>
                                    <input type="date" id="reg-bday" />
                                </div>
                                <button type="submit" class="shopee-btn login-submit-btn">Join Membership (+100 Pts)</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    switchAuthTab(defaultTab === 'signup' ? 'signup' : 'signin');
    modal.style.display = 'block';
}

function registerMember(event) {
    event.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim().toLowerCase();
    const pass = document.getElementById('reg-pass').value.trim();
    const bday = document.getElementById('reg-bday').value;

    if (!name || !email || !pass) {
        alert('Please fill in your Full Name, Email Address, and Password.');
        return;
    }
    if (email.indexOf('@') === -1) {
        alert('Please enter a valid email address.');
        return;
    }
    if (pass.length < 6) {
        alert('Password should be at least 6 characters long.');
        return;
    }

    const db = getMembersDB();
    if (db[email]) {
        alert('An account with this email already exists. Please Sign In instead.');
        switchAuthTab('signin');
        document.getElementById('member-email').value = email;
        return;
    }

    db[email] = {
        name: name,
        email: email,
        password: pass,
        birthday: bday,
        points: 100
    };
    saveMembersDB(db);

    localStorage.setItem('otakuyaMemberEmail', email);
    localStorage.setItem('otakuyaMemberName', name);

    closeLoginModal();
    checkMemberSession();
    showToast('Welcome, ' + name + '! You earned 100 bonus points.');
}

function loginMember(event) {
    event.preventDefault();
    const email = document.getElementById('member-email').value.trim().toLowerCase();
    const pass = document.getElementById('member-pass').value.trim();

    if (!email || !pass) {
        alert('Please enter both your Email Address and Password.');
        return;
    }
    if (email.indexOf('@') === -1) {
        alert('Please enter a valid email address.');
        return;
    }

    const db = getMembersDB();
    if (db[email]) {
        if (db[email].password && db[email].password !== pass) {
            alert('Incorrect password. Please try again.');
            return;
        }
        localStorage.setItem('otakuyaMemberEmail', email);
        localStorage.setItem('otakuyaMemberName', db[email].name);
    } else {
        // Fallback so demo users can still sign in cleanly
        const rawName = email.split('@')[0];
        const displayName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
        db[email] = { name: displayName, email: email, password: pass, birthday: '', points: 100 };
        saveMembersDB(db);
        localStorage.setItem('otakuyaMemberEmail', email);
        localStorage.setItem('otakuyaMemberName', displayName);
    }

    closeLoginModal();
    checkMemberSession();
    const member = getCurrentMember();
    showToast('Welcome back, ' + member.name + '! (' + member.points + ' pts)');
}

function logoutMember() {
    localStorage.removeItem('otakuyaMemberEmail');
    localStorage.removeItem('otakuyaMemberName');
    checkMemberSession();
    showToast('Logged out of OTAKUYA Membership.');
}

function checkMemberSession() {
    const member = getCurrentMember();
    const loginBtn = document.getElementById('login-nav-btn');
    const logoutBtn = document.getElementById('logout-nav-btn');
    const welcomeBadge = document.getElementById('member-welcome');
    const loggedIn = Boolean(member);

    if (loginBtn && logoutBtn && welcomeBadge) {
        if (loggedIn) {
            loginBtn.style.display = 'none';
            welcomeBadge.style.display = 'inline-block';
            welcomeBadge.textContent = member.name + ' \u2022 ' + member.points + ' pts';
            logoutBtn.style.display = 'inline-block';
        } else {
            loginBtn.style.display = 'inline-block';
            welcomeBadge.style.display = 'none';
            logoutBtn.style.display = 'none';
        }
    }

    applyVipPricingToAllCards(loggedIn);
}

// Works automatically on EVERY page (index.html, console.html, games.html, accessories.html, etc.)
function applyVipPricingToAllCards(loggedIn) {
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        const priceEl = card.querySelector('.price');
        if (!priceEl) return;

        // If card has a variant dropdown, sync reg price from the selected option
        const sel = card.querySelector('select.variant-select');
        if (sel && sel.options[sel.selectedIndex]) {
            const optSale = parseFloat(sel.options[sel.selectedIndex].getAttribute('data-sale'));
            if (!isNaN(optSale)) {
                card.setAttribute('data-reg', optSale.toFixed(2));
            }
        } else if (!card.getAttribute('data-reg')) {
            const clone = priceEl.cloneNode(true);
            const oldSpan = clone.querySelector('.old-price');
            if (oldSpan) oldSpan.remove();
            const parsed = parseFloat(clone.innerText.replace(/[^0-9.]/g, '')) || 0;
            card.setAttribute('data-reg', parsed.toFixed(2));
        }

        const regPrice = parseFloat(card.getAttribute('data-reg'));
        const vipPrice = card.getAttribute('data-vip')
            ? parseFloat(card.getAttribute('data-vip'))
            : Math.round(regPrice * 0.90 * 100) / 100;

        let statusEl = card.querySelector('.vip-status-area');
        if (!statusEl) {
            statusEl = document.createElement('div');
            statusEl.className = 'vip-status-area';
            priceEl.parentNode.insertBefore(statusEl, priceEl.nextSibling);
        }

        if (loggedIn) {
            const saved = (regPrice - vipPrice).toFixed(2);
            priceEl.innerHTML = '<span class="old-price">' + formatRM(regPrice) + '</span> <span class="vip-price-text">' + formatRM(vipPrice) + '</span>';
            statusEl.innerHTML = '<span class="vip-active-tag">VIP Member Sale (Save RM ' + saved + ')</span>';
        } else {
            priceEl.innerHTML = formatRM(regPrice);
            statusEl.innerHTML = '<span class="vip-hint" onclick="openLoginModal()">VIP Price: ' + formatRM(vipPrice) + ' (Log in)</span>';
        }
    });
}

function addProductToCart(btn) {
    const card = btn.closest('.card');
    const titleEl = card.querySelector('h3');
    const name = card.getAttribute('data-name') || (titleEl ? titleEl.innerText.replace(/^Mall\s*/i, '').trim() : 'OTAKUYA Item');
    const regPrice = parseFloat(card.getAttribute('data-reg')) || 0;
    const vipPrice = card.getAttribute('data-vip')
        ? parseFloat(card.getAttribute('data-vip'))
        : Math.round(regPrice * 0.90 * 100) / 100;
    const tag = card.getAttribute('data-tag') || 'In Stock';

    if (isMemberLoggedIn()) {
        addToCart(name + ' [VIP Member Sale]', vipPrice, 'VIP Deal');
    } else {
        addToCart(name, regPrice, tag);
    }
}

// =========================================================
// Product Quick-View Modal (WITH Synced Variant Dropdown!)
// =========================================================
function openProductModal(name, price, imgSrc, badgeText, descText, cardEl) {
    let modal = document.getElementById('product-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'product-modal';
        modal.innerHTML = `
            <div class="product-modal-content">
                <span class="close-cart" onclick="closeProductModal()">&times;</span>
                <div class="product-modal-grid">
                    <div class="product-modal-img-box">
                        <img id="pm-img" src="" alt="Product Preview" />
                    </div>
                    <div>
                        <span id="pm-badge" class="badge in-stock">In Stock</span>
                        <h2 id="pm-title" style="font-size:22px; color:var(--text-main); margin:6px 0;"></h2>
                        <p id="pm-price" style="font-size:22px; font-weight:800; color:var(--accent-primary); margin:8px 0;"></p>
                        <p id="pm-desc" style="font-size:14px; color:var(--text-muted); line-height:1.65; margin-bottom:12px;"></p>
                        <div id="pm-variant-wrap" class="form-group" style="display:none; margin-bottom:12px;">
                            <label for="pm-variant-select">Select Edition / Option:</label>
                            <select id="pm-variant-select" class="variant-select"></select>
                        </div>
                        <div style="font-size:12px; font-weight:700; color:var(--text-subtle); text-transform:uppercase;">Eligible Payment &amp; Installment Options:</div>
                        <div class="payment-pills">
                            <span class="pay-pill pay-shopee">ShopeePay / SPayLater</span>
                            <span class="pay-pill pay-atome">Atome 0% x 3 Months</span>
                            <span class="pay-pill pay-grab">GrabPay / PayLater</span>
                            <span class="pay-pill">FPX &amp; Cards</span>
                        </div>
                        <div class="form-group" style="max-width:160px;">
                            <label for="pm-qty">Quantity:</label>
                            <select id="pm-qty">
                                <option value="1">1 Unit</option>
                                <option value="2">2 Units</option>
                                <option value="3">3 Units</option>
                                <option value="4">4 Units</option>
                                <option value="5">5 Units</option>
                            </select>
                        </div>
                        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:15px;">
                            <button type="button" class="shopee-btn" onclick="addModalProductToCart()">Add to Cart</button>
                            <a href="https://shopee.com.my/otakuya?entryPoint=ShopBySearch&amp;searchKeyword=otakuya" target="_blank" class="btn">Buy on Official Shopee Mall &#8599;</a>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    currentModalCard = cardEl || null;
    const loggedIn = isMemberLoggedIn();
    const baseName = name;
    const finalBadge = loggedIn ? 'VIP Deal' : (badgeText || 'In Stock');

    document.getElementById('pm-img').src = imgSrc;
    document.getElementById('pm-badge').textContent = finalBadge;
    document.getElementById('pm-desc').textContent = descText || 'Official Malaysian set with full manufacturer warranty, triple-layer bubble wrap shipping protection, and instant dispatch from Kuala Lumpur.';
    document.getElementById('pm-qty').value = '1';

    // Sync variant dropdown from the clicked card into the modal
    const variantWrap = document.getElementById('pm-variant-wrap');
    const modalSelect = document.getElementById('pm-variant-select');
    const cardSelect = cardEl ? cardEl.querySelector('select.variant-select') : null;

    if (cardSelect && variantWrap && modalSelect) {
        modalSelect.innerHTML = cardSelect.innerHTML;
        modalSelect.selectedIndex = cardSelect.selectedIndex;
        variantWrap.style.display = 'block';

        const updateFromModalOption = function () {
            const opt = modalSelect.options[modalSelect.selectedIndex];
            // Keep the card dropdown outside in sync
            cardSelect.selectedIndex = modalSelect.selectedIndex;
            if (typeof cardSelect.onchange === 'function') {
                cardSelect.onchange();
            }

            const optSale = parseFloat(opt.getAttribute('data-sale')) || 0;
            const optLabel = opt.getAttribute('data-label') || opt.text;
            const activeOptPrice = loggedIn ? Math.round(optSale * 0.90 * 100) / 100 : optSale;
            const finalTitle = loggedIn
                ? baseName + ' - ' + optLabel + ' [VIP Member Sale]'
                : baseName + ' - ' + optLabel;

            if (currentModalCard) {
                currentModalCard.setAttribute('data-reg', optSale.toFixed(2));
            }
            currentModalProduct = {
                name: finalTitle,
                price: activeOptPrice,
                badge: finalBadge,
                disabled: opt.disabled
            };
            document.getElementById('pm-title').textContent = finalTitle;
            document.getElementById('pm-price').textContent = opt.disabled
                ? 'OUT OF STOCK'
                : formatRM(activeOptPrice);
        };

        modalSelect.onchange = updateFromModalOption;
        updateFromModalOption();
    } else {
        if (variantWrap) variantWrap.style.display = 'none';
        const finalName = loggedIn ? baseName + ' [VIP Member Sale]' : baseName;
        currentModalProduct = { name: finalName, price: price, badge: finalBadge, disabled: false };
        document.getElementById('pm-title').textContent = finalName;
        document.getElementById('pm-price').textContent = formatRM(price);
    }

    modal.style.display = 'block';
}

function closeProductModal() {
    const modal = document.getElementById('product-modal');
    if (modal) modal.style.display = 'none';
}

function addModalProductToCart() {
    if (!currentModalProduct) return;
    if (currentModalProduct.disabled) {
        alert('Sorry, this edition is currently Out of Stock.');
        return;
    }
    const qty = parseInt(document.getElementById('pm-qty').value, 10) || 1;
    addToCart(currentModalProduct.name, currentModalProduct.price, currentModalProduct.badge, qty);
    closeProductModal();
}

// Automatically make every product card clickable for Quick-View (respecting VIP prices & selected variants!)
function attachCardQuickView() {
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        const titleEl = card.querySelector('h3');
        const priceEl = card.querySelector('.price');
        const imgEl = card.querySelector('img');
        if (!titleEl || !priceEl || !imgEl) return;

        const badgeEl = card.querySelector('.badge');
        const badgeText = badgeEl ? badgeEl.innerText.trim() : 'In Stock';
        const pDescEl = card.querySelector('p:not(.price)');
        const descText = pDescEl ? pDescEl.innerText.trim() : 'Official authentic product backed by Malaysian warranty and nationwide insured shipping.';
        const imgSrc = imgEl.getAttribute('src');

        card.addEventListener('click', function(e) {
            if (
                e.target.tagName === 'BUTTON' ||
                e.target.tagName === 'A' ||
                e.target.tagName === 'SELECT' ||
                e.target.tagName === 'OPTION' ||
                e.target.classList.contains('vip-hint')
            ) return;

            const name = card.getAttribute('data-name') || titleEl.innerText.replace(/^Mall\s*/i, '').trim();

            // Always read the currently selected variant price if a dropdown exists
            let regPrice = parseFloat(card.getAttribute('data-reg')) || 0;
            const sel = card.querySelector('select.variant-select');
            if (sel && sel.options[sel.selectedIndex]) {
                const optSale = parseFloat(sel.options[sel.selectedIndex].getAttribute('data-sale'));
                if (!isNaN(optSale)) regPrice = optSale;
            }

            const vipPrice = card.getAttribute('data-vip')
                ? parseFloat(card.getAttribute('data-vip'))
                : Math.round(regPrice * 0.90 * 100) / 100;
            const activePrice = isMemberLoggedIn() ? vipPrice : regPrice;

            openProductModal(name, activePrice, imgSrc, badgeText, descText, card);
        });
    });
}

function showToast(msg) {
    let toast = document.getElementById('cart-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'cart-toast';
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.className = 'show';
    setTimeout(() => { toast.className = toast.className.replace('show', ''); }, 2500);
}

let redeemPointsChecked = false;

function toggleRedeemPoints(checked) {
    redeemPointsChecked = checked;
    renderCart();
}

function getPointsDiscount(subtotal, memberPoints) {
    if (!redeemPointsChecked || !memberPoints || memberPoints < 100) {
        return { usedPts: 0, discountRM: 0 };
    }
    // 100 points = RM 1.00 off (cannot exceed subtotal)
    const maxPtsBySubtotal = Math.floor(subtotal) * 100;
    const usablePts = Math.floor(Math.min(memberPoints, maxPtsBySubtotal) / 100) * 100;
    return {
        usedPts: usablePts,
        discountRM: usablePts / 100
    };
}

function renderCart() {
    const itemsContainer = document.getElementById('cart-items');
    const summaryEl = document.getElementById('cart-summary');
    const regionSelect = document.getElementById('shipping-region');
    if (!itemsContainer) return;

    if (cart.length === 0) {
        redeemPointsChecked = false;
        itemsContainer.innerHTML = '<p style="color:var(--text-muted); text-align:center; padding:20px;">Your cart is empty. Click any product to inspect details and add items!</p>';
        if (summaryEl) summaryEl.innerHTML = '';
        return;
    }

    let subtotal = 0;
    let html = '<table class="data-table"><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th><th>Action</th></tr>';
    cart.forEach((item, index) => {
        const lineTotal = item.price * item.qty;
        subtotal += lineTotal;
        html += `<tr>
            <td><strong>${item.name}</strong><br/><small style="color:var(--accent-primary);">${item.badge}</small></td>
            <td>RM ${item.price.toFixed(2)}</td>
            <td>
                <button type="button" class="qty-btn" onclick="changeQty(${index}, -1)">-</button>
                <span style="margin:0 8px;">${item.qty}</span>
                <button type="button" class="qty-btn" onclick="changeQty(${index}, 1)">+</button>
            </td>
            <td>RM ${lineTotal.toFixed(2)}</td>
            <td><button type="button" class="remove-btn" onclick="removeItem(${index})">Remove</button></td>
        </tr>`;
    });
    html += '</table>';
    itemsContainer.innerHTML = html;

    const region = regionSelect ? regionSelect.value : 'peninsular';
    let shipping = 0;
    if (region === 'peninsular') {
        shipping = subtotal >= 150 ? 0 : 8;
    } else if (region === 'instant') {
        shipping = 12;
    } else {
        shipping = 18;
    }

    const member = getCurrentMember();
    const memberPoints = member ? (member.points || 0) : 0;
    const { usedPts, discountRM } = getPointsDiscount(subtotal, memberPoints);
    const grandTotal = Math.max(0, subtotal - discountRM) + shipping;

    const regionLabel = region === 'peninsular'
        ? 'Peninsular Malaysia'
        : (region === 'instant' ? 'Instant Delivery (11:00 AM - 6:00 PM)' : 'Sabah & Sarawak');

    let pointsHTML = '';
    if (member) {
        if (memberPoints >= 100) {
            const maxPreview = Math.floor(Math.min(memberPoints, Math.floor(subtotal) * 100) / 100) * 100;
            pointsHTML = `
                <div style="margin:10px 0; padding:10px; border-radius:8px; border:1px dashed var(--accent-primary); background:var(--bg-body, rgba(0,0,0,0.03));">
                    <label style="cursor:pointer; display:flex; align-items:center; gap:8px; font-size:13.5px;">
                        <input type="checkbox" ${redeemPointsChecked ? 'checked' : ''} onchange="toggleRedeemPoints(this.checked)" />
                        <span>Redeem <strong>${maxPreview} pts</strong> for <strong>RM ${(maxPreview / 100).toFixed(2)} off</strong> (Available: ${memberPoints} pts)</span>
                    </label>
                </div>
            `;
        } else {
            pointsHTML = `<p style="font-size:12.5px; color:var(--text-muted); margin-top:6px;">Member Points: <strong>${memberPoints} pts</strong> (Need at least 100 pts to redeem)</p>`;
        }
    }

    if (summaryEl) {
        summaryEl.innerHTML = `
            <p>Subtotal: <strong>RM ${subtotal.toFixed(2)}</strong></p>
            ${discountRM > 0 ? `<p style="color:#16a34a;">Points Redeemed (-${usedPts} pts): <strong>-RM ${discountRM.toFixed(2)}</strong></p>` : ''}
            <p>Shipping (${regionLabel}): <strong>${shipping === 0 ? 'FREE' : 'RM ' + shipping.toFixed(2)}</strong></p>
            ${pointsHTML}
            <p style="font-size:20px; color:var(--accent-primary); margin-top:8px;">Grand Total: <strong>RM ${grandTotal.toFixed(2)}</strong></p>
        `;
    }
}

function submitOrder(event) {
    event.preventDefault();
    if (cart.length === 0) {
        alert('Your cart is empty! Please add at least one product before checking out.');
        return;
    }
    const name = document.getElementById('cust-name').value.trim();
    const phone = document.getElementById('cust-phone').value.trim();
    const address = document.getElementById('cust-address').value.trim();
    const payment = document.getElementById('cust-payment').value;

    if (!name || !phone || !address) {
        alert('Please fill in your Name, WhatsApp/Phone Number, and Delivery Address.');
        return;
    }

    const orderSubtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const activeEmail = localStorage.getItem('otakuyaMemberEmail');
    let earnedPts = 0;
    let usedPts = 0;
    let discountRM = 0;

    if (activeEmail) {
        const db = getMembersDB();
        if (db[activeEmail]) {
            const currentPts = db[activeEmail].points || 0;
            const discountInfo = getPointsDiscount(orderSubtotal, currentPts);
            usedPts = discountInfo.usedPts;
            discountRM = discountInfo.discountRM;

            // Award 1 point per RM1.00 spent after points discount
            earnedPts = Math.floor(Math.max(0, orderSubtotal - discountRM));
            db[activeEmail].points = Math.max(0, currentPts - usedPts) + earnedPts;
            saveMembersDB(db);
            checkMemberSession();
        }
    }

    const orderId = 'OTK-2026-' + Math.floor(1000 + Math.random() * 9000);
    const totalText = document.getElementById('cart-summary').innerText;

    let ptsSummaryLine = '';
    if (activeEmail) {
        ptsSummaryLine = `<p style="margin-top:6px; font-size:13px;">`;
        if (usedPts > 0) ptsSummaryLine += `Points Redeemed: <strong>-${usedPts} pts (-RM ${discountRM.toFixed(2)})</strong> | `;
        ptsSummaryLine += `Points Earned: <strong>+${earnedPts} pts</strong></p>`;
    }

    document.getElementById('checkout-section').innerHTML = `
        <div style="background:#16a34a; color:#fff; padding:22px; border-radius:10px; text-align:center;">
            <h3>Order Confirmed! Reference: ${orderId}</h3>
            <p style="margin-top:10px;">Thank you, <strong>${name}</strong>! Your order has been recorded.</p>
            <p>Payment Method: <strong>${payment}</strong> | Contact: <strong>${phone}</strong></p>
            ${ptsSummaryLine}
            <p style="margin-top:8px; font-size:13px;">${totalText.replace(/\n/g, ' | ')}</p>
            <button type="button" class="btn" style="margin-top:15px;" onclick="location.reload()">Continue Shopping</button>
        </div>
    `;

    redeemPointsChecked = false;
    cart = [];
    saveCart();
}

// Invisible Full-Bleed Auto-Sliding Banner (images/1.png to images/6.png)
let currentSlideIndex = 1;

function initInvisibleBannerSlider() {
    const imgEl = document.getElementById('banner-slide-img');
    if (!imgEl) return;

    setInterval(() => {
        currentSlideIndex = (currentSlideIndex >= 6) ? 1 : currentSlideIndex + 1;
        imgEl.style.opacity = '0.2';
        setTimeout(() => {
            imgEl.src = 'images/' + currentSlideIndex + '.png';
            imgEl.style.opacity = '1';
        }, 250);
    }, 3800);
}

/* ==========================================================================
   DARK MODE BY DEFAULT — OPTIONAL LIGHT MODE TOGGLE (AUTO-INJECTED)
   ========================================================================== */
function toggleThemeMode() {
    var body = document.body;
    var isLight = body.classList.toggle('light-mode');
    localStorage.setItem('otakuyaTheme', isLight ? 'light' : 'dark');
    updateThemeButtonText(isLight);
}

function updateThemeButtonText(isLight) {
    var btn = document.getElementById('theme-toggle-btn');
    if (btn) {
        btn.innerHTML = isLight ? '&#9790; Dark' : '&#9728; Light';
    }
}

function initThemeSwitcher() {
    var savedTheme = localStorage.getItem('otakuyaTheme');
    var isLight = (savedTheme === 'light');
    if (isLight) {
        document.body.classList.add('light-mode');
    }

    var topRight = document.querySelector('.top-right-actions');
    if (topRight && !document.getElementById('theme-toggle-btn')) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'theme-toggle-btn';
        btn.className = 'theme-toggle-btn';
        btn.onclick = toggleThemeMode;
        topRight.insertBefore(btn, topRight.firstChild);
        updateThemeButtonText(isLight);
    }
}

if (window.addEventListener) {
    window.addEventListener('DOMContentLoaded', initThemeSwitcher, false);
} else if (window.attachEvent) {
    window.attachEvent('onload', initThemeSwitcher);
}

window.onload = function() {
    updateCartCount();
    initInvisibleBannerSlider();
    checkMemberSession();
    attachCardQuickView();
};

/* ==========================================================================
   AUTO-INJECT SCROLLABLE GALLERY INSIDE PRODUCT QUICK-VIEW MODAL
   ========================================================================== */
var modalGalleryImages = [];
var modalGalleryIndex = 0;

function showModalGalleryImage(index) {
    if (!modalGalleryImages.length) return;
    if (index < 0) index = modalGalleryImages.length - 1;
    if (index >= modalGalleryImages.length) index = 0;
    modalGalleryIndex = index;

    var imgBox = document.querySelector('#product-modal .product-modal-img-box');
    if (!imgBox) return;
    var mainImg = imgBox.querySelector('img');
    if (mainImg) {
        mainImg.src = modalGalleryImages[modalGalleryIndex];
    }

    var thumbs = imgBox.querySelectorAll('.modal-thumb-strip img');
    for (var i = 0; i < thumbs.length; i++) {
        if (i === modalGalleryIndex) {
            thumbs[i].classList.add('active-thumb');
            if (thumbs[i].scrollIntoView) {
                thumbs[i].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
        } else {
            thumbs[i].classList.remove('active-thumb');
        }
    }
}

function attachModalGallery(cardEl) {
    var imgBox = document.querySelector('#product-modal .product-modal-img-box');
    if (!imgBox) return;

    var oldStrip = imgBox.querySelector('.modal-thumb-strip');
    if (oldStrip) oldStrip.parentNode.removeChild(oldStrip);
    var oldArrows = imgBox.querySelectorAll('.modal-nav-arrow');
    for (var a = 0; a < oldArrows.length; a++) {
        oldArrows[a].parentNode.removeChild(oldArrows[a]);
    }

    var cardThumbs = cardEl ? cardEl.querySelectorAll('.thumb-row img') : [];
    modalGalleryImages = [];
    for (var i = 0; i < cardThumbs.length; i++) {
        modalGalleryImages.push(cardThumbs[i].getAttribute('src'));
    }

    if (modalGalleryImages.length <= 1) return;

    imgBox.classList.add('modal-gallery-wrap');

    var prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'modal-nav-arrow modal-nav-prev';
    prevBtn.innerHTML = '&#8249;';
    prevBtn.onclick = function (e) {
        e.stopPropagation();
        showModalGalleryImage(modalGalleryIndex - 1);
    };

    var nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'modal-nav-arrow modal-nav-next';
    nextBtn.innerHTML = '&#8250;';
    nextBtn.onclick = function (e) {
        e.stopPropagation();
        showModalGalleryImage(modalGalleryIndex + 1);
    };

    var strip = document.createElement('div');
    strip.className = 'modal-thumb-strip';

    for (var j = 0; j < modalGalleryImages.length; j++) {
        (function (idx) {
            var t = document.createElement('img');
            t.src = modalGalleryImages[idx];
            t.alt = 'Preview ' + (idx + 1);
            if (idx === 0) t.className = 'active-thumb';
            t.onclick = function (e) {
                e.stopPropagation();
                showModalGalleryImage(idx);
            };
            strip.appendChild(t);
        })(j);
    }

    imgBox.appendChild(prevBtn);
    imgBox.appendChild(nextBtn);
    imgBox.appendChild(strip);

    var currentMain = imgBox.querySelector('img');
    var startIdx = 0;
    if (currentMain) {
        var curSrc = currentMain.getAttribute('src');
        for (var k = 0; k < modalGalleryImages.length; k++) {
            if (modalGalleryImages[k] === curSrc) {
                startIdx = k;
                break;
            }
        }
    }
    showModalGalleryImage(startIdx);
}

if (document.addEventListener) {
    document.addEventListener('click', function (e) {
        var card = e.target.closest ? e.target.closest('.card') : null;
        if (card) {
            setTimeout(function () {
                attachModalGallery(card);
            }, 30);
        }
    }, true);
}

/* ==========================================================================
   FILTER CONSOLE.HTML BY BRAND (?brand=switch | ?brand=ps5 | ?brand=xbox)
   ========================================================================== */
function filterConsolesByBrand() {
    if (window.location.pathname.indexOf('console.html') === -1) return;

    var params = new URLSearchParams(window.location.search);
    var brand = (params.get('brand') || '').toLowerCase();
    if (!brand) return;

    var titles = document.querySelectorAll('#container h2.section-title');
    for (var i = 0; i < titles.length; i++) {
        var heading = titles[i];
        var grid = heading.nextElementSibling;
        if (!grid) continue;

        var text = heading.textContent.toLowerCase();
        var show = false;
        if (brand === 'switch' && text.indexOf('nintendo') !== -1) show = true;
        if (brand === 'ps5' && text.indexOf('playstation') !== -1) show = true;
        if (brand === 'xbox' && text.indexOf('xbox') !== -1) show = true;

        heading.style.display = show ? '' : 'none';
        grid.style.display = show ? '' : 'none';
    }
}

if (document.addEventListener) {
    document.addEventListener('DOMContentLoaded', filterConsolesByBrand, false);
} else if (window.attachEvent) {
    window.attachEvent('onload', filterConsolesByBrand);
}