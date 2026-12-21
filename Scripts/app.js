const storageKey = 'habit-app-v1';

// Привычки при первом запуске
const startHabits = [
    { id: 'workout', name: 'Тренировка', category: 'Спорт', icon: '🏋️', pose: 'character-training.png' },
    { id: 'read', name: 'Прочитать 20 страниц', category: 'Саморазвитие', icon: '📖', pose: 'character-reading.png' },
    { id: 'water', name: 'Выпить 2 л воды', category: 'Здоровье', icon: '💧', pose: 'character-drinking-water.png' },
    { id: 'meal', name: 'Полезный обед', category: 'Здоровье', icon: '🍲', pose: 'character-eating.png' },
    { id: 'sleep', name: 'Лечь до 23:00', category: 'Сон', icon: '🌙', pose: 'character-sleeping.png' },
    { id: 'english', name: 'Английский', category: 'Учёба', icon: '💻', pose: 'character-reading.png' },
    { id: 'stretch', name: 'Сделать зарядку', category: 'Спорт', icon: '🤸', pose: 'character-stretching.png' }
];

const categoryIcons = {
    'Спорт': '🏃',
    'Учёба': '📚',
    'Здоровье': '💧',
    'Саморазвитие': '🧘',
    'Хобби': '🎨',
    'Сон': '😴'
};

const categoryPictures = {
    'Спорт': 'character-training.png',
    'Учёба': 'character-reading.png',
    'Здоровье': 'character-drinking-water.png',
    'Саморазвитие': 'character-reading.png',
    'Сон': 'character-sleeping.png'
};

// Загрузка данных из localStorage
function loadData() {
    const savedText = localStorage.getItem(storageKey);

    if (savedText === null) {
        return { habits: startHabits, checks: {}, xp: 0 };
    }

    try {
        const savedData = JSON.parse(savedText);

        if (!Array.isArray(savedData.habits)) {
            savedData.habits = startHabits;
        }
        if (!savedData.checks) {
            savedData.checks = {};
        }
        if (!savedData.xp) {
            savedData.xp = 0;
        }

        return savedData;
    } catch (error) {
        return { habits: startHabits, checks: {}, xp: 0 };
    }
}

let appData = loadData();

// Сохранение списка привычек, отметок и опыта
function saveData() {
    localStorage.setItem(storageKey, JSON.stringify(appData));
}

// Ключ для хранения отметок по датам (ГГГГ-ММ-ДД)
function getDateKey(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return date.getFullYear() + '-' + month + '-' + day;
}

function getShortDayName(date) {
    const dayNames = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
    return dayNames[date.getDay()];
}

function getTodayLabel(date) {
    const dayNames = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
    const monthNames = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    return dayNames[date.getDay()] + ', ' + date.getDate() + ' ' + monthNames[date.getMonth()];
}

// Список выполненных привычек за выбранный день
function getChecksForDate(dateKey) {
    if (!appData.checks[dateKey]) {
        appData.checks[dateKey] = [];
    }
    return appData.checks[dateKey];
}

function isHabitDone(habitId, dateKey) {
    return getChecksForDate(dateKey).includes(habitId);
}

// Замена спецсимволов перед вставкой текста в HTML
function escapeText(text) {
    return String(text).replace(/[&<>"']/g, function (symbol) {
        if (symbol === '&') return '&amp;';
        if (symbol === '<') return '&lt;';
        if (symbol === '>') return '&gt;';
        if (symbol === '"') return '&quot;';
        return '&#39;';
    });
}

// Карточки привычек
function showHabits(listElement) {
    if (!listElement) {
        return;
    }

    const todayKey = getDateKey(new Date());
    let cardsHTML = '';

    for (const habit of appData.habits) {
        const isDone = isHabitDone(habit.id, todayKey);
        const doneClass = isDone ? 'done' : '';
        let iconHTML = habit.icon || categoryIcons[habit.category] || '✨';

        if (habit.pose) {
            iconHTML = '<img src="Image/' + habit.pose + '" alt="">'
                + '<span class="habit-emoji">' + iconHTML + '</span>';
        }

        cardsHTML += '<article class="habit-card ' + doneClass + '">';
        cardsHTML += '<button class="habit-main" type="button" data-id="' + escapeText(habit.id)
            + '" aria-pressed="' + isDone + '">';
        cardsHTML += '<span class="habit-icon">' + iconHTML + '</span>';
        cardsHTML += '<span class="habit-text"><strong>' + escapeText(habit.name)
            + '</strong><small>' + escapeText(habit.category) + '</small></span>';
        cardsHTML += '<span class="check">✓</span></button>';
        cardsHTML += '<button class="remove-habit" type="button" aria-label="Удалить привычку '
            + escapeText(habit.name) + '">×</button></article>';
    }

    listElement.innerHTML = cardsHTML;

    for (const button of listElement.querySelectorAll('.habit-main')) {
        button.addEventListener('click', function () {
            changeHabitStatus(button.dataset.id, listElement);
        });
    }

    const deleteButtons = listElement.querySelectorAll('.remove-habit');
    for (let i = 0; i < deleteButtons.length; i++) {
        deleteButtons[i].addEventListener('click', function () {
            removeHabit(appData.habits[i].id, listElement);
        });
    }
}

