class Entity {
    static APP_NAME = "Gestor de Eventos";
}

class User extends Entity {
    #name;
    #email;
    #pass;
    
    static ADMIN_EMAIL = "admin@eventos.com";
    static ADMIN_PASS = "admin123";

    constructor(name, email, pass) {
        super(); 
        this.#name = name;
        this.#email = email;
        this.#pass = pass;
    }

    getName() { return this.#name; }
    getEmail() { return this.#email; }
    getPass() { return this.#pass; }

    setName(newName) {
        if (newName && newName.length > 0) {
            this.#name = newName;
        }
    }
    
    static isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 
        return emailRegex.test(email);
    }

    static register() {
        let name = document.getElementById('regName').value.trim();
        let email = document.getElementById('regEmail').value.trim();
        let pass = document.getElementById('regPass').value;

        if (!name || !email || !pass) return alert("Completa todos los campos");

        if (!User.isValidEmail(email)) {
             return alert("Por favor, ingresa un formato de correo electrónico válido.");
        }

        const newUser = new User(name, email, pass);
        localStorage.setItem('user', JSON.stringify({
            name: newUser.getName(),
            email: newUser.getEmail(),
            pass: newUser.getPass()
        }));
        
        alert('Cuenta creada');
        location = 'index.html';
    }
    
    static login() {
        let email = document.getElementById('loginEmail').value.trim();
        let pass = document.getElementById('loginPass').value;
        let user = JSON.parse(localStorage.getItem('user'));

        let isAdmin = email === User.ADMIN_EMAIL && pass === User.ADMIN_PASS;

        if (isAdmin) {
            localStorage.setItem('session', true);
            localStorage.setItem('isAdmin', 'true');
            location = 'events.html';
        } else if (user && email === user.email && pass === user.pass) {
            localStorage.setItem('session', true);
            localStorage.removeItem('isAdmin'); 
            location = 'events.html';
        } else {
            alert('Credenciales incorrectas');
        }
    }

    static logout() { 
        localStorage.removeItem('session'); 
        localStorage.removeItem('isAdmin'); 
        location = 'index.html'; 
    }
}

class Event extends Entity {
    #id;
    #nombre;
    #fecha;
    #lugar;
    #imagenUrl;
    #category;

    constructor(id, nombre, fecha, lugar, imagenUrl, category) {
        super();
        this.#id = id;
        this.#nombre = nombre;
        this.#fecha = fecha;
        this.#lugar = lugar;
        this.#imagenUrl = imagenUrl;
        this.#category = category;
    }

    getId() { return this.#id; }
    getNombre() { return this.#nombre; }
    getFecha() { return this.#fecha; }
    getLugar() { return this.#lugar; }
    getImagenUrl() { return this.#imagenUrl; }
    getCategory() { return this.#category; }
}

let events = [
    new Event(1, "Concierto Rock", "2025-02-10", "Lima - Estadio nacional", "https://www.barricada.com.es/wp-content/uploads/2024/03/conciertos-de-rock-2.jpg", "Concierto"),
    new Event(2, "Tech Summit", "2025-03-15", "Arequipa - Teatro Municipal de Arequipa", "https://cdn.hisurat.com/event-bannerImage/tech-summit-2025/cropped-1757569589227-1757569609134.webp", "Tech"),
    new Event(3, "Feria Gamer", "2025-04-15", "Cusco - Plaza Mayor", "https://cdn.evbuc.com/images/879847963/211347300071/1/logo.20241017-150946", "Gaming"),
    new Event(4, "Concierto Bruno Mars", "2026-05-25", "Lima - Arena 1", "https://images.tomaticket.com/eventos/e481450-entradas-bruno-mars-en-peru-juv9", "Concierto"),
    new Event(5, "Concierto CNCO", "2026-04-27", "Chiclayo - Estadio Elías Aguirre", "https://elcomercio.pe/resizer/8DBQ8-5rj6a9T_XW6GV8ZdOW6CE=/1214x800/smart/filters:format(jpeg):quality(75)/cloudfront-us-east-1.images.arcpublishing.com/elcomercio/KYQC7EGRDJBJRM4CAHM76V6EZE.jpg", "Concierto"),
    new Event(6, "Concierto Shakira", "2026-02-16", "Lima - Arena 1", "https://f.radio-grpp.io/2024/10/02/330233_1649714.jpg?imgdimension=look", "Concierto"),
    new Event(7, "Show de HH", "2026-02-14", "Circuito de playas San Miguel", "https://cdn.teleticket.com.pe/especiales/hablandohuevadaselamornoexiste/images/fondo-evento.jpg", "Show"),
    new Event(8, "Show de HH Baby Shower del hijo de Ricardo", "2025-12-13", "Costa 21-San Miguel", "https://cdn.teleticket.com.pe/images/eventos/bss124_rs.jpg", "Show")
];


let selectedEvent = null;

window.onload = () => {
    if (document.getElementById('eventList')) {
        loadEvents();
        document.getElementById('searchEvent').addEventListener('input', applyFilters);
        document.getElementById('categoryFilter').addEventListener('change', applyFilters);
    }
    if (document.getElementById('myEvents')) loadMyEvents();
};

const register = User.register;
const login = User.login;
const logout = User.logout; 


function openModal(id) { selectedEvent = id; document.getElementById('modal').classList.remove('hidden'); }
function closeModal() { 
    document.getElementById('modal').classList.add('hidden'); 
    document.getElementById('clientName').value = ''; 
    document.getElementById('clientPhone').value = '';
}


function confirmInscription() {
    let name = document.getElementById('clientName').value.trim();
    let phone = document.getElementById('clientPhone').value.trim();

    if (!name || !phone) return alert('Completa los datos');

    const nameRegex = /^[a-zA-Z\sñÑáéíóúÁÉÍÓÚ]+$/;
    const phoneRegex = /^\d{6,}$/; 

    if (!nameRegex.test(name)) {
        return alert('El nombre solo debe contener letras y espacios.');
    }
    if (!phoneRegex.test(phone)) {
        return alert('El teléfono debe contener solo números y tener al menos 6 dígitos.');
    }


    let inscriptions = JSON.parse(localStorage.getItem('inscriptions')) || [];
    inscriptions.push({ eventId: selectedEvent, name, phone });
    localStorage.setItem('inscriptions', JSON.stringify(inscriptions));
    alert('Inscripción completada');
    closeModal();
}

function deleteEvent(eventId) {
    if (!confirm("¿Estás seguro de que deseas eliminar este evento de la lista? El cambio no es persistente (solo dura en tu sesión).")) {
        return;
    }
    
    eventId = parseInt(eventId); 

    events = events.filter(ev => ev.getId() !== eventId);
    
    loadEvents(); 
}


function loadMyEvents() {
    let cont = document.getElementById('myEvents');
    let inscriptions = JSON.parse(localStorage.getItem('inscriptions')) || [];
    cont.innerHTML = "";

    if (inscriptions.length === 0) {
        cont.innerHTML = "<p style='text-align: center; width: 100%;'>No tienes eventos registrados aún.</p>";
        return;
    }

    inscriptions.forEach((ins, index) => {
        let ev = events.find(e => e.getId() == ins.eventId); 
        if (ev) {
            let div = document.createElement('div');
            div.className = 'card';
            div.innerHTML = `<div style="display: flex; justify-content: space-between; align-items: flex-start;">
                                <h3>${ev.getNombre()}</h3>
                                <button onclick="deleteInscription(${index})" 
                                        style="background: none; border: none; font-size: 20px; color: #dc3545; cursor: pointer; padding: 0;">
                                    &times; 
                                </button>
                            </div>
                            <p>${ev.getFecha()}</p>
                            <p>${ev.getLugar()}</p>
                            <p><b>Inscrito como:</b> ${ins.name} (${ins.phone})</p>`;
            cont.appendChild(div);
        }
    });
}

function applyFilters() {
    const searchTerm = document.getElementById('searchEvent').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;
    const filteredEvents = events.filter(ev => {
        const matchesSearch = ev.getNombre().toLowerCase().includes(searchTerm) || 
                              ev.getLugar().toLowerCase().includes(searchTerm);
        const matchesCategory = category === "" || ev.getCategory() === category;

        return matchesSearch && matchesCategory;
    });
    loadEvents(filteredEvents);
}


function loadEvents(eventArray = events) {
    let list = document.getElementById('eventList');
    list.innerHTML = "";
    
    // Verificar si el usuario es administrador
    const isAdmin = localStorage.getItem('isAdmin') === 'true'; 

    if (eventArray.length === 0) {
        list.innerHTML = "<p style='text-align: center; width: 100%;'>No se encontraron eventos con los filtros aplicados.</p>";
        return;
    }

    eventArray.forEach(ev => {
        let div = document.createElement('div');
        div.className = 'card';
        
        // Estructura de botones por defecto (Usuario normal)
        let buttonHtml = `<button class='btn-primary' onclick="openModal(${ev.getId()})">Inscribirme</button>`;
        
        if (isAdmin) {
            // Estructura de botones para el Administrador
            buttonHtml = `<div style="display: flex; gap: 10px;">
                            <button class='btn-primary' style='flex-grow: 1; background: #007bff;' onclick="openModal(${ev.getId()})">Inscribirme</button>
                            <button class='btn-primary' style='background: #dc3545;' onclick="deleteEvent(${ev.getId()})">Eliminar</button>
                          </div>`;
        }


        div.innerHTML = `<img src="${ev.getImagenUrl()}" alt="Imagen del evento ${ev.getNombre()}" class="event-image"> 
        <h3>${ev.getNombre()}</h3>
        <p><b>Categoría:</b> ${ev.getCategory()}</p>
        <p><b>Fecha:</b> ${ev.getFecha()}</p>
        <p><b>Lugar:</b> ${ev.getLugar()}</p>
        ${buttonHtml}`;
        list.appendChild(div);
    });
}

function clearFilters() {
    document.getElementById('searchEvent').value = '';
    document.getElementById('categoryFilter').value = '';

    applyFilters();
}

function togglePasswordVisibility(fieldId) {
    const passwordField = document.getElementById(fieldId);
    const toggleIconContainer = passwordField.parentElement.querySelector('.toggle-password');
    const currentIcon = toggleIconContainer.querySelector('img'); 

    const path_closed = 'eye-closed.jpg'; 
    const path_open = 'eye-open.jpg';     

    if (passwordField.type === 'password') {
        passwordField.type = 'text';
        currentIcon.src = path_open; 
        currentIcon.alt = 'Ocultar Contraseña';
    } else {
        passwordField.type = 'password';
        currentIcon.src = path_closed; 
        currentIcon.alt = 'Mostrar Contraseña';
    }
}

function deleteInscription(indexToDelete) {
    if (!confirm("¿Estás seguro de que quieres eliminar esta inscripción?")) {
        return; 
    }

    let inscriptions = JSON.parse(localStorage.getItem('inscriptions')) || [];

    inscriptions.splice(indexToDelete, 1);
    localStorage.setItem('inscriptions', JSON.stringify(inscriptions));

    loadMyEvents();
}