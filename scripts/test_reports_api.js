const http = require('http');

function request(method, path) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                console.log(`[${method} ${path}] Status: ${res.statusCode}`);
                try {
                    resolve(JSON.parse(body));
                } catch (e) {
                    reject(new Error(`Failed to parse JSON. Body: ${body}`));
                }
            });
        });

        req.on('error', (e) => reject(e));
        req.end();
    });
}

async function runTests() {
    console.log('--- Testing Reports API ---');

    console.log('\n1. Fetch All Items (Books + Movies)...');
    try {
        const allRes = await request('GET', '/api/items');
        if (allRes.success) {
            console.log(`✅ Found ${allRes.items.length} total items.`);
        } else {
            console.log('❌ Failed to fetch items:', allRes.message);
        }

        console.log('\n2. Fetch only Books (type=B)...');
        const booksRes = await request('GET', '/api/items?type=B');
        if (booksRes.success) {
            console.log(`✅ Found ${booksRes.items.length} books.`);
            if (booksRes.items.length > 0 && booksRes.items.every(i => i.type === 'B')) {
                console.log('✅ All returned items are Books.');
            } else if (booksRes.items.length > 0) {
                console.log('❌ Filter failed: Found non-books.');
            }
        }

        console.log('\n3. Fetch only Movies (type=M)...');
        const moviesRes = await request('GET', '/api/items?type=M');
        if (moviesRes.success) {
            console.log(`✅ Found ${moviesRes.items.length} movies.`);
        }

    } catch (err) {
        console.error('Test Failed:', err.message);
    }
}

runTests();
