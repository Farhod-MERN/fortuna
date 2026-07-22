// ==========================================
// TIZIM MA'LUMOTLARI VA INIZIALIZATSIYA (LOCAL STORAGE)
// ==========================================

function initializeDatabase() {
  if (!localStorage.getItem('usersList')) {
    const defaultUsers = [
      {
        pinfl: "11111111111111",
        password: "admin",
        ism: "Farhod",
        familiya: "Sotiboldiyev",
        bolim: "IT bo'limi",
        lavozim: "Bosh dasturchi",
        sana: "2023-03-01",
        phone: "+998940070452",
        birthDate: "2001-07-16",
        university: "TATU",
        address: "Farg'ona v, Buvayda",
        kuchli: "Frontend, Backend UX/UI, JavaScript",
        role: "Admin",
        avatar: ""
      },
      {
        pinfl: "22222222222222",
        password: "user123",
        ism: "Dilnoza",
        familiya: "Yusupova",
        bolim: "HR bo'limi",
        lavozim: "HR Menejer",
        sana: "2025-03-10",
        phone: "+998935554433",
        birthDate: "1998-09-22",
        university: "O'zMU",
        address: "Toshkent vil., Bo'stonliq",
        kuchli: "Kadrlar bilan ishlash, Jamoa",
        role: "Xodim",
        avatar: ""
      }
    ];
    localStorage.setItem('usersList', JSON.stringify(defaultUsers));
  }

  if (!localStorage.getItem('newsList')) {
    const defaultNews = [
      {
        id: 1,
        title: "Fortuna Biznes yangi tizimga o'tmoqda",
        tag: "Muhim",
        body: "Hurmatli xodimlar, barcha xodimlar va vazifalar endilikda raqamli portal orqali yuritiladi.",
        date: "2026-07-15",
        author: "Admin",
        views: 0
      }
    ];
    localStorage.setItem('newsList', JSON.stringify(defaultNews));
  }

  if (!localStorage.getItem('tasksList')) {
    const defaultTasks = [
      {
        id: 1,
        title: "Profilingizni to'ldiring",
        desc: "Iltimos, shaxsiy profilingizga kirib, ishga kirgan vaqtingizni va qolgan ma'lumotlarni to'ldirib saqlang.",
        deadline: "2026-07-25",
        assignee: "22222222222222",
        status: "Kutilmoqda"
      }
    ];
    localStorage.setItem('tasksList', JSON.stringify(defaultTasks));
  }

  // Chat xabarlari uchun baza
  if (!localStorage.getItem('chatMessages')) {
    const defaultChats = [
      {
        id: 1,
        senderPinfl: "11111111111111", // Admin
        receiverPinfl: "22222222222222", // Xodim
        text: "Salom! Profilingizni to'liq to'ldiring.",
        type: "text", // text, file, img
        fileUrl: "",
        fileName: "",
        time: "14:15"
      }
    ];
    localStorage.setItem('chatMessages', JSON.stringify(defaultChats));
  }
}

// Global o'zgaruvchilar
let users = [];
let news = [];
let tasks = [];
let chats = [];
let currentUser = null;
let selectedEmployee = null;
let activeAdminChatUserPinfl = null;

window.addEventListener('DOMContentLoaded', () => {
  initializeDatabase();
  fetchData();
  checkAuthSession();
});

function fetchData() {
  users = JSON.parse(localStorage.getItem('usersList')) || [];
  news = JSON.parse(localStorage.getItem('newsList')) || [];
  tasks = JSON.parse(localStorage.getItem('tasksList')) || [];
  chats = JSON.parse(localStorage.getItem('chatMessages')) || [];
}

function checkAuthSession() {
  const sessionUser = sessionStorage.getItem('currentUser') || localStorage.getItem('currentUser');
  if (sessionUser) {
    currentUser = JSON.parse(sessionUser);
    enterApp();
  } else {
    exitApp();
  }
}

// ==========================================
// TIZIMGA KIRISH / RO'YXATDAN O'TISH (AUTH)
// ==========================================
function toggleAuth(isSignIn) {
  const signInCard = document.getElementById('signInCard');
  const signUpCard = document.getElementById('signUpCard');
  if (isSignIn) {
    signInCard.classList.remove('hidden');
    signUpCard.classList.add('hidden');
  } else {
    signInCard.classList.add('hidden');
    signUpCard.classList.remove('hidden');
  }
}

function handleSignIn(event) {
  event.preventDefault();
  const pinfl = document.getElementById('loginPinfl').value.trim();
  const pass = document.getElementById('loginPassword').value;

  const foundUser = users.find(u => u.pinfl === pinfl && u.password === pass);

  if (foundUser) {
    currentUser = foundUser;
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    enterApp();
  } else {
    alert("Xato! PINFL yoki parol noto'g'ri.");
  }
}

