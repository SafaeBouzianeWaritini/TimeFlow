// Sélections des éléments HTML
const taskForm = document.getElementById('task-form');
const tasksContainer = document.getElementById('tasks-container');

// Éléments du Dashboard
const totalTasksEl = document.getElementById('total-tasks');
const pendingTasksEl = document.getElementById('pending-tasks');
const finishedTasksEl = document.getElementById('finished-tasks');

/**
 * 1. CHARGER LES TÂCHES
 * Récupère les données depuis le backend MySQL
 */
async function fetchTasks() {
    try {
        const res = await fetch('/api/tasks');
        const tasks = await res.json();
        
        // Mettre à jour les compteurs du dashboard
        updateDashboard(tasks);
        // Afficher les cartes de tâches
        displayTasks(tasks);
    } catch (err) {
        console.error("Erreur lors de la récupération des tâches:", err);
    }
}

/**
 * 2. METTRE À JOUR LE DASHBOARD
 * Calcule les statistiques en temps réel
 */
function updateDashboard(tasks) {
    const total = tasks.length;
    const finished = tasks.filter(t => t.status === 'done').length;
    const pending = total - finished;

    if (totalTasksEl) totalTasksEl.textContent = total;
    if (pendingTasksEl) pendingTasksEl.textContent = pending;
    if (finishedTasksEl) finishedTasksEl.textContent = finished;
}

/**
 * 3. AFFICHER LES TÂCHES
 * Génère le HTML pour chaque tâche avec le design moderne
 */
function displayTasks(tasks) {
    tasksContainer.innerHTML = ''; // Nettoyer le conteneur

    if (tasks.length === 0) {
        tasksContainer.innerHTML = '<p style="text-align:center; grid-column: 1/-1; opacity:0.6;">Aucune tâche pour le moment. Commencez par en ajouter une !</p>';
        return;
    }

    tasks.forEach(task => {
        const isDone = task.status === 'done';
        const date = task.deadline 
            ? new Date(task.deadline).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute:'2-digit' })
            : 'Pas de date';
        
        const card = document.createElement('div');
        card.className = `task-card ${isDone ? 'completed' : ''}`;
        
        card.innerHTML = `
            <div class="card-tags">
                <span class="tag">${task.category}</span>
                <span class="tag priority-${task.priority}">${task.priority}</span>
            </div>
            <h3 style="${isDone ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${task.title}</h3>
            <p>🕒 ${date}</p>
            
            <div class="card-actions">
                <button class="btn-update" onclick="toggleStatus(${task.id}, '${task.status}')">
                    ${isDone ? '↩️ Rétablir' : '✅ Terminer'}
                </button>
                <button class="btn-delete" onclick="deleteTask(${task.id})">Supprimer</button>
            </div>
        `;
        tasksContainer.appendChild(card);
    });
}

/**
 * 4. AJOUTER UNE TÂCHE
 */
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
        title: document.getElementById('task-title').value,
        category: document.getElementById('task-category').value,
        priority: document.getElementById('task-priority').value,
        deadline: document.getElementById('task-deadline').value
    };

    try {
        await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        taskForm.reset();
        fetchTasks(); // Recharger les données et le dashboard
    } catch (err) {
        console.error("Erreur lors de l'ajout:", err);
    }
});

/**
 * 5. CHANGER LE STATUT (UPDATE)
 */
async function toggleStatus(id, currentStatus) {
    const newStatus = currentStatus === 'todo' ? 'done' : 'todo';
    
    try {
        await fetch(`/api/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });
        fetchTasks(); // Actualise tout
    } catch (err) {
        console.error("Erreur lors de la mise à jour:", err);
    }
}

/**
 * 6. SUPPRIMER UNE TÂCHE
 */
async function deleteTask(id) {
    if (confirm('Voulez-vous vraiment supprimer cette tâche ?')) {
        try {
            await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
            fetchTasks();
        } catch (err) {
            console.error("Erreur lors de la suppression:", err);
        }
    }
}

// Lancement initial au chargement de la page
document.addEventListener('DOMContentLoaded', fetchTasks);

// Pomodoro
let timer;
let timeLeft = 25 * 60; // 25 minutes en secondes
let isRunning = false;

const timerDisplay = document.getElementById('timer');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');

function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function startTimer() {
    if (isRunning) {
        clearInterval(timer);
        startBtn.textContent = "Démarrer";
        isRunning = false;
    } else {
        isRunning = true;
        startBtn.textContent = "Pause";
        timer = setInterval(() => {
            timeLeft--;
            updateDisplay();
            if (timeLeft <= 0) {
                clearInterval(timer);
                alert("Temps écoulé ! Prenez une pause.");
                resetTimer();
            }
        }, 1000);
    }
}

function resetTimer() {
    clearInterval(timer);
    isRunning = false;
    timeLeft = 25 * 60;
    startBtn.textContent = "Démarrer";
    updateDisplay();
}

function setTimer(minutes) {
    clearInterval(timer);
    isRunning = false;
    timeLeft = minutes * 60;
    startBtn.textContent = "Démarrer";
    
    // Gérer l'état actif des boutons
    document.querySelectorAll('.btn-mode').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    updateDisplay();
}

startBtn.addEventListener('click', startTimer);
resetBtn.addEventListener('click', resetTimer);