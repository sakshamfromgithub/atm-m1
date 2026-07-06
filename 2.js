// Initialize Users
if (!localStorage.getItem("users")) {
  localStorage.setItem(
    "users",
    JSON.stringify([
      {
        card: "12345678",
        pin: "1234",
        balance: 10000,
        transactions: [],
        attempts: 0,
      },
      {
        card: "87654321",
        pin: "4321",
        balance: 5000,
        transactions: [],
        attempts: 0,
      },
    ]),
  );
}

let currentUser = null;

// Helpers
function getUsers() {
  return JSON.parse(localStorage.getItem("users"));
}

function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

function showScreen(id) {
  document
    .querySelectorAll(".screen")
    .forEach((s) => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function back() {
  showScreen("dashboard");
}

function msg(id, text) {
  document.getElementById(id).innerText = text;
}

// Login
function login() {
  let card = document.getElementById("card").value;
  let pin = document.getElementById("pin").value;
  let users = getUsers();

  let user = users.find((u) => u.card === card);

  if (!user) return msg("login-error", "Invalid Card");

  if (user.attempts >= 3) return msg("login-error", "Account Locked");

  if (user.pin === pin) {
    user.attempts = 0;
    currentUser = user;
    localStorage.setItem("session", card);
    saveUsers(users);
    showScreen("dashboard");
  } else {
    user.attempts++;
    saveUsers(users);
    msg("login-error", "Wrong PIN");
  }
}

// Logout
function logout() {
  localStorage.removeItem("session");
  location.reload();
}

// Withdraw
function withdraw() {
  let amt = Number(document.getElementById("withdraw-amount").value);
  let users = getUsers();

  if (amt <= 0 || amt % 100 !== 0) return msg("withdraw-msg", "Invalid Amount");

  if (amt > currentUser.balance)
    return msg("withdraw-msg", "Insufficient Balance");

  currentUser.balance -= amt;
  currentUser.transactions.push({
    type: "Withdraw",
    amt,
    date: new Date().toLocaleString(),
  });

  updateUser(users);
  msg("withdraw-msg", "Success");
}

// Deposit
function deposit() {
  let amt = Number(document.getElementById("deposit-amount").value);
  let users = getUsers();

  if (amt <= 0) return msg("deposit-msg", "Invalid Amount");

  currentUser.balance += amt;
  currentUser.transactions.push({
    type: "Deposit",
    amt,
    date: new Date().toLocaleString(),
  });

  updateUser(users);
  msg("deposit-msg", "Success");
}

// Balance
function showBalance() {
  document.getElementById("output-title").innerText = "Balance";
  document.getElementById("output-data").innerText = "₹ " + currentUser.balance;
  showScreen("output");
}

// Statement
function showStatement() {
  let data = currentUser.transactions
    .slice(-5)
    .map((t) => `${t.type} ₹${t.amt} (${t.date})`)
    .join("<br>");

  document.getElementById("output-title").innerText = "Mini Statement";
  document.getElementById("output-data").innerHTML = data || "No Transactions";

  showScreen("output");
}

// Change PIN
function changePin() {
  let oldPin = document.getElementById("old-pin").value;
  let newPin = document.getElementById("new-pin").value;
  let users = getUsers();

  if (oldPin !== currentUser.pin) return msg("pin-msg", "Wrong PIN");

  currentUser.pin = newPin;
  updateUser(users);

  msg("pin-msg", "PIN Updated");
}

// Update User
function updateUser(users) {
  let index = users.findIndex((u) => u.card === currentUser.card);
  users[index] = currentUser;
  saveUsers(users);
}