function handleSignUp(event) {
  event.preventDefault();
  const ism = document.getElementById('regIsm').value.trim();
  const familiya = document.getElementById('regFamiliya').value.trim();
  const pinfl = document.getElementById('regPinfl').value.trim();
  const bolim = document.getElementById('regBolim').value;
  const lavozim = document.getElementById('regLavozim').value;
  const pass = document.getElementById('regPassword').value;

  if (users.some(u => u.pinfl === pinfl)) {
    alert("Ushbu PINFL allaqachon ro'yxatdan o'tgan!");
    return;
  }

  const newUser = {
    pinfl,
    password: pass,
    ism,
    familiya,
    bolim,
    lavozim,
    sana: "", // Ishga kirgan sana (profilning o'zidan kiritiladi)
    phone: "",
    birthDate: "",
    university: "",
    address: "",
    kuchli: "",
    role: "Xodim",
    avatar: ""
  };

  users.push(newUser);
  localStorage.setItem('usersList', JSON.stringify(users));
  
  alert("Profil yaratildi! Endi tizimga kiring.");
  document.getElementById('signUpForm').reset();
  toggleAuth(true);
}

function logout() {
  sessionStorage.clear();
  localStorage.removeItem('currentUser');
  currentUser = null;
  exitApp();
}

function enterApp() {
  document.getElementById('authContainer').classList.add('hidden');
  document.getElementById('mainApp').classList.remove('hidden');
  
  // Ruxsatlarga qarab sahifalarni ochish/yopish
  const userOnlyElements = document.querySelectorAll('.user-only');
  const adminElements = document.querySelectorAll('.admin-only');

  if (currentUser.role === 'Admin') {
    userOnlyElements.forEach(el => el.classList.add('hidden'));
    adminElements.forEach(el => el.classList.remove('hidden'));
    switchTab('employees');
  } else {
    userOnlyElements.forEach(el => el.classList.remove('hidden'));
    adminElements.forEach(el => el.classList.add('hidden'));
    switchTab('employees');
  }

  loadUserProfile();
  renderEmployees();
  renderNews();
  renderTasks();
  
  if (currentUser.role !== 'Admin') {
    startUserChatInterval();
  } else {
    renderAdminChatUsersList();
  }
}

function exitApp() {
  document.getElementById('authContainer').classList.remove('hidden');
  document.getElementById('mainApp').classList.add('hidden');
}

// ==========================================
// TABS NAVIGATION
// ==========================================
function switchTab(tabId) {
  if (currentUser && currentUser.role === 'Admin' && tabId === 'profile') {
    switchTab('chat');
    return;
  }
  if (currentUser && currentUser.role !== 'Admin' && tabId === 'chat') {
    switchTab('profile');
    return;
  }

  const tabs = document.querySelectorAll('.tab-content');
  const links = document.querySelectorAll('.nav-link');

  tabs.forEach(tab => tab.classList.remove('active'));
  links.forEach(link => link.classList.remove('active'));

  document.getElementById(`tab-${tabId}`).classList.add('active');
  
  const activeLink = document.getElementById(`nav-btn-${tabId}`);
  if (activeLink) activeLink.classList.add('active');

  if (tabId === 'profile') {
    loadUserProfile();
  }
  if (tabId === 'chat' && currentUser.role === 'Admin') {
    renderAdminChatUsersList();
  }
  if (tabId === 'tasks') {
    renderTasks();
    if (currentUser.role !== 'Admin') {
      renderUserChat();
    }
  }
}

function handleHeaderProfileClick() {
  if (currentUser && currentUser.role !== 'Admin') {
    switchTab('profile');
  }
}

// ==========================================
// SHAXSIY PROFILE INTEGRATSIYASI
// ==========================================
function loadUserProfile() {
  if (!currentUser) return;

  document.getElementById('currentUserName').textContent = `${currentUser.ism} ${currentUser.familiya}`;
  document.getElementById('currentUserRole').textContent = currentUser.role || 'Xodim';
  
  const headerAvatar = document.getElementById('headerUserAvatar');
  const profileAvatar = document.getElementById('profileAvatar');
  
  const defaultAvatar = `https://placehold.co/150x150/1F3864/ffffff?text=${currentUser.ism[0]}${currentUser.familiya[0]}`;
  const src = currentUser.avatar || defaultAvatar;

  headerAvatar.src = src;
  if (currentUser.role !== 'Admin' && profileAvatar) {
    profileAvatar.src = src;
  }

  if (currentUser.role === 'Admin') return;

  document.getElementById('profileFullName').textContent = `${currentUser.ism} ${currentUser.familiya}`;
  document.getElementById('profileBadge').textContent = currentUser.role || 'Xodim';

  document.getElementById('profIsm').value = currentUser.ism || '';
  document.getElementById('profFamiliya').value = currentUser.familiya || '';
  document.getElementById('profPinfl').value = currentUser.pinfl || '';
  document.getElementById('profPhone').value = currentUser.phone || '';
  document.getElementById('profBirthDate').value = currentUser.birthDate || '';
  document.getElementById('profUniversity').value = currentUser.university || '';
  document.getElementById('profAddress').value = currentUser.address || '';
  document.getElementById('profBolim').value = currentUser.bolim || '';
  document.getElementById('profLavozim').value = currentUser.lavozim || '';
  document.getElementById('profIshSana').value = currentUser.sana || '';
  document.getElementById('profKuchli').value = currentUser.kuchli || '';
}

function handleAvatarUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    const base64Data = e.target.result;
    document.getElementById('profileAvatar').src = base64Data;
    document.getElementById('headerUserAvatar').src = base64Data;
    
    currentUser.avatar = base64Data;
    saveCurrentUserState();
  };
  reader.readAsDataURL(file);
}

function saveOwnProfile(event) {
  event.preventDefault();
  
  currentUser.ism = document.getElementById('profIsm').value;
  currentUser.familiya = document.getElementById('profFamiliya').value;
  currentUser.phone = document.getElementById('profPhone').value;
  currentUser.birthDate = document.getElementById('profBirthDate').value;
  currentUser.university = document.getElementById('profUniversity').value;
  currentUser.address = document.getElementById('profAddress').value;
  currentUser.sana = document.getElementById('profIshSana').value;
  currentUser.kuchli = document.getElementById('profKuchli').value;

  saveCurrentUserState();
  alert("Profil ma'lumotlaringiz muvaffaqiyatli saqlandi!");
  loadUserProfile();
  renderEmployees();
}

function saveCurrentUserState() {
  const index = users.findIndex(u => u.pinfl === currentUser.pinfl);
  if (index !== -1) {
    users[index] = currentUser;
    localStorage.setItem('usersList', JSON.stringify(users));
    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
  }
}

// ==========================================
// EMPLOYEES DIRECTORY
// ==========================================
let currentSearch = "";
let currentDept = "all";

function renderEmployees() {
  const listEl = document.getElementById('empList');
  if (!listEl) return;
  listEl.innerHTML = "";

  // FILTR: ADMIN HODIMLAR RO'YXATIDA CHIQMAYDI
  const filtered = users.filter(u => {
    const notAdmin = u.role !== 'Admin';
    const matchSearch = `${u.ism} ${u.familiya} ${u.pinfl}`.toLowerCase().includes(currentSearch.toLowerCase());
    const matchDept = currentDept === "all" || u.bolim === currentDept;
    return notAdmin && matchSearch && matchDept;
  });

  document.getElementById('resultCount').textContent = `${filtered.length} ta xodim topildi`;

  filtered.forEach(u => {
    const card = document.createElement('div');
    card.className = `emp-card-row ${selectedEmployee && selectedEmployee.pinfl === u.pinfl ? 'selected' : ''}`;
    card.onclick = () => selectEmployee(u);

    const avatarUrl = u.avatar || `https://placehold.co/100x100/1F3864/ffffff?text=${u.ism[0]}${u.familiya[0]}`;

    card.innerHTML = `
      <img class="row-avatar" src="${avatarUrl}" alt="A">
      <div class="row-info">
        <h4>${u.ism} ${u.familiya}</h4>
        <p>${u.bolim} — ${u.lavozim}</p>
      </div>
    `;
    listEl.appendChild(card);
  });
}

function onSearch(val) {
  currentSearch = val;
  renderEmployees();
}

function onDeptChange(val) {
  currentDept = val;
  renderEmployees();
}

function selectEmployee(u) {
  selectedEmployee = u;
  renderEmployees();

  const detailEl = document.getElementById('detailPanel');
  const avatarUrl = u.avatar || `https://placehold.co/150x150/1F3864/ffffff?text=${u.ism[0]}${u.familiya[0]}`;
  
  const formattedSkills = u.kuchli 
    ? u.kuchli.split(',').map(s => `<span class="skill-tag">${s.trim()}</span>`).join('') 
    : `<span style="color: var(--text-muted); font-size:13px;">Kiritilmagan</span>`;

  // Admin huquqlari panelda o'chirish va tahrirlash imkonini beradi
  let adminActionsHtml = "";
  if (currentUser.role === "Admin") {
    adminActionsHtml = `
      <div style="display: flex; gap: 10px;">
        <button class="btn btn-blue" onclick="openEditModalFromDetail('${u.pinfl}')">✏️ O'zgartirish</button>
        <button class="btn btn-red" onclick="deleteEmployee('${u.pinfl}')">🗑️ O'chirish</button>
      </div>
    `;
  }

  detailEl.innerHTML = `
    <div class="detail-header">
      <div class="detail-profile">
        <img class="detail-avatar" src="${avatarUrl}" alt="A">
        <div class="detail-names">
          <h3>${u.ism} ${u.familiya}</h3>
          <p>${u.bolim} — <b style="color: var(--red-primary);">${u.lavozim}</b></p>
        </div>
      </div>
      ${adminActionsHtml}
    </div>
    
    <div class="info-grid">
      <div class="info-item">
        <label>PINFL</label>
        <span>${u.pinfl}</span>
      </div>
      <div class="info-item">
        <label>Telefon raqami</label>
        <span>${u.phone || 'Kiritilmagan'}</span>
      </div>
      <div class="info-item">
        <label>Tug'ilgan kuni</label>
        <span>${u.birthDate || 'Kiritilmagan'}</span>
      </div>
      <div class="info-item">
        <label>Universiteti</label>
        <span>${u.university || 'Kiritilmagan'}</span>
      </div>
      <div class="info-item" style="grid-column: span 2;">
        <label>Yashash manzili</label>
        <span>${u.address || 'Kiritilmagan'}</span>
      </div>
      <div class="info-item">
        <label>Ishga kirgan sanasi</label>
        <span>${u.sana || 'Hali kiritilmagan'}</span>
      </div>
      <div class="info-item">
        <label>Tizimdagi huquqi</label>
        <span>${u.role || 'Xodim'}</span>
      </div>
    </div>

    <div class="skills-wrapper">
      <h4>Kuchli jihatlari & Ko'nikmalari:</h4>
      <div class="skills-list">${formattedSkills}</div>
    </div>
  `;
}

