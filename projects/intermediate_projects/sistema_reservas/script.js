/* 
   SISTEMA DE RESERVAS - LOGIC 
   Calendar generation, Booking persistence, and Theme management
*/

document.addEventListener('DOMContentLoaded', () => {
    // --- State Management ---
    let currentDate = new Date();
    let selectedDate = null;
    let bookings = JSON.parse(localStorage.getItem('dev_portfolio_bookings')) || [];

    // --- DOM Elements ---
    const monthDisplay = document.getElementById('current-month');
    const calendarDays = document.getElementById('calendar-days');
    const prevMonthBtn = document.getElementById('prev-month');
    const nextMonthBtn = document.getElementById('next-month');
    const displayDate = document.getElementById('display-date');
    const availabilityStatus = document.getElementById('availability-status');
    const openModalBtn = document.getElementById('open-booking-modal');
    const bookingModal = document.getElementById('booking-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const bookingForm = document.getElementById('booking-form');
    const bookingsList = document.getElementById('bookings-list');
    const themeToggle = document.getElementById('theme-toggle');

    // --- Calendar Logic ---

    function renderCalendar() {
        calendarDays.innerHTML = '';
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        // Month Names in PT-BR
        const monthNames = [
            "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
            "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
        ];
        monthDisplay.textContent = `${monthNames[month]} ${year}`;

        // First day of month and total days
        const firstDay = new Date(year, month, 1).getDay();
        const totalDays = new Date(year, month + 1, 0).getDate();

        // Add empty cells for padding
        for (let i = 0; i < firstDay; i++) {
            const emptyDiv = document.createElement('div');
            emptyDiv.classList.add('calendar-day', 'empty');
            calendarDays.appendChild(emptyDiv);
        }

        // Add actual days
        const today = new Date();
        for (let day = 1; day <= totalDays; day++) {
            const dayDiv = document.createElement('div');
            dayDiv.classList.add('calendar-day');
            dayDiv.textContent = day;

            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            
            // Check if it's today
            if (day === today.getDate() && month === today.getMonth() && year === today.getFullYear()) {
                dayDiv.classList.add('today');
            }

            // Check if it has bookings
            if (bookings.some(b => b.date === dateStr)) {
                dayDiv.classList.add('has-booking');
            }

            // Selection Logic
            dayDiv.onclick = () => selectDate(dateStr, dayDiv);

            calendarDays.appendChild(dayDiv);
        }
    }

    function selectDate(dateStr, element) {
        // Update active class
        document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('active'));
        element.classList.add('active');

        selectedDate = dateStr;
        
        // Format date for display
        const [y, m, d] = dateStr.split('-');
        displayDate.textContent = `${d}/${m}/${y}`;
        
        // Update status and button
        const isBusy = bookings.some(b => b.date === dateStr);
        if (isBusy) {
            availabilityStatus.textContent = "Possui agendamentos para este dia";
            availabilityStatus.className = "status-badge status-busy";
        } else {
            availabilityStatus.textContent = "Disponível para agendamento";
            availabilityStatus.className = "status-badge status-available";
        }
        
        openModalBtn.disabled = false;
    }

    prevMonthBtn.onclick = () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    };

    nextMonthBtn.onclick = () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    };

    // --- Booking Logic ---

    openModalBtn.onclick = () => bookingModal.classList.add('active');
    closeModalBtn.onclick = () => bookingModal.classList.remove('active');

    bookingForm.onsubmit = (e) => {
        e.preventDefault();
        
        const newBooking = {
            id: Date.now(),
            date: selectedDate,
            service: document.getElementById('booking-service').value,
            time: document.getElementById('booking-time').value,
            name: document.getElementById('booking-name').value
        };

        bookings.push(newBooking);
        localStorage.setItem('dev_portfolio_bookings', JSON.stringify(bookings));
        
        updateBookingsUI();
        renderCalendar();
        bookingModal.classList.remove('active');
        bookingForm.reset();
        
        // Show success visual feedback
        alert("Agendamento realizado com sucesso!");
    };

    function updateBookingsUI() {
        if (bookings.length === 0) {
            bookingsList.innerHTML = '<p class="empty-msg">Nenhuma reserva encontrada.</p>';
            return;
        }

        // Sort bookings by date
        const sorted = [...bookings].sort((a, b) => a.date.localeCompare(b.date));

        bookingsList.innerHTML = sorted.map(b => {
            const [y, m, d] = b.date.split('-');
            return `
                <div class="booking-item">
                    <h4>${b.service}</h4>
                    <p><span class="booking-date">${d}/${m}/${y}</span> às ${b.time}</p>
                    <p>Cliente: ${b.name}</p>
                    <button class="delete-booking" onclick="deleteBooking(${b.id})" title="Cancelar Reserva">&times;</button>
                </div>
            `;
        }).join('');
    }

    window.deleteBooking = (id) => {
        if (confirm("Tem certeza que deseja cancelar este agendamento?")) {
            bookings = bookings.filter(b => b.id !== id);
            localStorage.setItem('dev_portfolio_bookings', JSON.stringify(bookings));
            updateBookingsUI();
            renderCalendar();
        }
    };

    // --- Theme Management ---

    themeToggle.onclick = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('dev_portfolio_theme', newTheme);
    };

    // Load saved theme
    const savedTheme = localStorage.getItem('dev_portfolio_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);

    // --- Initialization ---
    renderCalendar();
    updateBookingsUI();
});
