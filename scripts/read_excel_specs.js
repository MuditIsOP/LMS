const fs = require('fs');

const DATA_FILE = 'excel_requirements.json';
const TARGET_SHEETS = [
    'Book Available',
    'Search Results',
    'Book Issue',
    'Return Book',
    'Pay Fine'
];

try {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));

    let output = '';
    TARGET_SHEETS.forEach(sheet => {
        if (data.sheets[sheet]) {
            output += `\n=== SHEET: ${sheet} ===\n`;
            data.sheets[sheet].forEach(row => {
                output += JSON.stringify(row) + '\n';
            });
        } else {
            output += `\n=== SHEET: ${sheet} NOT FOUND ===\n`;
        }
    });
    fs.writeFileSync('specs.txt', output);
    console.log('Specs written to specs.txt');
} catch (error) {
    console.error('Error:', error.message);
}
