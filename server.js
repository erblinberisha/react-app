import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3001;
const componentsDir = path.join(__dirname, 'src/components/generated');

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

// Ensure components directory exists
if (!fs.existsSync(componentsDir)) {
  fs.mkdirSync(componentsDir, { recursive: true });
}

// Save component
app.post('/api/components/save', (req, res) => {
  try {
    const { name, code } = req.body;
    if (!name || !code) {
      return res.status(400).json({ error: 'Name and code required' });
    }

    const fileName = name.replace(/\s+/g, '-').toLowerCase() + '.jsx';
    const filePath = path.join(componentsDir, fileName);

    fs.writeFileSync(filePath, code);
    res.json({ success: true, fileName, filePath: `/src/components/generated/${fileName}` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// List saved components
app.get('/api/components/list', (req, res) => {
  try {
    const files = fs.readdirSync(componentsDir);
    const components = files.map(file => ({
      name: file.replace('.jsx', '').replace(/-/g, ' '),
      fileName: file,
      path: `/src/components/generated/${file}`
    }));
    res.json({ components });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get component code
app.get('/api/components/:name', (req, res) => {
  try {
    const { name } = req.params;
    const filePath = path.join(componentsDir, name + '.jsx');

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Component not found' });
    }

    const code = fs.readFileSync(filePath, 'utf-8');
    res.json({ code });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Component server running on http://localhost:${PORT}`);
});
