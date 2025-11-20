const start = document.getElementById("start");
const timer = document.getElementById("timer");
const work = document.getElementById("work");
const pause = document.getElementById("pause");
const break1 = document.getElementById("break1");
const reset = document.getElementById("reset");
const pomidorCounter = document.getElementById("pomidor-counter");
const input = document.getElementById("myInput");
const plus = document.getElementById("plus");
const taskListContainer = document.querySelector(".task-list");

const workDoneSound = new Audio("571513__legitcheese__soft-notifications-bell-ding-dong.mp3");
const breakDoneSound = new Audio("740422__anthonyrox__message-notification-3.wav");

workDoneSound.volume = 0.9;
breakDoneSound.volume = 0.5;

const DURATIONS = {
  work: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

let currentMode = "work";
let isPaused = false;
let completedPomodoros = 0;
let tasks = [];
let activeTaskId = null;

let remainingSeconds = DURATIONS[currentMode];
let intervalId = undefined;

timer.textContent = formatTime(remainingSeconds);

start.addEventListener("click", function () {
  isPaused = false;

  // Установить цвета в зависимости от текущего режима
  if (currentMode === "work") {
    work.style.backgroundColor = "#49f25c";
    break1.style.backgroundColor = "white";
  } else {
    work.style.backgroundColor = "white";
    break1.style.backgroundColor = "#ed4e32";
  }

  startTimer();
});

function startTimer() {
  if (intervalId !== undefined) {
    console.log("Таймер уже идёт!");
    return;
  }

  intervalId = setInterval(() => {
    if (remainingSeconds <= 0) {
      clearInterval(intervalId);
      intervalId = undefined;

      if (currentMode === "work") {
        workDoneSound.play();
        completedPomodoros++;

        pomidorCounter.textContent =
          "Tomatos today: " + completedPomodoros + " 🍅";

        saveCounter();

        

        if (activeTaskId !== null) {
          const activeTask = tasks.find((t) => t.id === activeTaskId);
          
          if (activeTask) {
            activeTask.pomodoroCount++;
            saveTasks();
            renderTasks();
            
          }
        }
        if (completedPomodoros % 4 === 0) {
          switchMode("longBreak");
        } else {
          switchMode("shortBreak");
        }
      } else {
        breakDoneSound.play();
        switchMode("work");
      }

      return;
    }

    remainingSeconds--;
    timer.textContent = formatTime(remainingSeconds);
  }, 1000);
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  return `${mm}:${ss}`;
}

pause.addEventListener("click", function () {
  if (intervalId !== undefined) {
    clearInterval(intervalId);
    intervalId = undefined;
    isPaused = true;
  }
});

reset.addEventListener("click", function () {
  // 1. Остановить таймер
  if (intervalId !== undefined) {
    clearInterval(intervalId);
    intervalId = undefined;
  }

  // 2. Сбросить режим и время
  currentMode = "work";
  remainingSeconds = DURATIONS.work;

  // 3. Оба индикатора белые (нейтральное состояние)
  work.style.backgroundColor = "white";
  break1.style.backgroundColor = "white";

  // 4. Обновить отображение времени
  timer.textContent = formatTime(remainingSeconds);

  // 5. Сбросить счётчик помидоров
  completedPomodoros = 0;
  pomidorCounter.textContent = "Tomatos today: 0 🍅";

  // 6. Сбросить флаг паузы (опционально)
  isPaused = false;
});

function switchMode(newMode) {
  if (intervalId !== undefined) {
    clearInterval(intervalId);
    intervalId = undefined;
  }

  currentMode = newMode;

  // 3. Установить новое время
  remainingSeconds = DURATIONS[newMode];

  // 4. Обновить цвета
  if (currentMode === "work") {
    work.style.backgroundColor = "#49f25c";
    break1.style.backgroundColor = "white";
  } else {
    break1.style.backgroundColor = "#ed4e32";
    work.style.backgroundColor = "white";
  }

  timer.textContent = formatTime(remainingSeconds);

  if (!isPaused) {
    startTimer(); // Автозапуск, если НЕ была нажата пауза
  }
}

function addTask() {
  if (input.value.trim() === "") {
    return;
  }

  // 3. Создать объект
  const newTask = {
    id: "task_" + Date.now(),
    title: input.value,
    isDone: false,
    pomodoroCount: 0,
    createdAt: Date.now(),
  };

  tasks.push(newTask);

  input.value = "";

  saveTasks();
  renderTasks();
}

// Повесить на кнопку
plus.addEventListener("click", addTask);

function renderTasks() {
  taskListContainer.innerHTML = "";

  tasks.forEach((task) => {
    const taskDiv = document.createElement("div");
    taskDiv.className = "task";

    if (task.id === activeTaskId) {
      taskDiv.classList.add("active"); // или taskDiv.className = "task active";
    }

    taskDiv.addEventListener("click", function () {
      setActiveTask(task.id);
    });

    // Левая часть: checkbox + title
    const leftPart = document.createElement("div");
    leftPart.className = "task-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.isDone;

    checkbox.onclick = function (event) {
      event.stopPropagation();
      toggleTask(task.id);
    };

    

    const title = document.createElement("span");
    title.textContent = task.title;

    leftPart.appendChild(checkbox);
    leftPart.appendChild(title);

    // ← ПРАВАЯ ЧАСТЬ: pomodoroCount + deleteBtn
    const rightPart = document.createElement("div");
    rightPart.className = "task-right";

    const pomodoroCount = document.createElement("span");
    pomodoroCount.className = "pomodoro-count";
    pomodoroCount.textContent = "🍅×" + task.pomodoroCount;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "×";

    deleteBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      deleteTask(task.id); // передать id задачи
    });

    rightPart.appendChild(pomodoroCount);
    rightPart.appendChild(deleteBtn);

    // Если задача выполнена - зачеркнуть
    if (task.isDone) {
      title.style.textDecoration = "line-through";
    }

    // Собираем всё
    taskDiv.appendChild(leftPart);
    taskDiv.appendChild(rightPart);

    taskListContainer.appendChild(taskDiv);
  });
}

function deleteTask(taskId) {
  // Удалить задачу из массива
  tasks = tasks.filter((task) => task.id !== taskId);

  saveTasks();
  renderTasks();
}

function toggleTask(taskId) {
  // 1. Найти задачу в массиве
  const task = tasks.find((t) => t.id === taskId);

  // 2. Переключить isDone
  task.isDone = !task.isDone;


  saveTasks();
  renderTasks();
}

input.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

function setActiveTask(taskId) {
  activeTaskId = taskId;
  renderTasks();
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function saveCounter() {
  localStorage.setItem("completedPomodoros", completedPomodoros);
}

function loadTasks() {
  const savedTasks = localStorage.getItem("tasks");
  
  if (savedTasks !== null) {
    tasks = JSON.parse(savedTasks);
    renderTasks();
  }
}

function loadCounter() {
  const savedCounter = localStorage.getItem("completedPomodoros");
  
  if (savedCounter !== null) {
    completedPomodoros = parseInt(savedCounter);
    pomidorCounter.textContent = "Tomatos today: " + completedPomodoros + " 🍅";
  }
}

loadTasks();
loadCounter();