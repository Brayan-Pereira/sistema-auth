let currentUser = null;

const defaultUsersDB = {
  "bp410794@gmail.com": { password: "admin123", role: "admin" },
  "user@gmail.com": { password: "user123", role: "user" }
};

let usersDB = loadUsersDB();
let logs = loadLogs();

function loadLogs() {
  const stored = localStorage.getItem('logs');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.warn('Erro ao ler logs do localStorage.', e);
    }
  }
  return [];
}

function saveLogs() {
  localStorage.setItem('logs', JSON.stringify(logs));
}

function addLog(action, details = '') {
  const timestamp = new Date().toLocaleString();
  logs.push({ timestamp, action, details });
  saveLogs();
}

function loadUsersDB() {
  const stored = localStorage.getItem('usersDB');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.warn('Erro ao ler usersDB do localStorage, usando padrão.', e);
    }
  }
  localStorage.setItem('usersDB', JSON.stringify(defaultUsersDB));
  return JSON.parse(JSON.stringify(defaultUsersDB));
}

function saveUsersDB() {
  localStorage.setItem('usersDB', JSON.stringify(usersDB));
}


function handleCredentialResponse(response) {
  const data = parseJwt(response.credential);
  const email = data.email;

  if (usersDB[email]) {
    currentUser = { email, role: usersDB[email].role };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    addLog('Login Google', `Usuário: ${email}`);
    showUserArea();
  } else {
    addLog('Tentativa Login Google falhada', `Email não registrado: ${email}`);
    showDenied();
  }
}

function normalizeEmail(inputEmail) {
  return inputEmail.trim().toLowerCase();
}

function setStatus(message, type = 'success') {
  const status = document.getElementById('statusMessage');
  if (!status) return;
  status.innerText = message;
  status.className = `status-message ${type}`;
  status.classList.remove('hidden');
}

function clearStatus() {
  const status = document.getElementById('statusMessage');
  if (!status) return;
  status.innerText = '';
  status.className = 'status-message hidden';
}

function handleLocalLogin(event) {
  event.preventDefault();
  const email = normalizeEmail(document.getElementById('email').value);
  const password = document.getElementById('password').value;

  clearStatus();
  console.info('Tentativa de login:', email, 'usersDB:', Object.keys(usersDB));

  if (usersDB[email] && usersDB[email].password === password) {
    currentUser = { email, role: usersDB[email].role };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    addLog('Login Local', `Usuário: ${email}`);
    setStatus('Login efetuado com sucesso!', 'success');
    showUserArea();
  } else {
    addLog('Tentativa Login Local falhada', `Email: ${email}`);
    setStatus('Email ou senha incorretos. Confira se o cadastro foi feito com o mesmo email e senha.', 'error');
  }
}

function saveAndSyncUsersDB() {
  saveUsersDB();
}

function parseJwt(token) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
  }).join(''));

  return JSON.parse(jsonPayload);
}

function showUserArea() {
  hideAll();
  clearStatus();
  document.getElementById('userEmail').innerText = currentUser.email + " (" + currentUser.role + ")";
  document.getElementById('userArea').classList.remove('hidden');
}

function showAdmin() {
  hideAll();
  clearStatus();
  document.getElementById('adminArea').classList.remove('hidden');
  renderUsersTable();
}

function goAdmin() {
  if (currentUser.role === 'admin') {
    hideAll();
    document.getElementById('adminArea').classList.remove('hidden');
    renderUsersTable();
  } else {
    showDenied();
  }
}

