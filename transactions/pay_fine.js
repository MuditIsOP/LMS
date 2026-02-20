document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const issueId = params.get('issue_id');
    const user = JSON.parse(sessionStorage.getItem('lms_user'));

    if (issueId) {
        document.getElementById('loading').style.display = 'block';
        fetchFineDetails(issueId);
    } else {
        // No ID provided - implied flow is from Return Page OR Direct Access
        // Load dropdown for direct access
        fetchActiveIssues();
        document.getElementById('loading').style.display = 'none';
    }

    document.getElementById('pay-fine-form').addEventListener('submit', (e) => submitReturn(e, issueId));
});

// Search function removed per user feedback (No Issue ID field in spec)
// function searchIssue() { ... }

// function fetchUserActiveIssues removed per Excel cleanup

async function fetchActiveIssues() {
    try {
        const user = JSON.parse(sessionStorage.getItem('lms_user'));
        let url = '/api/issues?status=Active';

        // If regular user, filter by their ID. If Admin, show all? 
        // The Return page allows Admin to filter by Member ID. 
        // Detailed admin search is removed, but basic "Select" should be helpful.
        if (user && user.role !== 'Admin') {
            url += `&member_id=${user.membership_id}`;
        }

        const response = await fetch(url);
        const data = await response.json();

        if (data.success) {
            const select = document.getElementById('issue_select');
            data.issues.forEach(issue => {
                const option = document.createElement('option');
                option.value = issue.issue_id;
                option.text = `${issue.title} (Member: ${issue.member_name} - ${issue.membership_id})`;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Failed to load issues', error);
    }
}

function onIssueSelect() {
    const issueId = document.getElementById('issue_select').value;
    if (issueId) {
        document.getElementById('loading').style.display = 'block';
        fetchFineDetails(issueId);
    }
}

async function fetchFineDetails(issueId) {
    try {
        const response = await fetch(`/api/fines/${issueId}`);
        const data = await response.json();

        if (data.success) {
            const i = data.issue;

            // Populate Form Fields per Excel specs
            document.getElementById('issue_id').value = i.issue_id;
            document.getElementById('book_name').value = i.title || '';
            document.getElementById('author_name').value = i.author_director || 'Unknown';
            document.getElementById('serial_no').value = i.serial_number;
            document.getElementById('issue_date').value = new Date(i.issue_date).toLocaleDateString();
            document.getElementById('return_date').value = new Date(i.expected_return_date).toLocaleDateString();
            document.getElementById('actual_return_date').value = new Date(data.return_date).toLocaleDateString();
            document.getElementById('fine_calculated').value = data.fine_amount;

            // Handle Home Link based on User Role (Note from Excel)
            const user = JSON.parse(sessionStorage.getItem('lms_user'));
            const homeLink = document.getElementById('home-link');
            if (user && user.role === 'Admin') {
                homeLink.href = '../admin/dashboard.html';
            } else {
                homeLink.href = '../user/dashboard.html';
            }
            homeLink.innerHTML = '&larr; Return to Home';

            // Checkbox requirements
            const chkBox = document.getElementById('fine_paid');
            if (data.fine_amount > 0) {
                chkBox.required = true;
                chkBox.checked = false;
                chkBox.disabled = false;
            } else {
                chkBox.required = false;
                chkBox.disabled = true; // No fine to pay
                chkBox.checked = true;
            }

            document.getElementById('loading').style.display = 'none';
            // document.getElementById('main-content').classList.remove('hidden'); // Removed as main-content ID no longer exists in new layout

        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to load transaction details.');
    }
}

async function submitReturn(e, issueId) {
    e.preventDefault();
    const btn = document.getElementById('btn-submit');
    btn.disabled = true;
    btn.innerText = 'Processing...';

    const formData = new FormData(e.target);
    const payload = Object.fromEntries(formData.entries());

    try {
        const response = await fetch(`/api/fines/${issueId}/pay`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        if (result.success) {
            alert('Return Confirmed! Book is now Available.');
            window.location.href = '../user/dashboard.html';
        } else {
            alert(`Failed: ${result.message}`);
            btn.disabled = false;
            btn.innerText = 'Complete Return';
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Server connection failed.');
        btn.disabled = false;
    }
}