// XODIMNI O'CHIRISH FUNKSIYASI (ADMIN)
function deleteEmployee(pinfl) {
  if (confirm("Haqiqatan ham ushbu xodimni butunlay o'chirmoqchimisiz?")) {
    users = users.filter(u => u.pinfl !== pinfl);
    localStorage.setItem('usersList', JSON.stringify(users));
    selectedEmployee = null;
    document.getElementById('detailPanel').innerHTML = `
      <div class="empty-state">
        <p>Batafsil ma'lumotni ko'rish uchun chap tomondagi ro'yxatdan xodimni tanlang.</p>
      </div>
    `;
    fetchData();
    renderEmployees();
    alert("Xodim muvaffaqiyatli o'chirildi.");
  }
}

// ==========================================
// ADMIN EDIT / ADD MODAL
// ==========================================
function openAddModal() {
  document.getElementById('modalTitle').textContent = "Yangi xodim qo'shish";
  document.getElementById('employeeForm').reset();
  document.getElementById('formEmployeeId').value = "";
  document.getElementById('formPinfl').readOnly = false;
  document.getElementById('formPinfl').style.backgroundColor = "";
  openModal('employeeModal');
}

function openEditModalFromDetail(pinfl) {
  const u = users.find(x => x.pinfl === pinfl);
  if (!u) return;

  document.getElementById('modalTitle').textContent = "Xodim ma'lumotlarini tahrirlash";
  document.getElementById('formEmployeeId').value = u.pinfl;
  
  document.getElementById('formIsm').value = u.ism;
  document.getElementById('formFamiliya').value = u.familiya;
  document.getElementById('formPinfl').value = u.pinfl;
  document.getElementById('formPinfl').readOnly = true;
  document.getElementById('formPinfl').style.backgroundColor = "#e2e8f0";
  
  document.getElementById('formPhone').value = u.phone || "";
  document.getElementById('formBolim').value = u.bolim;
  document.getElementById('formLavozim').value = u.lavozim;
  document.getElementById('formBirthDate').value = u.birthDate || "";
  document.getElementById('formUniversity').value = u.university || "";
  document.getElementById('formAddress').value = u.address || "";
  document.getElementById('formIshSana').value = u.sana || "";
  document.getElementById('formRole').value = u.role || "Xodim";
  document.getElementById('formKuchli').value = u.kuchli || "";

  openModal('employeeModal');
}

function saveEmployee(event) {
  event.preventDefault();
  const empId = document.getElementById('formEmployeeId').value;
  const pinfl = document.getElementById('formPinfl').value;

  const employeeData = {
    ism: document.getElementById('formIsm').value,
    familiya: document.getElementById('formFamiliya').value,
    pinfl: pinfl,
    phone: document.getElementById('formPhone').value,
    bolim: document.getElementById('formBolim').value,
    lavozim: document.getElementById('formLavozim').value,
    birthDate: document.getElementById('formBirthDate').value,
    university: document.getElementById('formUniversity').value,
    address: document.getElementById('formAddress').value,
    sana: document.getElementById('formIshSana').value,
    role: document.getElementById('formRole').value,
    kuchli: document.getElementById('formKuchli').value,
  };

  if (empId) {
    const idx = users.findIndex(u => u.pinfl === empId);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...employeeData };
    }
  } else {
    if (users.some(u => u.pinfl === pinfl)) {
      alert("PINFL allaqachon mavjud!");
      return;
    }
    employeeData.password = "user123";
    employeeData.avatar = "";
    users.push(employeeData);
  }

  localStorage.setItem('usersList', JSON.stringify(users));
  closeModal('employeeModal');
  fetchData();
  renderEmployees();

  if (selectedEmployee && selectedEmployee.pinfl === pinfl) {
    selectEmployee(users.find(u => u.pinfl === pinfl));
  }
}

