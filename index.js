// ========== Таймер ==========
function updateTimer() {
    const now = new Date();
    const targetDate = new Date(now.getFullYear(), 2, 7, 23, 59, 59);
    if (now > targetDate) targetDate.setFullYear(targetDate.getFullYear() + 1);
    const diff = targetDate - now;
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;
    if (diff <= 0) {
        daysEl.textContent = hoursEl.textContent = minutesEl.textContent = secondsEl.textContent = '00';
        return;
    }
    daysEl.textContent = Math.floor(diff / (1000 * 60 * 60 * 24)).toString().padStart(2, '0');
    hoursEl.textContent = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)).toString().padStart(2, '0');
    minutesEl.textContent = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
    secondsEl.textContent = Math.floor((diff % (1000 * 60)) / 1000).toString().padStart(2, '0');
}
updateTimer();
setInterval(updateTimer, 1000);

// ========== Плавная прокрутка ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        const targetElement = document.querySelector(targetId);
        if (targetElement) targetElement.scrollIntoView({ behavior: 'smooth' });
    });
});

// ========== Формы (контакты и футер) ==========
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = this.name.value.trim();
        const phone = this.phone.value.trim();
        if (!name || !phone) return alert('Заполните имя и телефон');
        alert('Спасибо! Мы свяжемся с вами.');
        this.reset();
    });
}
const footerForm = document.getElementById('footerForm');
if (footerForm) {
    footerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = this.name.value.trim();
        const email = this.email.value.trim();
        const message = this.message.value.trim();
        if (!name || !email || !message) return alert('Заполните все поля');
        alert('Сообщение отправлено!');
        this.reset();
    });
}

// ========== Тёмная тема ==========
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
    body.classList.add('dark-theme');
    themeToggle.checked = true;
}
themeToggle.addEventListener('change', function() {
    if (this.checked) {
        body.classList.add('dark-theme');
        localStorage.setItem('theme', 'dark');
    } else {
        body.classList.remove('dark-theme');
        localStorage.setItem('theme', 'light');
    }
});

// ========== Корзина ==========
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Элементы
const cartItemsContainer = document.getElementById('cartItemsContainer');
const cartSummary = document.getElementById('cartSummary');
const paymentFormBlock = document.getElementById('paymentFormBlock');
const cardDataBlock = document.getElementById('cardDataBlock');
const checkoutBtn = document.getElementById('checkoutBtn');
const backToCartBtn = document.getElementById('backToCartBtn');
const backToEmailBtn = document.getElementById('backToEmailBtn');
const paymentForm = document.getElementById('paymentForm');
const cartTotalSpan = document.getElementById('cartTotal');
const cartSavingsSpan = document.getElementById('cartSavings');
const payAmountSpan = document.getElementById('payAmount');
const payButton = document.getElementById('payButton');
const btnText = payButton?.querySelector('.btn-text');
const spinner = payButton?.querySelector('.spinner');
const paymentEmail = document.getElementById('paymentEmail');
const paymentPhone = document.getElementById('paymentPhone');
const cardForm = document.getElementById('cardForm');

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    renderCartModal();
}
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}
function renderCartModal() {
    if (!cartItemsContainer) return;
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="text-center">Корзина пуста</p>';
        cartTotalSpan.textContent = '0';
        if (cartSavingsSpan) cartSavingsSpan.textContent = 'Экономия: 0 ₽';
        paymentFormBlock.style.display = 'none';
        cardDataBlock.style.display = 'none';
        cartSummary.style.display = 'block';
        checkoutBtn.style.display = 'inline-block';
        return;
    }
    let html = '', total = 0, totalSavings = 0;
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        const oldPrice = item.oldPrice ? parseInt(item.oldPrice) : 0;
        if (oldPrice > item.price) totalSavings += (oldPrice - item.price) * item.quantity;
        html += `
            <div class="cart-item" data-id="${item.id}">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-price">${item.price} ₽</div>
                    ${oldPrice > item.price ? `<div class="cart-item-old-price">Старая цена: ${oldPrice} ₽</div>` : ''}
                </div>
                <div class="cart-item-quantity">
                    <button class="btn-quantity minus" data-id="${item.id}">-</button>
                    <span>${item.quantity}</span>
                    <button class="btn-quantity plus" data-id="${item.id}">+</button>
                </div>
                <div class="cart-item-remove" data-id="${item.id}"><i class="fas fa-trash"></i></div>
            </div>
        `;
    });
    cartItemsContainer.innerHTML = html;
    cartTotalSpan.textContent = total;
    if (payAmountSpan) payAmountSpan.textContent = total;
    if (cartSavingsSpan) cartSavingsSpan.textContent = `Экономия: ${totalSavings} ₽`;

    document.querySelectorAll('.cart-item .minus').forEach(btn => {
        btn.addEventListener('click', (e) => changeQuantity(e.currentTarget.dataset.id, -1));
    });
    document.querySelectorAll('.cart-item .plus').forEach(btn => {
        btn.addEventListener('click', (e) => changeQuantity(e.currentTarget.dataset.id, 1));
    });
    document.querySelectorAll('.cart-item-remove').forEach(btn => {
        btn.addEventListener('click', (e) => removeFromCart(e.currentTarget.dataset.id));
    });
}
function changeQuantity(id, delta) {
    const item = cart.find(i => i.id == id);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) cart = cart.filter(i => i.id != id);
        saveCart();
    }
}
function removeFromCart(id) {
    cart = cart.filter(i => i.id != id);
    saveCart();
}
function addToCart(product) {
    const existing = cart.find(i => i.id == product.id);
    if (existing) existing.quantity++;
    else cart.push({ ...product, quantity: 1 });
    saveCart();
}
document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const card = e.currentTarget.closest('.product-card');
        const id = card.dataset.id;
        const name = card.dataset.name;
        const price = parseInt(card.dataset.price);
        const oldPrice = parseInt(card.dataset.oldPrice) || 0;
        const image = card.dataset.image;
        addToCart({ id, name, price, oldPrice, image });
        alert('Товар добавлен в корзину');
    });
});

