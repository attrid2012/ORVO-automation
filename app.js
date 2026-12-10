let mode = "login";

let currentUser = null;

let selectedIndustry = "";

let tasks = JSON.parse(localStorage.getItem("orvo_tasks") || "[]");

let clients = JSON.parse(localStorage.getItem("orvo_clients") || "[]");

let workflows = JSON.parse(localStorage.getItem("orvo_workflows") || "{}");


// SCREEN MANAGEMENT

function showScreen(id) {

    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.add("hidden");
    });

    document.getElementById(id).classList.remove("hidden");

}


// LOGIN AND SIGNUP

function setMode(value) {

    mode = value;

    document.getElementById("signupFields")
        .classList.toggle("hidden", value !== "signup");

    document.getElementById("loginTab")
        .classList.toggle("active", value === "login");

    document.getElementById("signupTab")
        .classList.toggle("active", value === "signup");

}


function authenticate() {

    const email = document.getElementById("email").value.trim();

    const password = document.getElementById("password").value;

    const message = document.getElementById("authMessage");

    const users = JSON.parse(localStorage.getItem("orvo_users") || "{}");

    if (!email || !password) {
        message.textContent = "Please enter email and password.";
        return;
    }

    if (mode === "signup") {

        const name = document.getElementById("name").value.trim();

        if (!name) {
            message.textContent = "Please enter your name.";
            return;
        }

        if (users[email]) {
            message.textContent = "Account already exists.";
            return;
        }

        users[email] = {
            name,
            password
        };

        localStorage.setItem("orvo_users", JSON.stringify(users));

        currentUser = { email, name };

        localStorage.setItem("orvo_session", JSON.stringify(currentUser));

        showScreen("industry");

    } else {

        if (!users[email] || users[email].password !== password) {
            message.textContent = "Incorrect email or password.";
            return;
        }

        currentUser = {
            email,
            name: users[email].name
        };

        localStorage.setItem("orvo_session", JSON.stringify(currentUser));

        selectedIndustry = localStorage.getItem("orvo_industry_" + email) || "";

        if (selectedIndustry) {
            openDashboard();
        } else {
            showScreen("industry");
        }

    }

}


// INDUSTRY

function selectIndustry(industry) {

    selectedIndustry = industry;

    localStorage.setItem(
        "orvo_industry_" + currentUser.email,
        industry
    );

    openDashboard();

}


// DASHBOARD

function openDashboard() {

    showScreen("dashboard");

    document.getElementById("userName").textContent = currentUser.name;

    document.querySelector(".avatar").textContent =
        currentUser.name.charAt(0).toUpperCase();

    document.getElementById("settingsUser").textContent =
        "Account: " + currentUser.email;

    document.getElementById("settingsIndustry").textContent =
        "Industry: " + selectedIndustry;

    navigate("overview");

}


// NAVIGATION

function navigate(page) {

    document.querySelectorAll(".page").forEach(p => {
        p.classList.add("hidden");
    });

    document.getElementById(page + "Page").classList.remove("hidden");

    const titles = {
        overview: "Overview",
        tasks: "Tasks",
        clients: "Clients",
        workflows: "Automations",
        reports: "Reports",
        settings: "Settings"
    };

    document.getElementById("pageTitle").textContent = titles[page];

    if (page === "overview") updateStats();

    if (page === "tasks") renderTasks();

    if (page === "clients") renderClients();

    if (page === "workflows") renderWorkflows();

    if (page === "reports") updateStats();

}


// TASK MANAGEMENT

function addTask() {

    const input = document.getElementById("taskInput");

    const value = input.value.trim();

    if (!value) return;

    tasks.push({
        id: Date.now(),
        title: value,
        completed: false
    });

    saveTasks();

    input.value = "";

    renderTasks();

}


function renderTasks() {

    const list = document.getElementById("taskList");

    list.innerHTML = "";

    tasks.forEach(task => {

        const item = document.createElement("div");

        item.className = "data-item";

        const title = document.createElement("span");

        title.textContent = task.title;

        if (task.completed) title.className = "done";

        const actions = document.createElement("div");

        const complete = document.createElement("button");

        complete.textContent = task.completed ? "Undo" : "Complete";

        complete.onclick = () => toggleTask(task.id);

        const remove = document.createElement("button");

        remove.textContent = "Delete";

        remove.style.marginLeft = "8px";

        remove.onclick = () => deleteTask(task.id);

        actions.append(complete, remove);

        item.append(title, actions);

        list.appendChild(item);

    });

    updateStats();

}


function toggleTask(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {
            task.completed = !task.completed;
        }

        return task;

    });

    saveTasks();

    renderTasks();

}


function deleteTask(id) {

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();

    renderTasks();

}


function saveTasks() {

    localStorage.setItem("orvo_tasks", JSON.stringify(tasks));

}


// CLIENT MANAGEMENT

function addClient() {

    const input = document.getElementById("clientInput");

    const value = input.value.trim();

    if (!value) return;

    clients.push({
        id: Date.now(),
        name: value
    });

    localStorage.setItem("orvo_clients", JSON.stringify(clients));

    input.value = "";

    renderClients();

}


function renderClients() {

    const list = document.getElementById("clientList");

    list.innerHTML = "";

    clients.forEach(client => {

        const item = document.createElement("div");

        item.className = "data-item";

        const name = document.createElement("span");

        name.textContent = client.name;

        const remove = document.createElement("button");

        remove.textContent = "Delete";

        remove.onclick = () => {

            clients = clients.filter(c => c.id !== client.id);

            localStorage.setItem("orvo_clients", JSON.stringify(clients));

            renderClients();

        };

        item.append(name, remove);

        list.appendChild(item);

    });

    updateStats();

}


// AUTOMATIONS

function toggleWorkflow(name) {

    workflows[name] = !workflows[name];

    localStorage.setItem("orvo_workflows", JSON.stringify(workflows));

    renderWorkflows();

}


function renderWorkflows() {

    document.getElementById("reminderStatus").textContent =
        workflows.reminder ? "Deactivate" : "Activate";

    document.getElementById("trackerStatus").textContent =
        workflows.tracker ? "Deactivate" : "Activate";

    updateStats();

}


// DASHBOARD STATISTICS

function updateStats() {

    const completed = tasks.filter(t => t.completed).length;

    document.getElementById("totalTasks").textContent = tasks.length;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("totalClients").textContent = clients.length;

    document.getElementById("totalWorkflows").textContent =
        Object.values(workflows).filter(Boolean).length;

    const rate = tasks.length
        ? Math.round((completed / tasks.length) * 100)
        : 0;

    document.getElementById("completionRate").textContent = rate + "%";

    document.getElementById("progressBar").style.width = rate + "%";

}


// LOGOUT

function logout() {

    localStorage.removeItem("orvo_session");

    currentUser = null;

    showScreen("splash");

}


// INITIALIZATION

window.addEventListener("load", () => {

    const session = JSON.parse(localStorage.getItem("orvo_session") || "null");

    if (session) {

        currentUser = session;

        selectedIndustry =
            localStorage.getItem("orvo_industry_" + currentUser.email) || "";

        if (selectedIndustry) {
            openDashboard();
        } else {
            showScreen("industry");
        }

    } else {

        showScreen("splash");

    }

});
