let items = JSON.parse(localStorage.getItem('task')) || [];
let editingId = null;

const form = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const statsBlock = document.getElementById('stats');

function save() {
    localStorage.setItem('task', JSON.stringify(items));
    render();
}

function render() {
    const search = document.getElementById('searchInput').value.toLowerCase();
    const filter = document.getElementById('filterStatus').value;
    const sort = document.getElementById('sortValue').value;

    let displayItems = items.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(search);
        const matchesFilter = filter === 'все' || item.status === filter;
        return matchesSearch && matchesFilter;
    });

    displayItems.sort((a, b) => sort === 'asc' ? a.value - b.value : b.value - a.value);

    taskList.innerHTML = displayItems.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${item.title}</td>
            <td>${item.importance}</td>
            <td>${item.value}</td>
            <td>${item.status}</td>
            <td>
                <button class="btn-edit" onclick="editItem(${item.id})">✏️</button>
                <button class="btn-delete" onclick="deleteItem(${item.id})">🗑️</button>
            </td>
        </tr>
    `).join('');

    updateStats();
}

function updateStats() {
    const total = items.length;
    const avgYear = total ? Math.round(items.reduce((sum, i) => sum + Number(i.value), 0) / total) : 0;
    const active = items.filter(i => i.status === 'выполнено').length;
    const issued = items.filter(i => i.status === 'выполняется').length;
    const archived = items.filter(i => i.status === 'скоро начну').length;

    statsBlock.innerHTML = `
        <span>Всего задач: ${total}</span>
        <span>Выполнено: ${active} | Выполняется: ${issued} | Скоро начну: ${archived}</span>
    `;
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('title').value.trim();
    if (!title) return alert("Введите задачу!"); 

    const newItem = {
        id: editingId || Date.now(),
        title,
        importance: document.getElementById('importance').value,
        value: document.getElementById('value').value,
        status: document.getElementById('status').value
    };

    if (editingId) {
        items = items.map(i => i.id === editingId ? newItem : i);
        editingId = null;
        document.getElementById('submitBtn').textContent = 'Сохранить';
    } else {
        items.push(newItem);
    }

    form.reset();
    save();
});

window.deleteItem = (id) => {
    if (confirm('Удалить эту задачу?')) {
        items = items.filter(i => i.id !== id);
        save();
    }
};

window.editItem = (id) => {
    const item = items.find(i => i.id === id);
    document.getElementById('title').value = item.title;
    document.getElementById('importance').value = item.category;
    document.getElementById('value').value = item.value;
    document.getElementById('status').value = item.status;
    editingId = id;
    document.getElementById('submitBtn').textContent = 'Обновить';
};

document.getElementById('resetBtn').onclick = () => {
    editingId = null;
    form.reset();
    document.getElementById('submitBtn').textContent = 'Сохранить';
};

document.getElementById('searchInput').oninput = render;
document.getElementById('filterStatus').onchange = render;
document.getElementById('sortValue').onchange = render;

render();