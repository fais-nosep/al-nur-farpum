// --- INISIALISASI & DATA ---
document.addEventListener('DOMContentLoaded', () => {
    AOS.init({ duration: 800, once: true });
    checkLocationPermission();
    loadProducts();
    loadOrders();
    updateContactInfo();
});

// Data Default Produk (Jika LocalStorage kosong)
const defaultProducts = [
    {
        id: 1,
        name: "Paket Hemat Al-Nur",
        desc: "Paket lengkap kebutuhan harian dengan kualitas terbaik.",
        price: 150000,
        serial: "SN-DEFAULT-01",
        image: "https://via.placeholder.com/400x300/1a1a1a/c5a059?text=Paket+Hemat"
    },
    {
        id: 2,
        name: "Premium Gift Box",
        desc: "Kotak hadiah eksklusif untuk orang tersayang.",
        price: 350000,
        serial: "SN-DEFAULT-02",
        image: "https://via.placeholder.com/400x300/1a1a1a/c5a059?text=Gift+Box"
    }
];

// Konfigurasi Admin
const ADMIN_USER = "080608";
const ADMIN_PASS = "080608";

// --- NAVIGASI ---
function showSection(sectionId) {
    // Sembunyikan semua section
    document.querySelectorAll('main > section').forEach(sec => {
        sec.classList.remove('active-section');
        sec.classList.add('hidden-section');
    });

    // Tampilkan section target
    const target = document.getElementById(sectionId);
    if(target) {
        target.classList.remove('hidden-section');
        target.classList.add('active-section');
        window.scrollTo(0, 0);
    }

    // Tutup sidebar jika terbuka
    document.getElementById('sidebar-nav').classList.remove('open');
}

// Toggle Sidebar
document.getElementById('mobile-menu').addEventListener('click', () => {
    document.getElementById('sidebar-nav').classList.add('open');
});

document.getElementById('close-menu').addEventListener('click', () => {
    document.getElementById('sidebar-nav').classList.remove('open');
});

// --- GEOLOCATION ---
let userLat = null;
let userLng = null;

function checkLocationPermission() {
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                userLat = position.coords.latitude;
                userLng = position.coords.longitude;
                console.log("Lokasi disimpan:", userLat, userLng);
            },
            (error) => {
                // Jika error atau ditolak, tampilkan popup elegan
                document.getElementById('location-alert').style.display = 'block';
            }
        );
    } else {
        document.getElementById('location-alert').style.display = 'block';
    }
}

function closeLocationAlert() {
    document.getElementById('location-alert').style.display = 'none';
}

// --- PRODUK & RENDER ---
function getProducts() {
    const stored = localStorage.getItem('farpum_products');
    return stored ? JSON.parse(stored) : defaultProducts;
}

function saveProductsToStorage(products) {
    localStorage.setItem('farpum_products', JSON.stringify(products));
}

