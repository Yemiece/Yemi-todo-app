/* =========================================
   MY DAILY ACTIVITIES — APP LOGIC
   ========================================= */

const STORAGE_KEY = "myDailyActivitiesTasks";
let tasks = loadTasks();
let editingId = null;

// ----- DOM references -----
const taskForm = document.getElementById("taskForm");
const taskIdField = document.getElementById("taskId");
const taskDescriptionField = document.getElementById("taskDescription");
const wordCountLabel = document.getElementById("wordCount");
const dueDateField = document.getElementById("dueDate");
const dueTimeField = document.getElementById("dueTime");
const priorityField = document.getElementById("priority");
const statusField = document.getElementById("status");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const taskTableBody = document.getElementById("taskTableBody");
const emptyMessage = document.getElementById("emptyMessage");
const printBtn = document.getElementById("printBtn");

// ----- Init -----
document.addEventListener("DOMContentLoaded", () => {
  renderTasks();
});

// ----- Word count limiter (50 words max) -----
taskDescriptionField.addEventListener("input", () => {
  const words = taskDescriptionField.value.trim().split(/\s+/).filter(Boolean);

  if (words.length > 50) {
    taskDescriptionField.value = words.slice(0, 50).join(" ");
  }

  const currentCount = taskDescriptionField.value.trim().split(/\s+/).filter(Boolean).length;
  wordCountLabel.textContent = `${currentCount} / 50 words`;
  wordCountLabel.classList.toggle("limit-reached", currentCount >= 50);
});

// ----- Form submit (Add or Update) -----
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const taskData = {
    id: editingId || Date.now().toString(),
    description: taskDescriptionField.value.trim(),
    dueDate: dueDateField.value,       // stored as YYYY-MM-DD
    dueTime: dueTimeField.value,       // stored as HH:MM
    priority: priorityField.value,
    status: statusField.value
  };

  if (!taskData.description || !taskData.dueDate || !taskData.dueTime || !taskData.priority || !taskData.status) {
    alert("Please fill in all fields before saving the task.");
    return;
  }

  if (editingId) {
    const index = tasks.findIndex(t => t.id === editingId);
    if (index !== -1) tasks[index] = taskData;
  } else {
    tasks.push(taskData);
  }

  saveTasks();
  renderTasks();
  resetForm();
});

cancelEditBtn.addEventListener("click", resetForm);

printBtn.addEventListener("click", () => window.print());

// ----- Render table -----
function renderTasks() {
  taskTableBody.innerHTML = "";

  if (tasks.length === 0) {
    emptyMessage.style.display = "block";
  } else {
    emptyMessage.style.display = "none";
  }

  tasks
    .slice()
    .sort((a, b) => new Date(a.dueDate + "T" + a.dueTime) - new Date(b.dueDate + "T" + b.dueTime))
    .forEach((task, index) => {
      const row = document.createElement("tr");

      row.innerHTML = `
        <td>${index + 1}</td>
        <td class="task-cell">${escapeHtml(task.description)}</td>
        <td>${formatDate(task.dueDate)}</td>
        <td>${formatTime(task.dueTime)}</td>
        <td>${priorityBadge(task.priority)}</td>
        <td class="status-cell status-${task.status.replace(/\s+/g, "-")}">${statusDisplay(task.status)}</td>
        <td class="no-print">
          <button class="btn btn-edit" onclick="editTask('${task.id}')">Edit</button>
          <button class="btn btn-delete" onclick="deleteTask('${task.id}')">Delete</button>
        </td>
      `;

      taskTableBody.appendChild(row);
    });
}

// ----- Edit -----
function editTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  editingId = id;
  taskIdField.value = id;
  taskDescriptionField.value = task.description;
  dueDateField.value = task.dueDate;
  dueTimeField.value = task.dueTime;
  priorityField.value = task.priority;
  statusField.value = task.status;

  const wc = task.description.trim().split(/\s+/).filter(Boolean).length;
  wordCountLabel.textContent = `${wc} / 50 words`;

  submitBtn.textContent = "Update Task";
  cancelEditBtn.style.display = "inline-block";

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ----- Delete -----
function deleteTask(id) {
  if (!confirm("Are you sure you want to delete this task?")) return;
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();

  if (editingId === id) resetForm();
}

// ----- Reset form -----
function resetForm() {
  taskForm.reset();
  taskIdField.value = "";
  editingId = null;
  wordCountLabel.textContent = "0 / 50 words";
  wordCountLabel.classList.remove("limit-reached");
  submitBtn.textContent = "Add Task";
  cancelEditBtn.style.display = "none";
}

// ----- Storage -----
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

// ----- Formatting helpers -----
function formatDate(isoDate) {
  if (!isoDate) return "";
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function formatTime(time24) {
  if (!time24) return "";
  let [hours, minutes] = time24.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${hours}:${minutes.toString().padStart(2, "0")} ${suffix}`;
}

function priorityBadge(priority) {
  const className = "priority-" + priority.replace(/\s+/g, "-");
  return `<span class="priority-badge ${className}">${priority}</span>`;
}

function statusDisplay(status) {
  if (status === "Pending") return "⏳ Pending";
  if (status === "Completed") return "✅ Completed";
  return status;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}