// Tab Switching
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const tab = btn.innerText.includes('Add') ? 'add' : 'update';
        if (tab === 'add') {
            document.getElementById('add-member-section').classList.remove('hidden');
            document.getElementById('update-member-section').classList.add('hidden');
        } else {
            document.getElementById('add-member-section').classList.add('hidden');
            document.getElementById('update-member-section').classList.remove('hidden');
        }
    });

    // Initial Date Calc
    calculateAddEndDate();
});

// --- ADD MEMBER LOGIC ---

function calculateAddEndDate() {
    const duration = parseInt(document.querySelector('select[name="duration_months"]').value);
    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + duration);
    document.getElementById('add-end-date-preview').innerText = endDate.toDateString();
}

document.getElementById('add-member-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());

    try {
        const response = await fetch('/api/members', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (result.success) {
            alert(`Success! Member Added.\nMembership ID: ${result.membership_id}`);
            e.target.reset();
            calculateAddEndDate();
        } else {
            alert(`Error: ${result.message}`);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to connect to server.');
    }
});

// --- UPDATE MEMBER LOGIC ---

let currentMemberId = null;

async function fetchMember() {
    const id = document.getElementById('search-id').value.trim();
    if (!id) return alert('Please enter a Membership ID');

    try {
        const response = await fetch(`/api/members/${id}`);
        const result = await response.json();

        if (result.success) {
            currentMemberId = result.member.membership_id;

            // Populate Display
            document.getElementById('display-name').innerText = `${result.member.first_name} ${result.member.last_name}`;
            document.getElementById('display-status').innerText = result.member.status;
            document.getElementById('display-end-date').innerText = new Date(result.member.end_date).toDateString();

            // Show Details Section
            document.getElementById('member-details').classList.remove('hidden');
        } else {
            alert(result.message);
            document.getElementById('member-details').classList.add('hidden');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to fetch member details.');
    }
}

function toggleUpdateOptions() {
    const action = document.getElementById('update-action').value;
    const extensionDiv = document.getElementById('extension-options');
    if (action === 'extend') {
        extensionDiv.classList.remove('hidden');
    } else {
        extensionDiv.classList.add('hidden');
    }
}

async function submitUpdate() {
    if (!currentMemberId) return;

    const action = document.getElementById('update-action').value;
    const extensionMonths = document.getElementById('extension-months').value;

    const payload = { action };
    if (action === 'extend') payload.extension_months = extensionMonths;

    try {
        const response = await fetch(`/api/members/${currentMemberId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        if (result.success) {
            alert(result.message);
            // Refresh details
            fetchMember();
        } else {
            alert(`Error: ${result.message}`);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to update member.');
    }
}
