document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page; // 'books', 'movies', 'members', 'active_issues', 'overdue'
    loadReport(page);
});

async function loadReport(type) {
    const tbody = document.getElementById('report-body');
    const loading = document.getElementById('loading');

    let url = '';

    if (type === 'books') url = '/api/items?type=B';
    else if (type === 'movies') url = '/api/items?type=M';
    else if (type === 'members') url = '/api/members';
    else if (type === 'active_issues') url = '/api/issues?status=Active';
    else if (type === 'overdue') url = '/api/issues?overdue=true';

    try {
        const response = await fetch(url);
        const data = await response.json();

        loading.style.display = 'none';
        tbody.innerHTML = '';

        if (data.success) {
            const list = data.items || data.members || data.issues || [];

            if (list.length === 0) {
                tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;">No records found.</td></tr>';
                return;
            }

            list.forEach(item => {
                const tr = document.createElement('tr');
                if (type === 'members') {
                    tr.innerHTML = `
                        <td>${item.membership_id}</td>
                        <td>${item.first_name} ${item.last_name}</td>
                        <td>${item.contact_number}</td>
                        <td>${item.contact_address || '-'}</td>
                        <td>${item.aadhar_number}</td>
                        <td>${new Date(item.start_date).toLocaleDateString()}</td>
                        <td>${new Date(item.end_date).toLocaleDateString()}</td>
                        <td><span class="status-badge status-${item.status.toLowerCase()}">${item.status}</span></td>
                        <td>₹${item.amount_pending || 0}</td>
                    `;
                } else if (type === 'active_issues') {
                    tr.innerHTML = `
                        <td>${item.issue_id}</td>
                        <td>${item.title || 'Unknown Title'} (${item.serial_number})</td>
                        <td>${item.serial_number}</td>
                        <td>${item.member_name || 'N/A'}</td>
                        <td>${item.membership_id}</td>
                        <td>${new Date(item.issue_date).toLocaleDateString()}</td>
                        <td>${new Date(item.expected_return_date).toLocaleDateString()}</td>
                        <td><span class="status-badge status-active">${item.issue_status}</span></td>
                    `;
                } else if (type === 'overdue') {
                    const due = new Date(item.expected_return_date);
                    const now = new Date();
                    const diffTime = now - due;
                    const daysOver = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    const fine = daysOver > 0 ? daysOver * 5 : 0; // 5 INR/day

                    tr.innerHTML = `
                        <td>${item.title || 'Unknown Title'} (${item.serial_number})</td>
                        <td>${item.member_name || 'N/A'} (${item.membership_id})</td>
                        <td>-</td>
                        <td>${new Date(item.issue_date).toLocaleDateString()}</td>
                        <td>${due.toLocaleDateString()}</td>
                        <td style="color:red; font-weight:bold;">${daysOver} Days</td>
                        <td class="fine-col">₹${fine}</td>
                    `;
                } else {
                    // Books or Movies
                    tr.innerHTML = `
                        <td>${item.serial_number}</td>
                        <td>${item.title}</td>
                        <td>${item.author_director}</td>
                        <td>${item.category}</td>
                        <td><span class="status-badge status-${item.status ? item.status.toLowerCase().replace(' ', '-') : 'unknown'}">${item.status || 'Unknown'}</span></td>
                        <td>₹${item.cost}</td>
                        <td>${item.procurement_date ? new Date(item.procurement_date).toLocaleDateString() : '-'}</td>
                    `;
                }
                tbody.appendChild(tr);
            });
        } else {
            tbody.innerHTML = `<tr><td colspan="10" style="color:red;">Error: ${data.message}</td></tr>`;
        }
    } catch (error) {
        console.error('Error:', error);
        loading.innerText = 'Failed to load report.';
    }
}
