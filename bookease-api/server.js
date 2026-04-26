const express = require('express');
const cors = require('cors');
const { execFile } = require('child_process');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Path to the compiled C++ executable inside the final project folder
const exePath = path.join(__dirname, '..', 'BookEase.exe');
const cwdPath = path.join(__dirname, '..');

// Helper function to execute the C++ binary and capture JSON
const execBackend = (args) => {
    return new Promise((resolve, reject) => {
        execFile(exePath, args, { cwd: cwdPath }, (error, stdout, stderr) => {
            if (error) {
                console.error('C++ Backend Error:', error);
                return reject({ error: 'Backend Execution Failed', details: stderr });
            }
            try {
                // The actual JSON is always printed on the very last line of stdout.
                const lines = stdout.trim().split('\n');
                const jsonStr = lines[lines.length - 1].trim();
                resolve(JSON.parse(jsonStr));
            } catch (e) {
                console.error("Failed to parse JSON from C++:", stdout);
                reject({ error: 'Invalid JSON from backend', raw_stdout: stdout });
            }
        });
    });
};

// ── Web API Endpoints ──

// GET all customers
app.get('/api/customers', async (req, res) => {
    try {
        const data = await execBackend(['--get-customers']);
        res.json(data);
    } catch (e) { res.status(500).json(e); }
});

// GET all bookings
app.get('/api/bookings', async (req, res) => {
    try {
        const data = await execBackend(['--get-bookings']);
        res.json(data);
    } catch (e) { res.status(500).json(e); }
});

// POST add customer
app.post('/api/customers', async (req, res) => {
    const { name, phone, email } = req.body;
    try {
        const data = await execBackend(['--add-customer', name, phone, email]);
        res.json(data);
    } catch (e) { res.status(500).json(e); }
});

// POST make reservation
app.post('/api/reservations', async (req, res) => {
    const { custId, date, hour, minute, duration, service, notes } = req.body;
    try {
        const data = await execBackend(['--add-reservation', custId, date, hour, minute, duration, service, notes || '']);
        res.json(data);
    } catch (e) { res.status(500).json(e); }
});

// POST add walk-in
app.post('/api/walkins', async (req, res) => {
    const { custId, date, hour, minute, service, staff } = req.body;
    try {
        const data = await execBackend(['--add-walkin', custId, date, hour, minute, service, staff]);
        res.json(data);
    } catch (e) { res.status(500).json(e); }
});

// DELETE cancel booking
app.delete('/api/bookings/:id', async (req, res) => {
    try {
        const data = await execBackend(['--cancel-booking', req.params.id]);
        res.json(data);
    } catch (e) { res.status(500).json(e); }
});

app.listen(PORT, () => {
    console.log(`[BookEase API] Node.js Middleware running on http://localhost:${PORT}`);
    console.log(`[BookEase API] Hooked into C++ backend at ${exePath}`);
});