// Начисление и отмена 10 XP за отметку
function changeHabitStatus(habitId, listElement) {
    const todayKey = getDateKey(new Date());
    const checkedHabits = getChecksForDate(todayKey);
    const habitIndex = checkedHabits.lastIndexOf(habitId);

    if (habitIndex === -1) {
        checkedHabits.push(habitId);
        appData.xp += 10;
        showMessage('Привычка выполнена · +10 XP');
    } else {
        checkedHabits.splice(habitIndex, 1);
        appData.xp = Math.max(0, appData.xp - 10);
        showMessage('Отметка отменена');
    }

    saveData();
    updatePage();

    if (listElement.id !== 'habitGrid') {
        showHabits(listElement);
    }
}

// Удаление привычки и её отметок без потери опыта
function removeHabit(habitId, listElement) {
    let habitName = '';

    for (let i = 0; i < appData.habits.length; i++) {
        if (appData.habits[i].id === habitId) {
            habitName = appData.habits[i].name;
        }
    }

    const answer = window.confirm('Удалить привычку «' + habitName
        + '»? Её отметки тоже удалятся, но XP останется.');

    if (!answer) {
        return;
    }

    appData.habits = appData.habits.filter(habit => habit.id !== habitId);

    for (const dateKey in appData.checks) {
        const checkedHabits = appData.checks[dateKey];

        for (let i = checkedHabits.length - 1; i >= 0; i--) {
            if (checkedHabits[i] === habitId) {
                checkedHabits.splice(i, 1);
            }
        }
    }

    saveData();
    updatePage();

    if (listElement.id !== 'habitGrid') {
        showHabits(listElement);
    }

    showMessage('Привычка удалена');
}

// Подсчёт текущей серии дней
function getStreak() {
    const checkDate = new Date();
    const todayKey = getDateKey(checkDate);
    let streakLength = 0;

    // Пока сегодня нет отметок, серия считается со вчерашнего дня
    if (getChecksForDate(todayKey).length === 0) {
        checkDate.setDate(checkDate.getDate() - 1);
    }

    for (let i = 0; i < 365; i++) {
        const dateKey = getDateKey(checkDate);

        if (getChecksForDate(dateKey).length === 0) {
            break;
        }

        streakLength++;
        checkDate.setDate(checkDate.getDate() - 1);
    }

    return streakLength;
}

// Повышение уровня каждые 100 XP
function updateLevel() {
    const currentLevel = Math.floor(appData.xp / 100) + 1;
    // Остаток от деления — опыт на текущем уровне
    const xpInLevel = appData.xp % 100;

    document.getElementById('level').textContent = currentLevel + ' lvl';
    document.getElementById('xp').textContent = xpInLevel;
    document.getElementById('nextXp').textContent = '100';
    document.getElementById('xpBar').style.width = xpInLevel + '%';
}

// График за последние 7 дней
function updateChart() {
    const chartElement = document.getElementById('bars');
    let chartHTML = '';
    let highestCount = 1;

    // Высота столбцов зависит от максимума за неделю
    for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
        const date = new Date();
        date.setDate(date.getDate() - daysAgo);
        const dateKey = getDateKey(date);
        const checkedCount = getChecksForDate(dateKey).length;

        if (checkedCount > highestCount) {
            highestCount = checkedCount;
        }
    }

    for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
        const date = new Date();
        date.setDate(date.getDate() - daysAgo);
        const dateKey = getDateKey(date);
        const checkedCount = getChecksForDate(dateKey).length;
        let barHeight = Math.round((checkedCount / highestCount) * 90);

        if (barHeight < 4) {
            barHeight = 4;
        }

        chartHTML += '<div class="bar-col">';
        chartHTML += '<div class="bar" style="height: ' + barHeight + 'px"></div>';
        chartHTML += '<small>' + getShortDayName(date) + '</small></div>';
    }

    chartElement.innerHTML = chartHTML;

    // Процент выполненных привычек за сегодня
    const todayKey = getDateKey(new Date());
    const doneToday = getChecksForDate(todayKey).length;
    let completionPercent = 0;

    if (appData.habits.length > 0) {
        completionPercent = Math.round((doneToday / appData.habits.length) * 100);
    }

    document.getElementById('completion').textContent = completionPercent + '%';
}