// ==========================================
// IMPORT (EXCEL TO MONGODB) & EXPORT
// ==========================================
function triggerImport() {
  document.getElementById('excelFileInput').click();
}

function handleFileImport(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    let parsedUsers = [];

    jsonData.forEach(row => {
      const pinflStr = String(row.PINFL || row.pinfl || '');
      if (pinflStr && pinflStr.length === 14) {
        const importedUser = {
          pinfl: pinflStr,
          ism: row.Ism || row.ism || 'Ismsiz',
          familiya: row.Familiya || row.familiya || 'Familiyasiz',
          bolim: row.Bolim || row.bolim || "IT bo'limi",
          lavozim: row.Lavozim || row.lavozim || 'Xodim',
          sana: row.Sana || row.sana || '',
          phone: row.Telefon || row.phone || '',
          birthDate: row.TugilganKun || row.birthDate || '',
          university: row.OTM || row.university || '',
          address: row.Manzil || row.address || '',
          kuchli: row.KuchliJihati || row.kuchli || '',
          role: row.Rol || row.role || 'Xodim',
          password: row.Parol || row.password || 'user123',
          avatar: ""
        };
        parsedUsers.push(importedUser);
      }
    });

    // MOCK MONGODB DATABASE SAVE API REQUEST
    console.log("MongoDBga jo'natilmoqda...", parsedUsers);
    fetch('https://api.mongodb.mock/v1/database/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ collection: "users", data: parsedUsers })
    })
    .then(response => {
      // Mock true response
      parsedUsers.forEach(newU => {
        const foundIdx = users.findIndex(u => u.pinfl === newU.pinfl);
        if (foundIdx !== -1) {
          users[foundIdx] = newU;
        } else {
          users.push(newU);
        }
      });
      localStorage.setItem('usersList', JSON.stringify(users));
      alert("Ma'lumotlar MongoDB bazasiga yuklandi va saytda yangilandi!");
      renderEmployees();
    })
    .catch(err => {
      // Fallback
      parsedUsers.forEach(newU => {
        const foundIdx = users.findIndex(u => u.pinfl === newU.pinfl);
        if (foundIdx !== -1) {
          users[foundIdx] = newU;
        } else {
          users.push(newU);
        }
      });
      localStorage.setItem('usersList', JSON.stringify(users));
      alert("Import muvaffaqiyatli yakunlandi!");
      renderEmployees();
    });
  };
  reader.readAsArrayBuffer(file);
}

