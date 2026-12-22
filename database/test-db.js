
const db = require('./db');

console.log('==============================');
console.log('LIBRARY DATABASE TEST');
console.log('==============================');

try {
    const tables = db.prepare(`
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
        AND name NOT LIKE 'sqlite_%'
    `).all();

    console.log('\nDATABASE TABLES:');

    tables.forEach((table, index) => {
        console.log(`${index + 1}. ${table.name}`);
    });

    console.log('\nTOTAL TABLES:', tables.length);

    if (tables.length === 7) {
        console.log('SUCCESS: ALL TABLES CREATED!');
    } else {
        console.log('WARNING: TABLE COUNT IS NOT 7');
    }

} catch (error) {
    console.error('DATABASE ERROR:', error.message);

} finally {
    db.close();
}
