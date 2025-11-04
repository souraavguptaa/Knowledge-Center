document.addEventListener('DOMContentLoaded', () => {
    const sopList = document.getElementById('sop-list');
    const sopForm = document.getElementById('sop-form');
    const searchInput = document.getElementById('search');
    const filterSelect = document.getElementById('filter');

    let sops = [];

    const fetchSops = async () => {
        const searchTerm = searchInput.value;
        const department = filterSelect.value;
        const url = new URL('/api/sops', window.location.origin);
        if (searchTerm) url.searchParams.append('q', searchTerm);
        if (department) url.searchParams.append('department', department);

        try {
            const response = await fetch(url);
            sops = await response.json();
            renderSops();
            // We only want to repopulate the filter when we do a full fetch
            if (!searchTerm && !department) {
                populateFilter();
            }
        } catch (error) {
            console.error('Error fetching SOPs:', error);
        }
    };

    const renderSops = (filteredSops = sops) => {
        sopList.innerHTML = '';
        filteredSops.forEach(sop => {
            const sopItem = document.createElement('div');
            sopItem.className = 'sop-item';
            sopItem.innerHTML = `
                <h3>${sop.title}</h3>
                <p>${sop.details}</p>
                <p><strong>Department:</strong> ${sop.department}</p>
            `;
            sopList.appendChild(sopItem);
        });
    };

    const populateFilter = () => {
        const departments = [...new Set(sops.map(sop => sop.department))];
        filterSelect.innerHTML = '<option value="">Filter by Department</option>';
        departments.forEach(department => {
            const option = document.createElement('option');
            option.value = department;
            option.textContent = department;
            filterSelect.appendChild(option);
        });
    };

    sopForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newSop = {
            title: document.getElementById('title').value,
            details: document.getElementById('details').value,
            department: document.getElementById('department').value,
        };

        try {
            const response = await fetch('/api/sops', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newSop),
            });
            if (response.ok) {
                fetchSops();
                sopForm.reset();
            }
        } catch (error) {
            console.error('Error adding SOP:', error);
        }
    });

    searchInput.addEventListener('input', fetchSops);
    filterSelect.addEventListener('change', fetchSops);

    fetchSops();
});