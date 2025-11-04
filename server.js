const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const SOPS_FILE = path.join(__dirname, 'sops.json');

app.use(express.json());
app.use(express.static('public'));

app.get('/api/sops', (req, res) => {
    const { q, department } = req.query;
    fs.readFile(SOPS_FILE, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).send('Error reading SOPs file.');
        }
        let sops = JSON.parse(data || '[]');

        if (q) {
            const searchTerm = q.toLowerCase();
            sops = sops.filter(sop =>
                sop.title.toLowerCase().includes(searchTerm) ||
                sop.details.toLowerCase().includes(searchTerm)
            );
        }

        if (department) {
            sops = sops.filter(sop => sop.department === department);
        }

        res.json(sops);
    });
});

app.post('/api/sops', (req, res) => {
    fs.readFile(SOPS_FILE, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).send('Error reading SOPs file.');
        }
        const sops = JSON.parse(data || '[]');
        sops.push(req.body);
        fs.writeFile(SOPS_FILE, JSON.stringify(sops, null, 2), (err) => {
            if (err) {
                return res.status(500).send('Error writing SOPs file.');
            }
            res.status(201).send('SOP added.');
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});