let allIssues = [];

document.addEventListener('DOMContentLoaded', () => {
    // Set Home Link
    const user = JSON.parse(sessionStorage.getItem('lms_user'));
    const homeLink = document.getElementById('home-link');
    if (user && user.role === 'Admin') {
        homeLink.href = '../admin/dashboard.html';
    } else {
        homeLink.href = '../user/dashboard.html';
    }
    homeLink.innerHTML = '&larr; Return to Home';

    // Auto-fill member filter logic
    if (user && user.membership_id) {
        document.getElementById('member_filter').value = user.membership_id;
    }

    fetchActiveIssues();
});

async function fetchActiveIssues() {
    const memberId = document.getElementById('member_filter').value.trim();

    let url = '/api/issues?status=Active';
    if (memberId) {
        url += `&member_id=${encodeURIComponent(memberId)}`;
    }

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.success) {
            allIssues = data.issues;
            populateDropdowns(allIssues);
        } else {
            console.error('Failed to active issues');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function populateDropdowns(issues) {
    const bookSelect = document.getElementById('book_name_select');
    const serialSelect = document.getElementById('serial_no_select');

    // Clear existing (keep default)
    bookSelect.length = 1;
    serialSelect.length = 1;

    issues.forEach(issue => {
        // Book Option
        const optBook = document.createElement('option');
        optBook.value = issue.issue_id; // Use Issue ID as value for easy lookup
        optBook.text = `${issue.title} (Issued to: ${issue.member_name})`;
        bookSelect.appendChild(optBook);

        // Serial Option
        const optSerial = document.createElement('option');
        optSerial.value = issue.issue_id;
        optSerial.text = `${issue.serial_number} - ${issue.title}`;
        serialSelect.appendChild(optSerial);
    });
}

function onBookSelect() {
    const issueId = document.getElementById('book_name_select').value;
    syncSelection(issueId);
}

function onSerialSelect() {
    const issueId = document.getElementById('serial_no_select').value;
    syncSelection(issueId);
}

function syncSelection(issueId) {
    // Sync both dropdowns
    document.getElementById('book_name_select').value = issueId;
    document.getElementById('serial_no_select').value = issueId;

    if (!issueId) {
        clearForm();
        return;
    }

    const issue = allIssues.find(i => i.issue_id == issueId);
    if (issue) {
        document.getElementById('author_name').value = issue.author_director || 'Unknown';
        document.getElementById('issue_date').value = new Date(issue.issue_date).toLocaleDateString();
        document.getElementById('return_date').value = new Date(issue.expected_return_date).toLocaleDateString();
    }
}

function clearForm() {
    document.getElementById('author_name').value = '';
    document.getElementById('issue_date').value = '';
    document.getElementById('return_date').value = '';
}

async function processReturn() {
    const issueId = document.getElementById('book_name_select').value;
    const remarks = document.getElementById('remarks').value;

    if (!issueId) {
        alert('Please select a book/serial to return.');
        return;
    }

    const btn = document.querySelector('.btn-return') || document.querySelector('button[onclick="processReturn()"]');
    if (btn) {
        btn.disabled = true;
        btn.innerText = 'Checking...';
    }

    try {
        // 1. Check if there is a fine
        const checkResponse = await fetch(`/api/fines/${issueId}`);
        const checkData = await checkResponse.json();

        if (!checkData.success) {
            alert('Error checking fine details: ' + checkData.message);
            if (btn) { btn.disabled = false; btn.innerText = 'Return Book'; }
            return;
        }

        if (checkData.fine_amount > 0) {
            // Case A: Fine Exists -> Redirect to Pay Fine
            if (confirm(`Fine of ₹${checkData.fine_amount} detected. Redirecting to payment page...`)) {
                window.location.href = `pay_fine.html?issue_id=${issueId}`;
            } else {
                if (btn) { btn.disabled = false; btn.innerText = 'Return Book'; }
            }
        } else {
            // Case B: No Fine -> Return Immediately
            if (confirm('No fine due. Confirm return?')) {
                const payResponse = await fetch(`/api/fines/${issueId}/pay`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ fine_amount: 0, remarks: remarks || 'Returned via Quick Return' })
                });

                const payResult = await payResponse.json();
                if (payResult.success) {
                    alert('Book returned successfully!');
                    // Refresh the page or list
                    location.reload();
                } else {
                    alert('Return failed: ' + payResult.message);
                    if (btn) { btn.disabled = false; btn.innerText = 'Return Book'; }
                }
            } else {
                if (btn) { btn.disabled = false; btn.innerText = 'Return Book'; }
            }
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to process return. Server connection issue.');
        if (btn) { btn.disabled = false; btn.innerText = 'Return Book'; }
    }
}
