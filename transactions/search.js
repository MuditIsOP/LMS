let allItems = [];

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(sessionStorage.getItem('lms_user'));
    const homeLink = document.getElementById('home-link');
    if (user && user.role === 'Admin') {
        homeLink.href = '../admin/dashboard.html';
    } else {
        homeLink.href = '../user/dashboard.html';
    }
    homeLink.innerHTML = '&larr; Return to Home';

    // Initialize Dropdowns
    initializeDropdowns();
});

async function initializeDropdowns() {
    try {
        const response = await fetch('/api/items');
        const data = await response.json();

        if (data.success) {
            allItems = data.items;
            populateBookDropdown(allItems);
            populateAuthorDropdown(allItems);

            // Add Event Listeners for Cascading Logic
            document.getElementById('book_name_input').addEventListener('change', onBookChange);
            document.getElementById('author_input').addEventListener('change', onAuthorChange);
        }
    } catch (e) {
        console.error('Failed to load items', e);
    }
}

function populateBookDropdown(items) {
    const select = document.getElementById('book_name_input');
    const currentVal = select.value;
    select.innerHTML = '<option value="">-- Select Book --</option>';

    const titles = [...new Set(items.map(i => i.title))].sort();
    titles.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t;
        opt.text = t;
        select.appendChild(opt);
    });

    // Restore value if still valid
    if (titles.includes(currentVal)) {
        select.value = currentVal;
    }
}

function populateAuthorDropdown(items) {
    const select = document.getElementById('author_input');
    const currentVal = select.value;
    select.innerHTML = '<option value="">-- Select Author --</option>';

    const authors = [...new Set(items.map(i => i.author_director))].sort();
    authors.forEach(a => {
        const opt = document.createElement('option');
        opt.value = a;
        opt.text = a;
        select.appendChild(opt);
    });

    // Restore value if still valid
    if (authors.includes(currentVal)) {
        select.value = currentVal;
    }
}

function onBookChange() {
    const selectedBook = document.getElementById('book_name_input').value;
    const authorSelect = document.getElementById('author_input');

    if (selectedBook) {
        // Find author for this book
        const book = allItems.find(i => i.title === selectedBook);
        if (book) {
            authorSelect.value = book.author_director;
        }
    } else {
        // Context cleared? Reset filters? 
        // If Book cleared, and Author is set, we might want to keep Author or reset.
        // Let's reset to full list if both are empty, or filter based on Author if Author is present.
        if (authorSelect.value) {
            onAuthorChange(); // Re-trigger author filter
        } else {
            populateAuthorDropdown(allItems); // Reset
        }
    }
}

function onAuthorChange() {
    const selectedAuthor = document.getElementById('author_input').value;

    if (selectedAuthor) {
        // Filter books by this author
        const filteredItems = allItems.filter(i => i.author_director === selectedAuthor);
        populateBookDropdown(filteredItems);
    } else {
        // Author cleared. Reset books to full list.
        populateBookDropdown(allItems);

        // If a book was selected, it might now be invalid if we just reset? 
        // Actually populateBookDropdown tries to keep value. 
        // But if we cleared author, we probably want to see all books again.
    }
}

async function performSearch() {
    // Search based on current dropdown values
    const bookName = document.getElementById('book_name_input').value;
    const authorName = document.getElementById('author_input').value;
    const resultsArea = document.getElementById('results-area');
    const tbody = document.getElementById('results-body');

    if (!bookName && !authorName) {
        alert('Please select a Book or Author.');
        return;
    }

    // Logic: filtered items are what we want to show.
    // If Book is selected, show that book (and its copies).
    // If only Author selected, show all books by author.

    let results = allItems;

    if (bookName) {
        results = results.filter(i => i.title === bookName);
    }
    if (authorName) {
        results = results.filter(i => i.author_director === authorName);
    }

    tbody.innerHTML = '';

    if (results.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 2rem; color: var(--text-muted);">No matching results found.</td></tr>';
    } else {
        results.forEach(item => {
            const tr = document.createElement('tr');
            const isAvailable = item.status === 'Available';
            const availText = isAvailable ? 'Y' : 'N';
            const availClass = isAvailable ? 'color: #166534; font-weight: bold; background: #dcfce7; border-radius: 99px; padding: 0.25rem 0.75rem;' : 'color: #991b1b; background: #fee2e2; border-radius: 99px; padding: 0.25rem 0.75rem;';

            const radioHtml = isAvailable
                ? `<input type="radio" name="selected_book" value="${item.serial_number}" style="width: 1.2rem; height: 1.2rem; cursor: pointer; accent-color: var(--primary-color);">`
                : `<input type="radio" disabled style="width: 1.2rem; height: 1.2rem; cursor: not-allowed; opacity: 0.5;">`;

            tr.innerHTML = `
                <td style="text-align: center;">${radioHtml}</td>
                <td style="font-weight: 500;">${item.title}</td>
                <td>${item.author_director}</td>
                <td style="font-family: monospace;">${item.serial_number}</td>
                <td style="text-align: center;"><span style="${availClass}">${availText}</span></td>
            `;
            tbody.appendChild(tr);
        });
    }
    resultsArea.classList.remove('hidden');
    resultsArea.scrollIntoView({ behavior: 'smooth' });
}

function proceedToIssue() {
    const selected = document.querySelector('input[name="selected_book"]:checked');
    if (!selected) {
        alert('Please select a book to issue.');
        return;
    }
    window.location.href = `issue.html?serial=${selected.value}`;
}