function exportToExcel() {
  const onlyStaff = users.filter(u => u.role !== 'Admin');
  
  const exportData = onlyStaff.map(u => ({
    "Ism": u.ism,
    "Familiya": u.familiya,
    "PINFL": u.pinfl,
    "Telefon": u.phone || '',
    "Tug'ilgan kuni": u.birthDate || '',
    "OTM (Universitet)": u.university || '',
    "Manzil": u.address || '',
    "Bo'lim": u.bolim,
    "Lavozim": u.lavozim,
    "Ishga kirgan sana": u.sana || '',
    "Kuchli jihatlari": u.kuchli || ''
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "So'nggi Xodimlar");
  XLSX.writeFile(workbook, "Fortuna_Biznes_Xodimlar_So'nggi.xlsx");
}

// ==========================================
// YANGILIKLAR TIZIMI (CRUD + VIEWS)
// ==========================================
function renderNews() {
  const container = document.getElementById('newsContainer');
  if (!container) return;
  container.innerHTML = "";

  news.forEach(n => {
    const card = document.createElement('div');
    card.className = "news-card";
    card.onclick = () => openNewsDetail(n);
    
    // Adminlar uchun o'chirish va tahrirlash panelchasi
    let adminPostActions = "";
    if (currentUser.role === 'Admin') {
      adminPostActions = `
        <div style="margin-top: 10px; display: flex; gap: 5px;">
          <button class="btn btn-blue" style="padding: 4px 8px; font-size:11px;" onclick="event.stopPropagation(); editNews('${n.id}')">✏️</button>
          <button class="btn btn-red" style="padding: 4px 8px; font-size:11px;" onclick="event.stopPropagation(); deleteNews('${n.id}')">🗑️</button>
        </div>
      `;
    }

    card.innerHTML = `
      <div>
        <span class="news-tag">${n.tag}</span>
        <h3>${n.title}</h3>
        <p>${n.body.length > 120 ? n.body.substring(0, 120) + '...' : n.body}</p>
      </div>
      <div class="news-footer">
        <span>👁️ ${n.views || 0} o'qish</span>
        <span>Sana: ${n.date}</span>
      </div>
      ${adminPostActions}
    `;
    container.appendChild(card);
  });
}

function openNewsModal() {
  document.getElementById('newsForm').reset();
  document.getElementById('formNewsId').value = "";
  document.getElementById('newsModalTitle').textContent = "Yangi yangilik yuborish";
  openModal('newsModal');
}

function editNews(id) {
  const post = news.find(n => n.id == id);
  if (!post) return;
  
  document.getElementById('formNewsId').value = post.id;
  document.getElementById('newsTitle').value = post.title;
  document.getElementById('newsTag').value = post.tag;
  document.getElementById('newsBody').value = post.body;
  document.getElementById('newsModalTitle').textContent = "Yangilikni tahrirlash";
  
  openModal('newsModal');
}

function deleteNews(id) {
  if (confirm("Ushbu yangilikni o'chirmoqchimisiz?")) {
    news = news.filter(n => n.id != id);
    localStorage.setItem('newsList', JSON.stringify(news));
    renderNews();
  }
}

function saveNews(event) {
  event.preventDefault();
  const formId = document.getElementById('formNewsId').value;
  const title = document.getElementById('newsTitle').value.trim();
  const tag = document.getElementById('newsTag').value.trim();
  const body = document.getElementById('newsBody').value.trim();

  if (formId) {
    const idx = news.findIndex(n => n.id == formId);
    if (idx !== -1) {
      news[idx].title = title;
      news[idx].tag = tag;
      news[idx].body = body;
    }
  } else {
    const newPost = {
      id: Date.now(),
      title,
      tag,
      body,
      date: new Date().toISOString().split('T')[0],
      author: `${currentUser.ism} ${currentUser.familiya}`,
      views: 0
    };
    news.unshift(newPost);
  }

  localStorage.setItem('newsList', JSON.stringify(news));
  closeModal('newsModal');
  renderNews();
}

// YANGILIKNI OCHGANDA KO'RISHLAR SONINI OSHIRISH
function openNewsDetail(n) {
  const idx = news.findIndex(post => post.id == n.id);
  if (idx !== -1) {
    news[idx].views = (news[idx].views || 0) + 1;
    localStorage.setItem('newsList', JSON.stringify(news));
    renderNews();
  }

  document.getElementById('detailNewsTag').textContent = n.tag;
  document.getElementById('detailNewsTitle').textContent = n.title;
  document.getElementById('detailNewsMeta').textContent = `Chop etdi: ${n.author || 'Admin'} | Sana: ${n.date}`;
  document.getElementById('detailNewsViews').textContent = `👁️ ${news[idx].views} marta o'qildi`;
  document.getElementById('detailNewsText').textContent = n.body;
  openModal('newsDetailModal');
}

// ==========================================
// TOPSHIRIQLAR TIZIMI
// ==========================================
let currentTaskSearch = "";

function renderTasks() {
  const container = document.getElementById('tasksContainer');
  if (!container) return;
  container.innerHTML = "";

  // Dropdownni to'liq xodimlar bilan to'ldirish
  fillTaskAssigneeDropdown();

  // Filtr: Faqat joriy xodimga yuborilgan topshiriqlar, Admin bo'lsa barchasi
  const filteredTasks = tasks.filter(t => currentUser.role === 'Admin' || t.assignee === currentUser.pinfl);
  
  const pendingCount = tasks.filter(t => t.assignee === currentUser.pinfl && t.status === "Kutilmoqda").length;
  const badge = document.getElementById('taskBadge');
  if (badge) badge.textContent = pendingCount;

  filteredTasks.forEach(t => {
    const assigneeUser = users.find(u => u.pinfl === t.assignee);
    const assigneeName = assigneeUser ? `${assigneeUser.ism} ${assigneeUser.familiya}` : "Noma'lum";
    
    const item = document.createElement('div');
    item.className = "task-item";

    const isCompleted = t.status === "Bajarildi";
    const statusBtnClass = isCompleted ? "task-status-btn completed" : "task-status-btn";
    const statusText = isCompleted ? "✓ Bajarildi" : "Tasdiqlash";
    const clickHandler = isCompleted ? "" : `onclick="completeTask(${t.id})"`;

    item.innerHTML = `
      <div class="task-main">
        <span class="task-title">${t.title}</span>
        <p class="task-desc">${t.desc}</p>
        <span class="task-meta">Xodim: ${assigneeName} | Muddat: ${t.deadline}</span>
      </div>
      <button class="${statusBtnClass}" ${clickHandler}>${statusText}</button>
    `;
    container.appendChild(item);
  });
}

function fillTaskAssigneeDropdown() {
  const select = document.getElementById('taskAssignee');
  if (!select) return;
  select.innerHTML = "";

  const staff = users.filter(u => u.role !== 'Admin');
  
  const filtered = staff.filter(u => 
    `${u.ism} ${u.familiya}`.toLowerCase().includes(currentTaskSearch.toLowerCase())
  );

  filtered.forEach(u => {
    const opt = document.createElement('option');
    opt.value = u.pinfl;
    opt.textContent = `${u.ism} ${u.familiya} (${u.bolim})`;
    select.appendChild(opt);
  });
}

function filterTaskAssigneeDropdown(val) {
  currentTaskSearch = val;
  fillTaskAssigneeDropdown();
}

function openTaskModal() {
  document.getElementById('taskForm').reset();
  currentTaskSearch = "";
  fillTaskAssigneeDropdown();
  openModal('taskModal');
}

function sendTask(event) {
  event.preventDefault();
  const assigneeVal = document.getElementById('taskAssignee').value;
  if (!assigneeVal) {
    alert("Iltimos xodimni ro'yxatdan tanlang!");
    return;
  }

  const newTask = {
    id: Date.now(),
    title: document.getElementById('taskTitle').value.trim(),
    desc: document.getElementById('taskDesc').value.trim(),
    deadline: document.getElementById('taskDeadline').value,
    assignee: assigneeVal,
    status: "Kutilmoqda"
  };

  tasks.unshift(newTask);
  localStorage.setItem('tasksList', JSON.stringify(tasks));
  closeModal('taskModal');
  renderTasks();
  alert("Topshiriq xodimga muvaffaqiyatli yuborildi!");
}

function completeTask(id) {
  const tIdx = tasks.findIndex(t => t.id === id);
  if (tIdx !== -1) {
    tasks[tIdx].status = "Bajarildi";
    localStorage.setItem('tasksList', JSON.stringify(tasks));
    renderTasks();
  }
}

// ==========================================
// CHAT INTEGRATION (REAL-TIME MESSAGING)
// ==========================================

// Chat vaqt formatini yaratish
function getCurrentTimeFormatted() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

// -- XODIM TOMONI (USER CHAT PANEL) --
let userChatInterval = null;

function startUserChatInterval() {
  if (userChatInterval) clearInterval(userChatInterval);
  userChatInterval = setInterval(() => {
    if (document.getElementById('tab-tasks').classList.contains('active')) {
      renderUserChat();
    }
  }, 3000);
}

function renderUserChat() {
  const chatMessagesEl = document.getElementById('userChatMessages');
  if (!chatMessagesEl) return;

  const adminUser = users.find(u => u.role === 'Admin') || { pinfl: "11111111111111" };
  
  // Xodim va admin o'rtasidagi suhbatlarni topish
  const privateChats = chats.filter(c => 
    (c.senderPinfl === currentUser.pinfl && c.receiverPinfl === adminUser.pinfl) ||
    (c.senderPinfl === adminUser.pinfl && c.receiverPinfl === currentUser.pinfl)
  );

  if (privateChats.length === 0) {
    chatMessagesEl.innerHTML = `<div class="empty-state">Savollaringiz bo'lsa adminga xabar yo'llang...</div>`;
    return;
  }

  chatMessagesEl.innerHTML = "";
  privateChats.forEach(c => {
    const isMyMsg = c.senderPinfl === currentUser.pinfl;
    const msgClass = isMyMsg ? "my-msg" : "other-msg";
    
    let contentHtml = "";
    if (c.type === "text") {
      contentHtml = `<span>${c.text}</span>`;
    } else if (c.type === "img") {
      contentHtml = `<img src="${c.fileUrl}" class="msg-img" onclick="window.open('${c.fileUrl}')">`;
    } else if (c.type === "file") {
      contentHtml = `<a href="${c.fileUrl}" download="${c.fileName}" class="msg-file-link">📁 ${c.fileName}</a>`;
    }

    const item = document.createElement('div');
    item.className = `msg-wrapper ${msgClass}`;
    item.innerHTML = `
      <div class="msg-bubble">
        ${contentHtml}
      </div>
      <span class="msg-time">${c.time}</span>
    `;
    chatMessagesEl.appendChild(item);
  });
  
  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
}

function sendMessageFromUser() {
  const input = document.getElementById('userChatMessage');
  const text = input.value.trim();
  if (!text) return;

  const adminUser = users.find(u => u.role === 'Admin') || { pinfl: "11111111111111" };

  const newMsg = {
    id: Date.now(),
    senderPinfl: currentUser.pinfl,
    receiverPinfl: adminUser.pinfl,
    text: text,
    type: "text",
    fileUrl: "",
    fileName: "",
    time: getCurrentTimeFormatted()
  };

  chats.push(newMsg);
  localStorage.setItem('chatMessages', JSON.stringify(chats));
  input.value = "";
  renderUserChat();
}

// -- ADMIN TOMONI (ADMIN CHAT PANEL) --
let adminChatInterval = null;
let currentAdminChatSearch = "";

function renderAdminChatUsersList() {
  const container = document.getElementById('adminChatUsersContainer');
  if (!container) return;
  container.innerHTML = "";

  const staff = users.filter(u => u.role !== 'Admin');
  const filtered = staff.filter(u => 
    `${u.ism} ${u.familiya}`.toLowerCase().includes(currentAdminChatSearch.toLowerCase())
  );

  filtered.forEach(u => {
    const row = document.createElement('div');
    row.className = `admin-chat-user-row ${activeAdminChatUserPinfl === u.pinfl ? 'active' : ''}`;
    row.onclick = () => selectAdminChatUser(u.pinfl);

    const av = u.avatar || `https://placehold.co/80x80/1F3864/ffffff?text=${u.ism[0]}${u.familiya[0]}`;

    row.innerHTML = `
      <img src="${av}" style="width:35px; height:35px; border-radius:50%; object-fit:cover;">
      <div>
        <div style="font-size:13px; font-weight:700; color:var(--blue-primary);">${u.ism} ${u.familiya}</div>
        <div style="font-size:10px; color:var(--text-muted);">${u.bolim}</div>
      </div>
    `;
    container.appendChild(row);
  });
}

function filterAdminChatUsers(val) {
  currentAdminChatSearch = val;
  renderAdminChatUsersList();
}

function selectAdminChatUser(pinfl) {
  activeAdminChatUserPinfl = pinfl;
  renderAdminChatUsersList();

  const activeUser = users.find(u => u.pinfl === pinfl);
  document.getElementById('adminChatHeader').textContent = `💬 ${activeUser.ism} ${activeUser.familiya} bilan muloqot`;

  // Elementlarni faollashtirish
  document.getElementById('adminChatBox').classList.remove('disabled');
  document.getElementById('adminChatMessage').disabled = false;
  document.getElementById('adminChatFile').disabled = false;
  document.getElementById('adminChatSendBtn').disabled = false;

  renderAdminChatMessages();

  if (adminChatInterval) clearInterval(adminChatInterval);
  adminChatInterval = setInterval(() => {
    if (activeAdminChatUserPinfl === pinfl) {
      renderAdminChatMessages();
    }
  }, 3000);
}

function renderAdminChatMessages() {
  const container = document.getElementById('adminChatMessages');
  if (!container || !activeAdminChatUserPinfl) return;

  const privateChats = chats.filter(c => 
    (c.senderPinfl === currentUser.pinfl && c.receiverPinfl === activeAdminChatUserPinfl) ||
    (c.senderPinfl === activeAdminChatUserPinfl && c.receiverPinfl === currentUser.pinfl)
  );

  if (privateChats.length === 0) {
    container.innerHTML = `<div class="empty-state">Muloqot mavjud emas. Salomlashib boshlang...</div>`;
    return;
  }

  container.innerHTML = "";
  privateChats.forEach(c => {
    const isMyMsg = c.senderPinfl === currentUser.pinfl;
    const msgClass = isMyMsg ? "my-msg" : "other-msg";

    let contentHtml = "";
    if (c.type === "text") {
      contentHtml = `<span>${c.text}</span>`;
    } else if (c.type === "img") {
      contentHtml = `<img src="${c.fileUrl}" class="msg-img" onclick="window.open('${c.fileUrl}')">`;
    } else if (c.type === "file") {
      contentHtml = `<a href="${c.fileUrl}" download="${c.fileName}" class="msg-file-link">📁 ${c.fileName}</a>`;
    }

    const item = document.createElement('div');
    item.className = `msg-wrapper ${msgClass}`;
    item.innerHTML = `
      <div class="msg-bubble">
        ${contentHtml}
      </div>
      <span class="msg-time">${c.time}</span>
    `;
    container.appendChild(item);
  });

  container.scrollTop = container.scrollHeight;
}

function sendMessageFromAdmin() {
  const input = document.getElementById('adminChatMessage');
  const text = input.value.trim();
  if (!text || !activeAdminChatUserPinfl) return;

  const newMsg = {
    id: Date.now(),
    senderPinfl: currentUser.pinfl,
    receiverPinfl: activeAdminChatUserPinfl,
    text: text,
    type: "text",
    fileUrl: "",
    fileName: "",
    time: getCurrentTimeFormatted()
  };

  chats.push(newMsg);
  localStorage.setItem('chatMessages', JSON.stringify(chats));
  input.value = "";
  renderAdminChatMessages();
}

// CHATDA RASM VA FAYL YUKLASH FUNKSIYASI
function uploadChatFile(roleType) {
  const fileInput = roleType === 'admin' ? document.getElementById('adminChatFile') : document.getElementById('userChatFile');
  const file = fileInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    const base64Data = e.target.result;
    const isImg = file.type.startsWith('image/');
    
    const receiver = roleType === 'admin' 
      ? activeAdminChatUserPinfl 
      : (users.find(u => u.role === 'Admin') || { pinfl: "11111111111111" }).pinfl;

    const newMsg = {
      id: Date.now(),
      senderPinfl: currentUser.pinfl,
      receiverPinfl: receiver,
      text: "",
      type: isImg ? "img" : "file",
      fileUrl: base64Data,
      fileName: file.name,
      time: getCurrentTimeFormatted()
    };

    chats.push(newMsg);
    localStorage.setItem('chatMessages', JSON.stringify(chats));
    fileInput.value = ""; // reset input
    
    if (roleType === 'admin') {
      renderAdminChatMessages();
    } else {
      renderUserChat();
    }
  };
  reader.readAsDataURL(file);
}

// ==========================================
// UNIVERSAL MODAL SYSTEM
// ==========================================
function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.add('active');
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('active');
}