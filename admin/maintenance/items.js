// Tab Switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const tab = btn.innerText.includes('Add') ? 'add' : 'update';
        if (tab === 'add') {
            document.getElementById('add-item-section').classList.remove('hidden');
            document.getElementById('update-item-section').classList.add('hidden');
        } else {
            document.getElementById('add-item-section').classList.add('hidden');
            document.getElementById('update-item-section').classList.remove('hidden');
        }
    });
});

// --- ADD ITEM LOGIC ---

document.getElementById('add-item-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    try {
        const response = await fetch('/api/items', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (result.success) {
            // Show success and list serials
            const outputDiv = document.getElementById('serial-output');
            outputDiv.innerHTML = result.serials.map(s => `<div style="padding: 0.25rem;"><code>${s}</code></div>`).join('');

            document.getElementById('success-results').classList.remove('hidden');
            e.target.reset();
        } else {
            alert(`Error: ${result.message}`);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to connect to server.');
    }
});

// Dynamic Category Options based on Type (Future Improvement: Different categories for Movies vs Books?)
// For now, simple standard list is fine.

function updateCategoryOptions() {
    // Placeholder if we wanted to restrict categories based on type
    // e.g. Movies might not have "Economics"
}


// --- UPDATE ITEM LOGIC ---

let currentSerial = null;

async function fetchItem() {
    const serial = document.getElementById('search-serial').value.trim();
    if (!serial) return alert('Please enter a Serial Number');

    try {
        const response = await fetch(`/api/items/${serial}`);
        const result = await response.json();

        if (result.success) {
            currentSerial = result.item.serial_number;

            // Populate Display
            document.getElementById('display-title').innerText = result.item.title;
            document.getElementById('display-author').innerText = result.item.author_director;
            document.getElementById('display-status').innerText = result.item.status;

            // Set current status in dropdown
            document.getElementById('update-status').value = result.item.status;

            document.getElementById('item-details').classList.remove('hidden');
        } else {
            alert(result.message);
            document.getElementById('item-details').classList.add('hidden');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to fetch item details.');
    }
}

async function submitUpdate() {
    if (!currentSerial) return;

    const status = document.getElementById('update-status').value;

    try {
        const response = await fetch(`/api/items/${currentSerial}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });

        const result = await response.json();
        if (result.success) {
            alert(result.message);
            // Refresh details
            fetchItem();
        } else {
            alert(`Error: ${result.message}`);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to update item.');
    }
}
