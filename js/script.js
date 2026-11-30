// InkSpace Blog Application - frontend demo using browser localStorage

const USERS_KEY = "inkspace_users";
const CURRENT_USER_KEY = "inkspace_current_user";
const POSTS_KEY = "inkspace_posts";

function readData(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
}
function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem(CURRENT_USER_KEY)); }
  catch { return null; }
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}
function showMessage(id, message, isError = false) {
  const element = document.getElementById(id);
  if (element) {
    element.textContent = message;
    element.style.color = isError ? "#b42318" : "#7b3f82";
  }
}

// Registration
const registerForm = document.getElementById("register-form");
if (registerForm) {
  registerForm.addEventListener("submit", event => {
    event.preventDefault();
    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim().toLowerCase();
    const password = document.getElementById("register-password").value;
    const users = readData(USERS_KEY);

    if (users.some(user => user.email === email)) {
      showMessage("register-message", "An account with this email already exists.", true);
      return;
    }
    users.push({ name, email, password });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ name, email }));
    window.location.href = "dashboard.html";
  });
}

// Login
const loginForm = document.getElementById("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", event => {
    event.preventDefault();
    const email = document.getElementById("login-email").value.trim().toLowerCase();
    const password = document.getElementById("login-password").value;
    const user = readData(USERS_KEY).find(item => item.email === email && item.password === password);

    if (!user) {
      showMessage("login-message", "Email or password is incorrect. Please register first if you are new.", true);
      return;
    }
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({ name: user.name, email: user.email }));
    window.location.href = "dashboard.html";
  });
}

// Create and publish a blog
const blogForm = document.getElementById("blog-form");
if (blogForm) {
  blogForm.addEventListener("submit", event => {
    event.preventDefault();
    const user = getCurrentUser();
    if (!user) {
      showMessage("blog-message", "Please login or register before publishing.", true);
      setTimeout(() => window.location.href = "login.html", 1200);
      return;
    }
    const posts = readData(POSTS_KEY);
    posts.unshift({
      id: Date.now(),
      title: document.getElementById("blog-title").value.trim(),
      category: document.getElementById("blog-category").value,
      excerpt: document.getElementById("blog-excerpt").value.trim(),
      content: document.getElementById("blog-content").value.trim(),
      author: user.name,
      email: user.email,
      date: new Date().toLocaleDateString()
    });
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts));
    window.location.href = "dashboard.html";
  });
}

function createBlogCard(post) {
  return `<article class="blog-card">
    <span class="blog-category">${escapeHTML(post.category)}</span>
    <h3>${escapeHTML(post.title)}</h3>
    <p>${escapeHTML(post.excerpt)}</p>
    <div class="blog-meta">By ${escapeHTML(post.author)} · ${escapeHTML(post.date)}</div>
  </article>`;
}

// Home page: show all published posts
const blogList = document.getElementById("blog-list");
if (blogList) {
  const posts = readData(POSTS_KEY);
  blogList.innerHTML = posts.length
    ? posts.map(createBlogCard).join("")
    : '<div class="empty-state"><strong>No stories yet.</strong><br>Be the first to publish a blog!</div>';
}

// Dashboard: show only the signed-in user's posts
const dashboardList = document.getElementById("dashboard-list");
if (dashboardList) {
  const user = getCurrentUser();
  if (!user) {
    dashboardList.innerHTML = '<div class="empty-state">Please <a class="text-link" href="login.html">login</a> to view your dashboard.</div>';
  } else {
    document.getElementById("welcome-user").textContent = `Welcome, ${user.name}! Here are your published stories.`;
    const myPosts = readData(POSTS_KEY).filter(post => post.email === user.email);
    document.getElementById("post-count").textContent = myPosts.length;
    dashboardList.innerHTML = myPosts.length
      ? myPosts.map(createBlogCard).join("")
      : '<div class="empty-state"><strong>You have not published any blogs yet.</strong><br><a class="text-link" href="create-blog.html">Write your first blog →</a></div>';
  }
}

// Logout
const logoutButton = document.getElementById("logout-button");
if (logoutButton) {
  logoutButton.addEventListener("click", () => {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.href = "index.html";
  });
}