function renderUsersTable() {
  const tbody = document.getElementById('usersTableBody');
  tbody.innerHTML = '';
  for (const email in usersDB) {
    const user = usersDB[email];
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${email}</td>
      <td>${user.role}</td>
      <td>
        <button class="action-btn change-role" onclick="changeRole('${email}')">Alterar Papel</button>
        <button class="action-btn remove-user" onclick="removeUser('${email}')">Remover</button>
      </td>
    `;
    tbody.appendChild(row);
  }
}

function changeRole(email) {
  const newRole = prompt('Novo papel (admin/user):', usersDB[email].role);
  if (newRole === 'admin' || newRole === 'user') {
    usersDB[email].role = newRole;
    saveUsersDB();
    addLog('Alteração de Papel', `Usuário: ${email}, Novo papel: ${newRole}`);
    renderUsersTable();
    alert('Papel alterado.');
  } else {
    alert('Papel inválido.');
  }
}

function removeUser(email) {
  if (confirm(`Remover usuário ${email}?`)) {
    delete usersDB[email];
    saveUsersDB();
    addLog('Remoção de Usuário', `Usuário removido: ${email}`);
    renderUsersTable();
    alert('Usuário removido.');
  }
}

function viewLogs() {
  hideAll();
  document.getElementById('logsScreen').classList.remove('hidden');
  renderLogs();
}

function renderLogs() {
  const logsContent = document.getElementById('logsContent');
  logsContent.innerHTML = '';
  if (logs.length === 0) {
    logsContent.innerHTML = '<p>Nenhum log registrado ainda.</p>';
    return;
  }
  const ul = document.createElement('ul');
  logs.forEach(log => {
    const li = document.createElement('li');
    li.textContent = `${log.timestamp} - ${log.action}: ${log.details}`;
    ul.appendChild(li);
  });
  logsContent.appendChild(ul);
}

function showDenied() {
  hideAll();
  setStatus('Acesso negado. Você não tem permissão para esta área.', 'error');
  document.getElementById('denied').classList.remove('hidden');
}

function hideAll() {
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('registerScreen').classList.add('hidden');
  document.getElementById('userArea').classList.add('hidden');
  document.getElementById('adminArea').classList.add('hidden');
  document.getElementById('denied').classList.add('hidden');
  document.getElementById('logsScreen').classList.add('hidden');
}

function showRegister() {
  hideAll();
  document.getElementById('registerScreen').classList.remove('hidden');
}

function showLogin() {
  hideAll();
  document.getElementById('loginScreen').classList.remove('hidden');
}

async function handleRegister(event) {
  event.preventDefault();
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const confirmPassword = document.getElementById('regConfirmPassword').value;

  if (password !== confirmPassword) {
    setStatus('Senhas não coincidem.', 'error');
    return;
  }

  const normalizedEmail = normalizeEmail(email);

  if (usersDB[normalizedEmail]) {
    setStatus('Email já cadastrado.', 'error');
    return;
  }

  // Validar formato de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalizedEmail)) {
    setStatus('Formato de email inválido.', 'error');
    return;
  }

  // Validar se email é real
  const isValid = await validateRealEmail(email);
  if (!isValid) {
    setStatus('Email não é válido ou não existe.', 'error');
    return;
  }

  // Cadastrar usuário
  usersDB[normalizedEmail] = { password, role: 'user' };
  saveUsersDB();
  console.info('Registro gravado em usersDB:', normalizedEmail, usersDB);
  addLog('Cadastro', `Novo usuário: ${normalizedEmail}`);
  setStatus('Cadastro realizado com sucesso! Faça login.', 'success');
  showLogin();
}

function debugUsersDB() {
  console.log('usersDB atual:', usersDB);
  console.log('usersDB localStorage:', localStorage.getItem('usersDB'));
}

function logout() {
  console.log('Logout chamado');
  addLog('Logout', `Usuário: ${currentUser ? currentUser.email : 'N/A'}`);
  currentUser = null;
  localStorage.removeItem('currentUser');
  console.log('currentUser removido do localStorage');
  location.reload();
}

async function validateRealEmail(email) {
  try {
    const response = await fetch(`https://isitarealemail.com/api/email/validate?email=${encodeURIComponent(email)}`);
    const data = await response.json();
    return data.status === 'valid';
  } catch (error) {
    console.error('Erro na validação de email:', error);
    // Em caso de erro, assumir válido para não bloquear
    return true;
  }
}

window.onload = function () {
  const savedUser = localStorage.getItem('currentUser');
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    showUserArea();
    return;
  }

  showLogin();

  google.accounts.id.initialize({
    client_id: "508554553366-htjavrcvs1aqm0ralgb7pis35eukh2r1.apps.googleusercontent.com",
    callback: handleCredentialResponse
  });

  google.accounts.id.renderButton(
    document.getElementById("loginDiv"),
    { theme: "filled_blue", size: "large", width: "250" }
  );
};