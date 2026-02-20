const http = require('http');

function request(path) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'GET',
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                console.log(`[GET ${path}] Status: ${res.statusCode}`);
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
    console.log('--- Testing Search API ---');

    console.log('\n1. Search by Keyword ("Science")...');
    try {
        const res = await request('/api/search?q=Science');
        if (res.success && res.results.length > 0) {
            console.log(`✅ Found ${res.results.length} items matching "Science".`);
            console.log('   Sample:', res.results[0].title, `(${res.results[0].serial_number})`);
        } else {
            console.log('❌ No results found or error:', res.message);
        }

        console.log('\n2. Filter by Type ("Movie")...');
        const movRes = await request('/api/search?type=Movie');
        if (movRes.success) {
            const allMovies = movRes.results.every(r => r.type === 'M');
            if (allMovies && movRes.results.length > 0) {
                console.log(`✅ Retrieved only Movies (${movRes.results.length} found).`);
            } else if (movRes.results.length === 0) {
                console.log('⚠️ No movies found (Create some to verify).');
            } else {
                console.log('❌ Filter failed. Included non-movies.');
            }
        }

        console.log('\n3. Check Availability Status...');
        // Find an item that we know is "Available" (from previous tests, SC-B-...)
        const availRes = await request('/api/search?q=Universe'); // Assuming "Universe in a Nutshell" exists
        if (availRes.success && availRes.results.length > 0) {
            const item = availRes.results[0];
            console.log(`   Item: ${item.title}, Status: ${item.status}`);
            if (item.status === 'Available') {
                console.log('✅ Status correctly reported as Available.');
            } else {
                console.log('⚠️ Status is not Available (might be correct if modified).');
            }
        } else {
            console.log('⚠️ Could not find specific test item.');
        }

    } catch (err) {
        console.error('Test Failed:', err.message);
    }
}

runTests();