function loadProducts() {
    const products = getProducts();
    const grid = document.getElementById('product-grid');
    grid.innerHTML = '';

    products.forEach(prod => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.setAttribute('data-aos', 'fade-up');
        
        card.innerHTML = `
            <div class="prod-img-box">
                <img src="${prod.image}" alt="${prod.name}">
            </div>
            <div class="prod-info">
                <h4>${prod.name}</h4>
                <p class="prod-desc">${prod.desc}</p>
                <div class="prod-price">Rp ${parseInt(prod.price).toLocaleString('id-ID')}</div>
                <div class="prod-actions">
                    <button class="btn-primary full-width" onclick="openOrderModal(${prod.id})">Pesan Sekarang</button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// --- ORDER MODAL ---
const modal = document.getElementById('order-modal');
const span = document.getElementsByClassName('close-modal')[0];

function openOrderModal(prodId) {
    const products = getProducts();
    const prod = products.find(p => p.id === prodId);
    
    if(prod) {
        document.getElementById('modal-product-name').innerText = prod.name;
        document.getElementById('order-prod-id').value = prod.id;
        modal.style.display = "block";
    }
}

span.onclick = function() {
    modal.style.display = "none";
}

window.onclick = function(event) {
    if (event.target == modal) {
        modal.style.display = "none";
    }
}

// Tombol Ambil Lokasi di Form
document.getElementById('btn-get-loc').addEventListener('click', () => {
    if(navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
            document.getElementById('cust-lat').value = pos.coords.latitude;
            document.getElementById('cust-lng').value = pos.coords.longitude;
            document.getElementById('loc-status').innerText = "Lokasi Terambil ✓";
            document.getElementById('loc-status').style.color = "green";
        }, () => {
            alert("Gagal mengambil lokasi. Pastikan GPS aktif.");
        });
    }
});

// Submit Order
document.getElementById('checkout-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const prodId = document.getElementById('order-prod-id').value;
    const products = getProducts();
    const prod = products.find(p => p.id == prodId);
    
    const orderData = {
        id: Date.now(),
        productName: prod.name,
        productSerial: prod.serial,
        buyerName: document.getElementById('cust-name').value,
        buyerWa: document.getElementById('cust-wa').value,
        qty: document.getElementById('cust-qty').value,
        address: document.getElementById('cust-address').value,
        lat: document.getElementById('cust-lat').value || "Tidak diaktifkan",
        lng: document.getElementById('cust-lng').value || "Tidak diaktifkan",
        note: document.getElementById('cust-note').value,
        date: new Date().toLocaleString()
    };

    // Simpan ke LocalStorage Orders
    let orders = JSON.parse(localStorage.getItem('farpum_orders')) || [];
    orders.push(orderData);
    localStorage.setItem('farpum_orders', JSON.stringify(orders));

    // Tampilkan Ringkasan
    alert(`Pesanan Berhasil!\n\nProduk: ${orderData.productName}\nTotal: ${orderData.qty} Pcs\n\nSilakan tunggu konfirmasi dari Admin.`);
    
    modal.style.display = "none";
    document.getElementById('checkout-form').reset();
    document.getElementById('loc-status').innerText = "Belum diambil";
});

// --- ADMIN PANEL ---

// Login
document.getElementById('admin-login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const u = document.getElementById('admin-user').value;
    const p = document.getElementById('admin-pass').value;

    if(u === ADMIN_USER && p === ADMIN_PASS) {
        showSection('dashboard');
        renderAdminProducts();
        renderAdminOrders();
    } else {
        alert("Username atau Password salah!");
    }
});

function logoutAdmin() {
    showSection('home');
    document.getElementById('admin-login-form').reset();
}

// Tab Switching
function switchAdminTab(tabName) {
    document.querySelectorAll('.admin-tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    
    document.getElementById('tab-' + tabName).classList.add('active');
    // Highlight button logic simple
    event.target.classList.add('active');
}

// Upload Produk
document.getElementById('add-product-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const newProd = {
        id: Date.now(),
        name: document.getElementById('prod-name').value,
        desc: document.getElementById('prod-desc').value,
        price: document.getElementById('prod-price').value,
        serial: document.getElementById('prod-serial').value,
        image: document.getElementById('prod-img').value
    };

    const products = getProducts();
    products.push(newProd);
    saveProductsToStorage(products);

    alert("Produk berhasil disimpan!");
    document.getElementById('add-product-form').reset();
    renderAdminProducts();
    loadProducts(); // Refresh tampilan user
});

// Render List Produk Admin
function renderAdminProducts() {
    const products = getProducts();
    const container = document.getElementById('admin-product-list');
    container.innerHTML = '';

    products.forEach((p, index) => {
        const div = document.createElement('div');
        div.className = 'prod-item';
        div.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong>${p.name}</strong>
                <span>Rp ${parseInt(p.price).toLocaleString()}</span>
            </div>
            <small>S/N: ${p.serial}</small>
            <div style="margin-top:10px;">
                <button class="btn-secondary" onclick="deleteProduct(${index})" style="color:red; border-color:red;">Hapus</button>
            </div>
        `;
        container.appendChild(div);
    });
}

function deleteProduct(index) {
    if(confirm("Yakin hapus produk ini?")) {
        const products = getProducts();
        products.splice(index, 1);
        saveProductsToStorage(products);
        renderAdminProducts();
        loadProducts();
    }
}

// Render List Pesanan Admin
function renderAdminOrders() {
    const orders = JSON.parse(localStorage.getItem('farpum_orders')) || [];
    const container = document.getElementById('admin-order-list');
    container.innerHTML = '';

    // Urutkan dari yang terbaru
    orders.reverse().forEach(o => {
        const div = document.createElement('div');
        div.className = 'order-card';
        div.innerHTML = `
            <h4>${o.productName} (x${o.qty})</h4>
            <p><strong>Pembeli:</strong> ${o.buyerName} (${o.buyerWa})</p>
            <p><strong>Alamat:</strong> ${o.address}</p>
            <p><strong>Catatan:</strong> ${o.note}</p>
            <div class="order-meta">
                <span><i class="fa-solid fa-barcode"></i> ${o.productSerial}</span>
                <span><i class="fa-solid fa-clock"></i> ${o.date}</span>
            </div>
            <div class="order-meta" style="color:blue;">
                <span><i class="fa-solid fa-map-pin"></i> Lat: ${o.lat}, Lng: ${o.lng}</span>
            </div>
        `;
        container.appendChild(div);
    });
}

// Pengaturan
function updateContactInfo() {
    const wa = localStorage.getItem('farpum_wa') || "085716768185";
    document.getElementById('display-wa-about').innerText = wa;
    document.getElementById('setting-wa').value = wa;
}

function saveSettings() {
    const newWa = document.getElementById('setting-wa').value;
    localStorage.setItem('farpum_wa', newWa);
    updateContactInfo();
    alert("Pengaturan disimpan!");
}
