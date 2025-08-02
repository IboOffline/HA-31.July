const http = require('http');
const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, 'config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const { port, hostname } = config;

let posts = [
    {
        id: 1,
        title: 'Mein erster Beitrag',
        content: 'Hallo von meinem Node.js Server!',
        author: 'Ibo',
        date: '2024-07-31'
    },
    {
        id: 2,
        title: 'Was ich heute gelernt habe',
        content: 'Ich baue meine erste API!',
        author: 'Ibo',
        date: '2024-08-01'
    }
];
let nextId = 3;

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function getRequestBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', () => resolve(body));
        req.on('error', err => reject(err));
    });
}

const server = http.createServer(async (req, res) => {
    console.log(`Anfrage: ${req.method} ${req.url}`);

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.url === '/posts' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        await delay(300);
        res.end(JSON.stringify(posts));
    } else if (req.url.match(/^\/posts\/\d+$/) && req.method === 'GET') {
        const id = parseInt(req.url.split('/')[2]);
        const post = posts.find(p => p.id === id);

        if (post) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            await delay(300);
            res.end(JSON.stringify(post));
        } else {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'Beitrag nicht gefunden' }));
        }
    } else if (req.url === '/posts' && req.method === 'POST') {
        try {
            const body = await getRequestBody(req);
            const newPost = JSON.parse(body);

            if (!newPost.title || !newPost.content || !newPost.author) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ message: 'Titel, Inhalt und Autor sind Pflicht.' }));
                return;
            }

            newPost.id = nextId++;
            newPost.date = new Date().toISOString().split('T')[0];
            posts.push(newPost);

            res.writeHead(201, { 'Content-Type': 'application/json' });
            await delay(200);
            res.end(JSON.stringify(newPost));
        } catch (err) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'Ungültige Anfrage oder kein JSON.' }));
        }
    } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Endpunkt nicht gefunden' }));
    }
});

server.listen(port, hostname, () => {
    console.log(`Server läuft unter http://${hostname}:${port}/`);
    console.log(`GET    → http://${hostname}:${port}/posts`);
    console.log(`GET    → http://${hostname}:${port}/posts/1`);
    console.log(`POST   → http://${hostname}:${port}/posts`);
});