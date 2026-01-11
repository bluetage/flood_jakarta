import express from 'express';
import cors from 'cors';
import { initDatabase, getWords, saveScore, getTopScores, deleteScores } from './db.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// 데이터베이스 초기화
await initDatabase();

// 단어 가져오기
app.get('/api/words/:language/:level', async (req, res) => {
  try {
    const { language, level } = req.params;
    const words = await getWords(language, parseInt(level));
    res.json({ words });
  } catch (error) {
    console.error('Error fetching words:', error);
    res.status(500).json({ error: 'Failed to fetch words' });
  }
});

// 점수 저장
app.post('/api/scores', async (req, res) => {
  try {
    const { name, language, score, level } = req.body;
    const id = await saveScore(name, language, score, level);
    res.json({ id, success: true });
  } catch (error) {
    console.error('Error saving score:', error);
    res.status(500).json({ error: 'Failed to save score' });
  }
});

// 최고 점수 가져오기
app.get('/api/scores/:language', async (req, res) => {
  try {
    const { language } = req.params;
    const scores = await getTopScores(language, 10);
    res.json({ scores });
  } catch (error) {
    console.error('Error fetching scores:', error);
    res.status(500).json({ error: 'Failed to fetch scores' });
  }
});

// 점수 삭제 (언어별 또는 전체)
app.delete('/api/scores/:language?', async (req, res) => {
  try {
    const { language } = req.params;
    const deletedCount = await deleteScores(language || null);
    res.json({ success: true, deletedCount });
  } catch (error) {
    console.error('Error deleting scores:', error);
    res.status(500).json({ error: 'Failed to delete scores' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
