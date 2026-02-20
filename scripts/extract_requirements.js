const xlsx = require('xlsx');
const fs = require('fs');

const FILE_PATH = 'technical coding 2Library Management 1 (1).xlsx';
const OUTPUT_FILE = 'excel_requirements.json';

try {
    console.log('Current directory:', process.cwd());
    console.log('Files in directory:', fs.readdirSync('.'));

    if (!fs.existsSync(FILE_PATH)) {
        console.error('File not found:', FILE_PATH);
        process.exit(1);
    }

    console.log('Attempting to read file:', FILE_PATH);
    const workbook = xlsx.readFile(FILE_PATH);
    const result = {
        sheetNames: workbook.SheetNames,
        sheets: {}
    };

    workbook.SheetNames.forEach(sheetName => {
        const worksheet = workbook.Sheets[sheetName];
        // Convert sheet to JSON (array of objects)
        const jsonData = xlsx.utils.sheet_to_json(worksheet, { header: 1 }); // Header: 1 returns array of arrays (raw row data)
        result.sheets[sheetName] = jsonData;
    });

    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(result, null, 2));
    console.log(`Excel data extracted to ${OUTPUT_FILE}`);
} catch (error) {
    console.error('Error reading Excel file:', error.message);
}
