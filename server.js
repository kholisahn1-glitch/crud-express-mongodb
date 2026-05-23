const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const path = require('path');

const app = express();
const port = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

const url = 'mongodb://localhost:27017';
const client = new MongoClient(url);
const dbName = 'edu_pweb';

async function main() {
    try {
        await client.connect();
        console.log('Koneksi ke MongoDB edu_pweb berhasil! 🎉');
        const db = client.db(dbName);

        app.get('/', (req, res) => res.redirect('/mahasiswa'));

        // ==========================================
        // 1. ROUTE CRUD MAHASISWA
        // ==========================================
        app.get('/mahasiswa', async (req, res) => {
            const data = await db.collection('mahasiswa').find({}).toArray();
            res.render('mahasiswa', { data });
        });

        app.post('/mahasiswa/tambah', async (req, res) => {
            const body = req.body;
            // Simpan mk sebagai array
            if (body.mk && typeof body.mk === 'string') {
                body.mk = body.mk.split(',').map(s => s.trim()).filter(s => s);
            }
            await db.collection('mahasiswa').insertOne(body);
            res.redirect('/mahasiswa');
        });

        app.post('/mahasiswa/update/:id', async (req, res) => {
            const body = req.body;
            // Konversi mk dari "A, B" menjadi ["A", "B"]
            if (body.mk && typeof body.mk === 'string') {
                body.mk = body.mk.split(',').map(s => s.trim()).filter(s => s);
            }
            await db.collection('mahasiswa').updateOne(
                { _id: new ObjectId(req.params.id) },
                { $set: body }
            );
            res.redirect('/mahasiswa');
        });

        app.get('/mahasiswa/hapus/:id', async (req, res) => {
            await db.collection('mahasiswa').deleteOne({ _id: new ObjectId(req.params.id) });
            res.redirect('/mahasiswa');
        });

        // ==========================================
        // 2. ROUTE CRUD DOSEN
        // ==========================================
        app.get('/dosen', async (req, res) => {
            const data = await db.collection('dosen').find({}).toArray();
            res.render('dosen', { data });
        });

        app.post('/dosen/tambah', async (req, res) => {
            await db.collection('dosen').insertOne(req.body);
            res.redirect('/dosen');
        });

        app.post('/dosen/update/:id', async (req, res) => {
            await db.collection('dosen').updateOne(
                { _id: new ObjectId(req.params.id) },
                { $set: req.body }
            );
            res.redirect('/dosen');
        });

        app.get('/dosen/hapus/:id', async (req, res) => {
            await db.collection('dosen').deleteOne({ _id: new ObjectId(req.params.id) });
            res.redirect('/dosen');
        });

        // ==========================================
        // 3. ROUTE CRUD MATAKULIAH
        // ==========================================
        app.get('/matakuliah', async (req, res) => {
            const data = await db.collection('matakuliah').find({}).toArray();
            res.render('matakuliah', { data });
        });

        app.post('/matakuliah/tambah', async (req, res) => {
            await db.collection('matakuliah').insertOne(req.body);
            res.redirect('/matakuliah');
        });

        app.post('/matakuliah/update/:id', async (req, res) => {
            await db.collection('matakuliah').updateOne(
                { _id: new ObjectId(req.params.id) },
                { $set: req.body }
            );
            res.redirect('/matakuliah');
        });

        app.get('/matakuliah/hapus/:id', async (req, res) => {
            await db.collection('matakuliah').deleteOne({ _id: new ObjectId(req.params.id) });
            res.redirect('/matakuliah');
        });

        app.listen(port, () => console.log(`Server berjalan di http://localhost:${port}`));
    } catch (error) {
        console.error('Koneksi database gagal:', error);
    }
}
main();