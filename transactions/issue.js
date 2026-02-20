let availableItems = [];
let isMemberVerified = false;

document.addEventListener('DOMContentLoaded', () => {
    // 1. Set dates
    const today = new Date();
    const isoToday = today.toISOString().split('T')[0];
    document.getElementById('issue_date').value = isoToday;

    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 15);
    const isoMax = maxDate.toISOString().split('T')[0];
    const returnInput = document.getElementById('return_date');
    returnInput.value = isoMax;
    returnInput.min = isoToday;
    returnInput.max = isoMax;

    // 2. Set Home Link & Pre-fill Member
    const user = JSON.parse(sessionStorage.getItem('lms_user'));
    const homeLink = document.getElementById('home-link');

    if (user) {
        // Auto-fill hidden Member ID
        const memId = user.membership_id || user.username; // Fallback if needed, but should be mem_id
        document.getElementById('membership_id').value = memId;

        // Display User Name
        document.getElementById('member-display').innerText = `${user.name || user.username} (${memId})`;
        document.getElementById('member-display').style.color = 'var(--primary-color)';

        // Assume valid if logged in
        isMemberVerified = true;
    } else {
        document.getElementById('member-display').innerText = 'Not Logged In';
        document.getElementById('member-display').style.color = 'var(--danger-color)';
    }

    if (user && user.role === 'Admin') {
        homeLink.href = '../admin/dashboard.html';
    } else {
        homeLink.href = '../user/dashboard.html';
    }
    homeLink.innerHTML = '&larr; Return to Home';

    // 3. Fetch Available Books for Dropdown
    fetchAvailableItems();
});

// Removed manual checkMember function as UI no longer has the button
function checkMember() {
    // No-op or can be used if we ever re-introduce manual verification
    isMemberVerified = true;
}

async function fetchAvailableItems() {
    try {
        const response = await fetch(`/api/items?status=Available&_=${Date.now()}`);
        const data = await response.json();

        if (data.success) {
            availableItems = data.items;
            const select = document.getElementById('book_name_select');
            select.innerHTML = '<option value="">-- Select Book --</option>';

            // Check if serial passed in URL (from search)
            const params = new URLSearchParams(window.location.search);
            const preSelectSerial = params.get('serial');

            data.items.forEach(item => {
                const opt = document.createElement('option');
                opt.value = item.serial_number;
                opt.text = `${item.title} (${item.serial_number})`;
                select.appendChild(opt);

                if (preSelectSerial && item.serial_number === preSelectSerial) {
                    opt.selected = true;
                }
            });

            // Trigger change if pre-selected
            if (preSelectSerial) onBookSelect();
        }
    } catch (error) {
        console.error('Error loading items:', error);
    }
}

function onBookSelect() {
    const serial = document.getElementById('book_name_select').value;
    const item = availableItems.find(i => i.serial_number === serial);

    if (item) {
        document.getElementById('author_name').value = item.author_director || '';
    } else {
        document.getElementById('author_name').value = '';
    }
}

async function checkMember() {
    const memId = document.getElementById('membership_id').value.trim();
    if (!memId) return;

    try {
        const response = await fetch(`/api/members/${memId}`);
        const result = await response.json();

        if (result.success && result.member.status === 'Active') {
            document.getElementById('membership_id').style.borderColor = 'green';
            isMemberVerified = true;
        } else {
            alert('Member not active or not found.');
            document.getElementById('membership_id').style.borderColor = 'red';
            isMemberVerified = false;
        }
    } catch (error) {
        console.log(error);
    }
}

document.getElementById('issue-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!isMemberVerified) {
        // Try strict check again
        await checkMember();
        if (!isMemberVerified) {
            alert('Please verify a valid Member first.');
            return;
        }
    }

    const serial = document.getElementById('book_name_select').value;
    if (!serial) {
        alert('Please select a book.');
        return;
    }

    const data = {
        serial_number: serial,
        membership_id: document.getElementById('membership_id').value,
        issue_date: document.getElementById('issue_date').value,
        return_date: document.getElementById('return_date').value,
        remarks: document.getElementById('remarks').value
    };

    try {
        const response = await fetch('/api/issues', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (result.success) {
            alert('Book Issued Successfully! Redirecting...');
            window.location.href = '../user/dashboard.html';
        } else {
            alert(`Error: ${result.message}`);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to issue book.');
    }
});