// Условия получения наград
function updateAwards() {
    const todayKey = getDateKey(new Date());
    const streak = getStreak();
    const awards = [
        { icon: '🏁', name: 'Первые шаги', opened: appData.xp >= 10 },
        { icon: '⚡', name: 'В ритме', opened: streak >= 3 },
        { icon: '💧', name: 'Водный баланс', opened: isHabitDone('water', todayKey) },
        { icon: '✦', name: 'Неделя силы', opened: streak >= 7 }
    ];

    let awardsHTML = '';
    for (const award of awards) {
        const lockedClass = award.opened ? '' : 'locked';
        awardsHTML += '<div class="badge ' + lockedClass + '">';
        awardsHTML += '<div class="badge-icon">' + award.icon + '</div>';
        awardsHTML += award.name + '</div>';
    }

    document.getElementById('badgeRow').innerHTML = awardsHTML;
}

// Обновление главной страницы
function updatePage() {
    showHabits(document.getElementById('habitGrid'));
    updateLevel();
    updateChart();
    updateAwards();

    document.getElementById('streak').textContent = getStreak();
    document.getElementById('todayLabel').textContent = getTodayLabel(new Date());
}

let messageTimer;

function showMessage(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(messageTimer);
    messageTimer = setTimeout(function () {
        toast.classList.remove('show');
    }, 1800);
}

// Переключение вкладок
function showSection(sectionName) {
    const links = document.querySelectorAll('.nav-link');

    for (let i = 0; i < links.length; i++) {
        if (links[i].dataset.page === sectionName) {
            links[i].classList.add('active');
        } else {
            links[i].classList.remove('active');
        }
    }

    const todaySection = document.getElementById('today');
    const dashboard = document.querySelector('.dashboard-grid');
    const pagePanel = document.getElementById('pagePanel');

    if (sectionName === 'home') {
        todaySection.classList.remove('hidden');
        dashboard.classList.remove('hidden');
        pagePanel.classList.add('hidden');
        window.scrollTo(0, 0);
        return;
    }

    todaySection.classList.add('hidden');
    dashboard.classList.add('hidden');
    pagePanel.classList.remove('hidden');

    if (sectionName === 'habits') {
        pagePanel.innerHTML = '<h2>Твои привычки</h2>'
            + '<p class="muted">Отмечай выполненное и постепенно создавай свой ритм.</p>'
            + '<div class="habit-grid" id="pageHabits"></div>';
        showHabits(document.getElementById('pageHabits'));
    }

    if (sectionName === 'stats') {
        const todayKey = getDateKey(new Date());
        const checkedToday = getChecksForDate(todayKey).length;
        pagePanel.innerHTML = '<h2>Твоя статистика</h2>'
            + '<p class="muted">Прогресс начинается с каждого отмеченного дня.</p>'
            + '<div class="stats-summary">'
            + '<div class="stat-tile"><strong>' + appData.xp + '</strong>всего XP</div>'
            + '<div class="stat-tile"><strong>' + getStreak() + '</strong>дней серии</div>'
            + '<div class="stat-tile"><strong>' + checkedToday + '/' + appData.habits.length + '</strong>сегодня</div>'
            + '</div>';
    }

    if (sectionName === 'awards') {
        pagePanel.innerHTML = '<h2>Достижения</h2>'
            + '<p class="muted">Продолжай отмечать привычки, чтобы открывать награды.</p>'
            + '<div class="badge-row" id="allBadges"></div>';
        document.getElementById('allBadges').innerHTML =
            document.getElementById('badgeRow').innerHTML;
    }
}

document.getElementById('startBtn').addEventListener('click', function () {
    document.getElementById('today').scrollIntoView({ behavior: 'smooth' });
});

// Окно добавления привычки
const habitDialog = document.getElementById('habitDialog');

document.getElementById('addHabit').addEventListener('click', function () {
    habitDialog.showModal();
});

document.getElementById('closeDialog').addEventListener('click', function () {
    habitDialog.close();
});

// Добавление привычки из формы
document.getElementById('habitForm').addEventListener('submit', function (event) {
    event.preventDefault();

    const nameInput = document.getElementById('habitName');
    const categoryInput = document.getElementById('habitCategory');
    const habitName = nameInput.value.trim();
    const categoryName = categoryInput.value;

    if (habitName === '') {
        return;
    }

    const newHabit = {
        id: 'habit-' + Date.now(),
        name: habitName,
        category: categoryName,
        icon: categoryIcons[categoryName] || '✨',
        pose: categoryPictures[categoryName]
    };

    appData.habits.push(newHabit);
    saveData();
    habitDialog.close();
    event.target.reset();
    updatePage();
    showMessage('Привычка добавлена');
});

const pageButtons = document.querySelectorAll('[data-page]');

for (const button of pageButtons) {
    button.addEventListener('click', function () {
        showSection(button.dataset.page);
    });
}

updatePage();
