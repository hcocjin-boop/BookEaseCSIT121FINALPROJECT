const { execFile } = require('child_process');
const path = require('path');

const exePath = path.join('c:\\Users\\MSI CYBORG\\Documents\\csit121 finals', 'BookEase.exe');

execFile(exePath, ['--get-customers'], { cwd: 'c:\\Users\\MSI CYBORG\\Documents\\csit121 finals' }, (error, stdout, stderr) => {
    try {
        const lines = stdout.trim().split('\n');
        const jsonStr = lines[lines.length - 1].trim();
        const data = JSON.parse(jsonStr);
        console.log("SUCCESS! Parsed data length:", data.length);
    } catch (e) {
        console.error("FAILED TO PARSE. Output was:", stdout);
    }
});