// Переход к оплате
checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) return alert('Корзина пуста');
    cartItemsContainer.style.display = 'none';
    cartSummary.style.display = 'none';
    paymentFormBlock.style.display = 'block';
    cardDataBlock.style.display = 'none';
    checkoutBtn.style.display = 'none';
});

// Возврат в корзину из формы email
backToCartBtn.addEventListener('click', () => {
    cartItemsContainer.style.display = 'block';
    cartSummary.style.display = 'block';
    paymentFormBlock.style.display = 'none';
    cardDataBlock.style.display = 'none';
    checkoutBtn.style.display = 'inline-block';
    paymentForm.reset();
    paymentForm.classList.remove('was-validated');
});

// Возврат из блока карты в блок email
backToEmailBtn.addEventListener('click', () => {
    paymentFormBlock.style.display = 'block';
    cardDataBlock.style.display = 'none';
});

// Маска телефона
function maskPhone(value) {
    if (!value) return value;
    const numbers = value.replace(/\D/g, '');
    if (numbers.length === 0) return '';
    let formatted = '+7';
    if (numbers.length > 1) formatted += ' (' + numbers.substring(1, 4);
    if (numbers.length >= 4) formatted += ') ' + numbers.substring(4, 7);
    if (numbers.length >= 7) formatted += '-' + numbers.substring(7, 9);
    if (numbers.length >= 9) formatted += '-' + numbers.substring(9, 11);
    return formatted;
}
paymentPhone?.addEventListener('input', function(e) {
    e.target.value = maskPhone(e.target.value);
});

// Валидация email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
}

// Обработка формы email
paymentForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    paymentEmail.classList.remove('is-invalid');
    paymentPhone.classList.remove('is-invalid');

    if (!validateEmail(paymentEmail.value.trim())) {
        paymentEmail.classList.add('is-invalid');
        return;
    }
    let phone = paymentPhone.value.trim();
    if (phone) {
        const digits = phone.replace(/\D/g, '');
        if (digits.length < 10) {
            paymentPhone.classList.add('is-invalid');
            return;
        }
    }

    // Если валидация пройдена, скрываем блок email и показываем блок карты
    paymentFormBlock.style.display = 'none';
    cardDataBlock.style.display = 'block';
});

// Обработка формы карты (имитация оплаты)
cardForm?.addEventListener('submit', (e) => {
    e.preventDefault();

    const cardNumber = document.getElementById('cardNumber').value.trim();
    const cardExpiry = document.getElementById('cardExpiry').value.trim();
    const cardCvv = document.getElementById('cardCvv').value.trim();

    // Скрываем форму карты и показываем сообщение
    cardDataBlock.style.display = 'none';

    // Создаём блок с результатом
    const resultBlock = document.createElement('div');
    resultBlock.className = 'text-center mt-3';

    if (!cardNumber || !cardExpiry || !cardCvv) {
        // Ошибка
        resultBlock.innerHTML = `
            <div class="alert alert-danger" role="alert">
                <i class="fas fa-times-circle" style="font-size: 3rem; color: #dc3545;"></i>
                <h4 class="mt-3">Ошибка при оплате</h4>
                <p>Пожалуйста, заполните все поля карты.</p>
                <button class="btn btn-secondary mt-2" onclick="location.reload()">Вернуться к оплате</button>
            </div>
        `;
        // Вставляем после блока карты
        cardDataBlock.parentNode.insertBefore(resultBlock, cardDataBlock.nextSibling);
    } else {
        // Успех
        resultBlock.innerHTML = `
            <div class="alert alert-success" role="alert">
                <i class="fas fa-check-circle" style="font-size: 3rem; color: #28a745;"></i>
                <h4 class="mt-3">Оплата прошла успешно!</h4>
                <p>Спасибо за покупку. Ваш заказ будет доставлен в ближайшее время.</p>
                <button class="btn btn-primary mt-2" onclick="window.location.href='index.html'">Вернуться на главную</button>
            </div>
        `;
        // Очищаем корзину
        cart = [];
        saveCart();
        // Вставляем сообщение
        cardDataBlock.parentNode.insertBefore(resultBlock, cardDataBlock.nextSibling);
    }

    // Убираем кнопки навигации (опционально)
    const modalFooter = document.querySelector('#cartModal .modal-footer');
    if (modalFooter) modalFooter.style.display = 'none';
});

// При открытии модалки
const cartModal = document.getElementById('cartModal');
if (cartModal) {
    cartModal.addEventListener('shown.bs.modal', function () {
        renderCartModal();
        cartItemsContainer.style.display = 'block';
        cartSummary.style.display = 'block';
        paymentFormBlock.style.display = 'none';
        cardDataBlock.style.display = 'none';
        checkoutBtn.style.display = 'inline-block';
        paymentForm.reset();
        paymentForm.classList.remove('was-validated');
        cardForm.reset();
    });

    // Сбрасываем при скрытии
    cartModal.addEventListener('hidden.bs.modal', function () {
        // Удаляем возможные оставшиеся сообщения
        const resultAlerts = document.querySelectorAll('#cartModal .alert');
        resultAlerts.forEach(alert => alert.remove());
        // Показываем футер, если скрыли
        const modalFooter = document.querySelector('#cartModal .modal-footer');
        if (modalFooter) modalFooter.style.display = 'flex';
    });
}

// Инициализация
updateCartCount();