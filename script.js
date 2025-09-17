class DailyCheck {
    constructor() {
        this.people = JSON.parse(localStorage.getItem('dailyCheckPeople') || '[]');
        this.spokenToday = JSON.parse(localStorage.getItem('spokenToday') || '[]');
        this.adminPassword = 'admin123';
        this.selectedSquad = '';
        this.init();
    }

    init() {
        if (document.getElementById('teamGrid')) {
            this.initMainPage();
        }
        if (document.getElementById('loginForm')) {
            this.initAdminPage();
        }
    }

    initMainPage() {
        this.renderSquadFilter();
        this.renderTeamGrid();
        document.getElementById('resetBtn').addEventListener('click', () => this.resetDaily());
        document.getElementById('squadFilter').addEventListener('change', (e) => {
            this.selectedSquad = e.target.value;
            this.renderTeamGrid();
        });
    }

    initAdminPage() {
        document.getElementById('loginBtn').addEventListener('click', () => this.login());
        document.getElementById('passwordInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.login();
        });
        
        if (document.getElementById('personForm')) {
            document.getElementById('personForm').addEventListener('submit', (e) => this.addPerson(e));
        }
    }

    renderTeamGrid() {
        const grid = document.getElementById('teamGrid');
        const emptyState = document.getElementById('emptyState');
        
        const filteredPeople = this.selectedSquad 
            ? this.people.filter(person => person.squad === this.selectedSquad && !this.spokenToday.includes(person.id))
            : this.people.filter(person => !this.spokenToday.includes(person.id));
        
        if (filteredPeople.length === 0) {
            grid.style.display = 'none';
            emptyState.style.display = 'block';
            return;
        }

        grid.style.display = 'grid';
        emptyState.style.display = 'none';
        
        grid.innerHTML = filteredPeople.map(person => `
            <div class="person-card" onclick="app.toggleSpoken('${person.id}')">
                <img src="${person.photo}" alt="${person.name}" class="person-photo">
                <div class="person-name">${person.name}</div>
                <div class="person-squad">${person.squad}</div>
                <div class="status-emoji">⏳</div>
            </div>
        `).join('');
    }

    toggleSpoken(personId) {
        const index = this.spokenToday.indexOf(personId);
        if (index > -1) {
            this.spokenToday.splice(index, 1);
        } else {
            this.spokenToday.push(personId);
        }
        localStorage.setItem('spokenToday', JSON.stringify(this.spokenToday));
        this.renderTeamGrid();
    }

    resetDaily() {
        if (confirm('Tem certeza que deseja resetar o daily de hoje?')) {
            this.spokenToday = [];
            localStorage.setItem('spokenToday', JSON.stringify(this.spokenToday));
            this.renderTeamGrid();
        }
    }

    login() {
        const password = document.getElementById('passwordInput').value;
        if (password === this.adminPassword) {
            document.getElementById('loginForm').style.display = 'none';
            document.getElementById('adminPanel').style.display = 'block';
            this.renderPeopleList();
        } else {
            alert('Senha incorreta!');
        }
    }

    addPerson(e) {
        e.preventDefault();
        const name = document.getElementById('nameInput').value;
        const squad = document.getElementById('squadInput').value;
        const photoFile = document.getElementById('photoInput').files[0];

        if (!photoFile) {
            alert('Por favor, selecione uma foto.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const person = {
                id: Date.now().toString(),
                name,
                squad,
                photo: e.target.result
            };
            
            this.people.push(person);
            localStorage.setItem('dailyCheckPeople', JSON.stringify(this.people));
            this.renderPeopleList();
            document.getElementById('personForm').reset();
        };
        reader.readAsDataURL(photoFile);
    }

    deletePerson(personId) {
        if (confirm('Tem certeza que deseja excluir esta pessoa?')) {
            this.people = this.people.filter(p => p.id !== personId);
            this.spokenToday = this.spokenToday.filter(id => id !== personId);
            localStorage.setItem('dailyCheckPeople', JSON.stringify(this.people));
            localStorage.setItem('spokenToday', JSON.stringify(this.spokenToday));
            this.renderPeopleList();
        }
    }

    renderSquadFilter() {
        const filter = document.getElementById('squadFilter');
        const squads = [...new Set(this.people.map(person => person.squad))].sort();
        
        filter.innerHTML = '<option value="">Todos os Squads</option>' +
            squads.map(squad => `<option value="${squad}">${squad}</option>`).join('');
    }

    renderPeopleList() {
        const list = document.getElementById('peopleList');
        if (!list) return;

        if (this.people.length === 0) {
            list.innerHTML = '<p>Nenhuma pessoa cadastrada ainda.</p>';
            return;
        }

        list.innerHTML = this.people.map(person => `
            <div class="person-item">
                <img src="${person.photo}" alt="${person.name}">
                <div class="person-info">
                    <strong>${person.name}</strong>
                    <span>${person.squad}</span>
                </div>
                <button class="delete-btn" onclick="app.deletePerson('${person.id}')">Excluir</button>
            </div>
        `).join('');
    }
}

const app = new DailyCheck();