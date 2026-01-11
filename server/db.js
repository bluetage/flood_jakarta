import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const { Pool } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'jakarta_game',
  password: process.env.DB_PASSWORD || '!QAZ2wsx',
  port: process.env.DB_PORT || 5432,
});

// 데이터베이스 초기화
export async function initDatabase() {
  try {
    // 테이블 생성
    await pool.query(`
      CREATE TABLE IF NOT EXISTS scores (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        language VARCHAR(20) NOT NULL,
        score INTEGER NOT NULL,
        level INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS words (
        id SERIAL PRIMARY KEY,
        language VARCHAR(20) NOT NULL,
        word VARCHAR(100) NOT NULL,
        min_level INTEGER NOT NULL,
        max_level INTEGER NOT NULL,
        UNIQUE(language, word)
      )
    `);

    // 인덱스 생성
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_scores_language_score 
      ON scores(language, score DESC)
    `);

    // 초기 단어 데이터 확인 및 삽입
    const wordCount = await pool.query('SELECT COUNT(*) FROM words');
    if (wordCount.rows[0].count === '0') {
      await insertInitialWords();
    }

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}

// 초기 단어 데이터 삽입
async function insertInitialWords() {
  const words = {
    korean: [
      // Level 1-3 단어들 (가장 쉬운 단어)
      { word: '사과', min: 1, max: 3 },
      { word: '바나나', min: 1, max: 3 },
      { word: '자동차', min: 1, max: 3 },
      { word: '학교', min: 1, max: 3 },
      { word: '친구', min: 1, max: 3 },
      { word: '책상', min: 1, max: 3 },
      { word: '의자', min: 1, max: 3 },
      { word: '컴퓨터', min: 1, max: 3 },
      { word: '핸드폰', min: 1, max: 3 },
      { word: '물고기', min: 1, max: 3 },
      { word: '강아지', min: 1, max: 3 },
      { word: '고양이', min: 1, max: 3 },
      { word: '나무', min: 1, max: 3 },
      { word: '꽃', min: 1, max: 3 },
      { word: '하늘', min: 1, max: 3 },
      { word: '별', min: 1, max: 3 },
      { word: '달', min: 1, max: 3 },
      { word: '태양', min: 1, max: 3 },
      { word: '바다', min: 1, max: 3 },
      { word: '산', min: 1, max: 3 },
      // Level 2-4 단어들
      { word: '인도네시아', min: 2, max: 4 },
      { word: '자카르타', min: 2, max: 4 },
      { word: '프로그래밍', min: 2, max: 4 },
      { word: '컴퓨터과학', min: 2, max: 4 },
      { word: '인공지능', min: 2, max: 4 },
      { word: '데이터베이스', min: 2, max: 4 },
      { word: '알고리즘', min: 2, max: 4 },
      { word: '네트워크', min: 2, max: 4 },
      { word: '보안시스템', min: 2, max: 4 },
      { word: '소프트웨어', min: 2, max: 4 },
      { word: '하드웨어', min: 2, max: 4 },
      { word: '운영체제', min: 2, max: 4 },
      { word: '프로그램', min: 2, max: 4 },
      { word: '애플리케이션', min: 2, max: 4 },
      { word: '웹사이트', min: 2, max: 4 },
      { word: '인터넷', min: 2, max: 4 },
      { word: '이메일', min: 2, max: 4 },
      { word: '메시지', min: 2, max: 4 },
      { word: '파일', min: 2, max: 4 },
      { word: '폴더', min: 2, max: 4 },
      // Level 3-5 단어들
      { word: '기계학습', min: 3, max: 5 },
      { word: '딥러닝', min: 3, max: 5 },
      { word: '블록체인', min: 3, max: 5 },
      { word: '클라우드컴퓨팅', min: 3, max: 5 },
      { word: '사이버보안', min: 3, max: 5 },
      { word: '빅데이터', min: 3, max: 5 },
      { word: '사물인터넷', min: 3, max: 5 },
      { word: '가상현실', min: 3, max: 5 },
      { word: '증강현실', min: 3, max: 5 },
      { word: '양자컴퓨터', min: 3, max: 5 },
      // Level 4-6 단어들 (초등 중급)
      { word: '수학', min: 4, max: 6 },
      { word: '과학', min: 4, max: 6 },
      { word: '국어', min: 4, max: 6 },
      { word: '영어', min: 4, max: 6 },
      { word: '사회', min: 4, max: 6 },
      { word: '체육', min: 4, max: 6 },
      { word: '음악', min: 4, max: 6 },
      { word: '미술', min: 4, max: 6 },
      { word: '도서관', min: 4, max: 6 },
      { word: '운동장', min: 4, max: 6 },
      { word: '교실', min: 4, max: 6 },
      { word: '선생님', min: 4, max: 6 },
      { word: '학생', min: 4, max: 6 },
      { word: '공책', min: 4, max: 6 },
      { word: '연필', min: 4, max: 6 },
      { word: '지우개', min: 4, max: 6 },
      { word: '가방', min: 4, max: 6 },
      { word: '점심', min: 4, max: 6 },
      { word: '도시락', min: 4, max: 6 },
      { word: '물병', min: 4, max: 6 },
      // Level 5-7 단어들 (초등 고급)
      { word: '동물원', min: 5, max: 7 },
      { word: '박물관', min: 5, max: 7 },
      { word: '미술관', min: 5, max: 7 },
      { word: '공원', min: 5, max: 7 },
      { word: '놀이터', min: 5, max: 7 },
      { word: '그네', min: 5, max: 7 },
      { word: '시소', min: 5, max: 7 },
      { word: '미끄럼틀', min: 5, max: 7 },
      { word: '자전거', min: 5, max: 7 },
      { word: '인라인스케이트', min: 5, max: 7 },
      { word: '축구', min: 5, max: 7 },
      { word: '야구', min: 5, max: 7 },
      { word: '농구', min: 5, max: 7 },
      { word: '배구', min: 5, max: 7 },
      { word: '테니스', min: 5, max: 7 },
      { word: '수영', min: 5, max: 7 },
      { word: '독서', min: 5, max: 7 },
      { word: '그림그리기', min: 5, max: 7 },
      { word: '악기연주', min: 5, max: 7 },
      { word: '노래부르기', min: 5, max: 7 },
      // Level 6-8 단어들 (초등 상급)
      { word: '가족', min: 6, max: 8 },
      { word: '아버지', min: 6, max: 8 },
      { word: '어머니', min: 6, max: 8 },
      { word: '형제', min: 6, max: 8 },
      { word: '자매', min: 6, max: 8 },
      { word: '할아버지', min: 6, max: 8 },
      { word: '할머니', min: 6, max: 8 },
      { word: '삼촌', min: 6, max: 8 },
      { word: '이모', min: 6, max: 8 },
      { word: '사촌', min: 6, max: 8 },
      { word: '생일', min: 6, max: 8 },
      { word: '축하', min: 6, max: 8 },
      { word: '선물', min: 6, max: 8 },
      { word: '케이크', min: 6, max: 8 },
      { word: '초', min: 6, max: 8 },
      { word: '파티', min: 6, max: 8 },
      { word: '여행', min: 6, max: 8 },
      { word: '휴가', min: 6, max: 8 },
      { word: '방학', min: 6, max: 8 },
      { word: '여름', min: 6, max: 8 },
      // Level 7-9 단어들 (초등 최상급)
      { word: '겨울', min: 7, max: 9 },
      { word: '봄', min: 7, max: 9 },
      { word: '가을', min: 7, max: 9 },
      { word: '계절', min: 7, max: 9 },
      { word: '날씨', min: 7, max: 9 },
      { word: '비', min: 7, max: 9 },
      { word: '눈', min: 7, max: 9 },
      { word: '바람', min: 7, max: 9 },
      { word: '구름', min: 7, max: 9 },
      { word: '무지개', min: 7, max: 9 },
      { word: '번개', min: 7, max: 9 },
      { word: '천둥', min: 7, max: 9 },
      { word: '안개', min: 7, max: 9 },
      { word: '서리', min: 7, max: 9 },
      { word: '얼음', min: 7, max: 9 },
      { word: '눈사람', min: 7, max: 9 },
      { word: '스키', min: 7, max: 9 },
      { word: '썰매', min: 7, max: 9 },
      { word: '장갑', min: 7, max: 9 },
      { word: '목도리', min: 7, max: 9 },
      // Level 8-10 단어들 (초등 최고급)
      { word: '우주', min: 8, max: 10 },
      { word: '지구', min: 8, max: 10 },
      { word: '달', min: 8, max: 10 },
      { word: '화성', min: 8, max: 10 },
      { word: '목성', min: 8, max: 10 },
      { word: '토성', min: 8, max: 10 },
      { word: '우주선', min: 8, max: 10 },
      { word: '로켓', min: 8, max: 10 },
      { word: '우주비행사', min: 8, max: 10 },
      { word: '별자리', min: 8, max: 10 },
      { word: '은하수', min: 8, max: 10 },
      { word: '혜성', min: 8, max: 10 },
      { word: '소행성', min: 8, max: 10 },
      { word: '블랙홀', min: 8, max: 10 },
      { word: '은하계', min: 8, max: 10 },
      { word: '태양계', min: 8, max: 10 },
      { word: '행성', min: 8, max: 10 },
      { word: '위성', min: 8, max: 10 },
      { word: '망원경', min: 8, max: 10 },
      { word: '천문대', min: 8, max: 10 },
    ],
    english: [
      // Level 1-3
      { word: 'apple', min: 1, max: 3 },
      { word: 'banana', min: 1, max: 3 },
      { word: 'car', min: 1, max: 3 },
      { word: 'school', min: 1, max: 3 },
      { word: 'friend', min: 1, max: 3 },
      { word: 'desk', min: 1, max: 3 },
      { word: 'chair', min: 1, max: 3 },
      { word: 'computer', min: 1, max: 3 },
      { word: 'phone', min: 1, max: 3 },
      { word: 'fish', min: 1, max: 3 },
      { word: 'dog', min: 1, max: 3 },
      { word: 'cat', min: 1, max: 3 },
      { word: 'tree', min: 1, max: 3 },
      { word: 'flower', min: 1, max: 3 },
      { word: 'sky', min: 1, max: 3 },
      { word: 'star', min: 1, max: 3 },
      { word: 'moon', min: 1, max: 3 },
      { word: 'sun', min: 1, max: 3 },
      { word: 'ocean', min: 1, max: 3 },
      { word: 'mountain', min: 1, max: 3 },
      // Level 2-4
      { word: 'Indonesia', min: 2, max: 4 },
      { word: 'Jakarta', min: 2, max: 4 },
      { word: 'programming', min: 2, max: 4 },
      { word: 'computer science', min: 2, max: 4 },
      { word: 'artificial intelligence', min: 2, max: 4 },
      { word: 'database', min: 2, max: 4 },
      { word: 'algorithm', min: 2, max: 4 },
      { word: 'network', min: 2, max: 4 },
      { word: 'security system', min: 2, max: 4 },
      { word: 'software', min: 2, max: 4 },
      { word: 'hardware', min: 2, max: 4 },
      { word: 'operating system', min: 2, max: 4 },
      { word: 'program', min: 2, max: 4 },
      { word: 'application', min: 2, max: 4 },
      { word: 'website', min: 2, max: 4 },
      { word: 'internet', min: 2, max: 4 },
      { word: 'email', min: 2, max: 4 },
      { word: 'message', min: 2, max: 4 },
      { word: 'file', min: 2, max: 4 },
      { word: 'folder', min: 2, max: 4 },
      // Level 3-5
      { word: 'machine learning', min: 3, max: 5 },
      { word: 'deep learning', min: 3, max: 5 },
      { word: 'blockchain', min: 3, max: 5 },
      { word: 'cloud computing', min: 3, max: 5 },
      { word: 'cybersecurity', min: 3, max: 5 },
      { word: 'big data', min: 3, max: 5 },
      { word: 'internet of things', min: 3, max: 5 },
      { word: 'virtual reality', min: 3, max: 5 },
      { word: 'augmented reality', min: 3, max: 5 },
      { word: 'quantum computer', min: 3, max: 5 },
      // Level 4-6 단어들 (초등 중급)
      { word: 'math', min: 4, max: 6 },
      { word: 'science', min: 4, max: 6 },
      { word: 'reading', min: 4, max: 6 },
      { word: 'writing', min: 4, max: 6 },
      { word: 'social studies', min: 4, max: 6 },
      { word: 'physical education', min: 4, max: 6 },
      { word: 'music', min: 4, max: 6 },
      { word: 'art', min: 4, max: 6 },
      { word: 'library', min: 4, max: 6 },
      { word: 'playground', min: 4, max: 6 },
      { word: 'classroom', min: 4, max: 6 },
      { word: 'teacher', min: 4, max: 6 },
      { word: 'student', min: 4, max: 6 },
      { word: 'notebook', min: 4, max: 6 },
      { word: 'pencil', min: 4, max: 6 },
      { word: 'eraser', min: 4, max: 6 },
      { word: 'backpack', min: 4, max: 6 },
      { word: 'lunch', min: 4, max: 6 },
      { word: 'lunchbox', min: 4, max: 6 },
      { word: 'water bottle', min: 4, max: 6 },
      // Level 5-7 단어들 (초등 고급)
      { word: 'zoo', min: 5, max: 7 },
      { word: 'museum', min: 5, max: 7 },
      { word: 'art gallery', min: 5, max: 7 },
      { word: 'park', min: 5, max: 7 },
      { word: 'playground', min: 5, max: 7 },
      { word: 'swing', min: 5, max: 7 },
      { word: 'seesaw', min: 5, max: 7 },
      { word: 'slide', min: 5, max: 7 },
      { word: 'bicycle', min: 5, max: 7 },
      { word: 'roller skates', min: 5, max: 7 },
      { word: 'soccer', min: 5, max: 7 },
      { word: 'baseball', min: 5, max: 7 },
      { word: 'basketball', min: 5, max: 7 },
      { word: 'volleyball', min: 5, max: 7 },
      { word: 'tennis', min: 5, max: 7 },
      { word: 'swimming', min: 5, max: 7 },
      { word: 'reading', min: 5, max: 7 },
      { word: 'drawing', min: 5, max: 7 },
      { word: 'playing music', min: 5, max: 7 },
      { word: 'singing', min: 5, max: 7 },
      // Level 6-8 단어들 (초등 상급)
      { word: 'family', min: 6, max: 8 },
      { word: 'father', min: 6, max: 8 },
      { word: 'mother', min: 6, max: 8 },
      { word: 'brother', min: 6, max: 8 },
      { word: 'sister', min: 6, max: 8 },
      { word: 'grandfather', min: 6, max: 8 },
      { word: 'grandmother', min: 6, max: 8 },
      { word: 'uncle', min: 6, max: 8 },
      { word: 'aunt', min: 6, max: 8 },
      { word: 'cousin', min: 6, max: 8 },
      { word: 'birthday', min: 6, max: 8 },
      { word: 'congratulations', min: 6, max: 8 },
      { word: 'present', min: 6, max: 8 },
      { word: 'cake', min: 6, max: 8 },
      { word: 'candle', min: 6, max: 8 },
      { word: 'party', min: 6, max: 8 },
      { word: 'travel', min: 6, max: 8 },
      { word: 'vacation', min: 6, max: 8 },
      { word: 'holiday', min: 6, max: 8 },
      { word: 'summer', min: 6, max: 8 },
      // Level 7-9 단어들 (초등 최상급)
      { word: 'winter', min: 7, max: 9 },
      { word: 'spring', min: 7, max: 9 },
      { word: 'autumn', min: 7, max: 9 },
      { word: 'season', min: 7, max: 9 },
      { word: 'weather', min: 7, max: 9 },
      { word: 'rain', min: 7, max: 9 },
      { word: 'snow', min: 7, max: 9 },
      { word: 'wind', min: 7, max: 9 },
      { word: 'cloud', min: 7, max: 9 },
      { word: 'rainbow', min: 7, max: 9 },
      { word: 'lightning', min: 7, max: 9 },
      { word: 'thunder', min: 7, max: 9 },
      { word: 'fog', min: 7, max: 9 },
      { word: 'frost', min: 7, max: 9 },
      { word: 'ice', min: 7, max: 9 },
      { word: 'snowman', min: 7, max: 9 },
      { word: 'skiing', min: 7, max: 9 },
      { word: 'sledding', min: 7, max: 9 },
      { word: 'gloves', min: 7, max: 9 },
      { word: 'scarf', min: 7, max: 9 },
      // Level 8-10 단어들 (초등 최고급)
      { word: 'space', min: 8, max: 10 },
      { word: 'earth', min: 8, max: 10 },
      { word: 'moon', min: 8, max: 10 },
      { word: 'mars', min: 8, max: 10 },
      { word: 'jupiter', min: 8, max: 10 },
      { word: 'saturn', min: 8, max: 10 },
      { word: 'spaceship', min: 8, max: 10 },
      { word: 'rocket', min: 8, max: 10 },
      { word: 'astronaut', min: 8, max: 10 },
      { word: 'constellation', min: 8, max: 10 },
      { word: 'milky way', min: 8, max: 10 },
      { word: 'comet', min: 8, max: 10 },
      { word: 'asteroid', min: 8, max: 10 },
      { word: 'black hole', min: 8, max: 10 },
      { word: 'galaxy', min: 8, max: 10 },
      { word: 'solar system', min: 8, max: 10 },
      { word: 'planet', min: 8, max: 10 },
      { word: 'satellite', min: 8, max: 10 },
      { word: 'telescope', min: 8, max: 10 },
      { word: 'observatory', min: 8, max: 10 },
    ],
    indonesian: [
      // Level 1-3
      { word: 'apel', min: 1, max: 3 },
      { word: 'pisang', min: 1, max: 3 },
      { word: 'mobil', min: 1, max: 3 },
      { word: 'sekolah', min: 1, max: 3 },
      { word: 'teman', min: 1, max: 3 },
      { word: 'meja', min: 1, max: 3 },
      { word: 'kursi', min: 1, max: 3 },
      { word: 'komputer', min: 1, max: 3 },
      { word: 'telepon', min: 1, max: 3 },
      { word: 'ikan', min: 1, max: 3 },
      { word: 'anjing', min: 1, max: 3 },
      { word: 'kucing', min: 1, max: 3 },
      { word: 'pohon', min: 1, max: 3 },
      { word: 'bunga', min: 1, max: 3 },
      { word: 'langit', min: 1, max: 3 },
      { word: 'bintang', min: 1, max: 3 },
      { word: 'bulan', min: 1, max: 3 },
      { word: 'matahari', min: 1, max: 3 },
      { word: 'laut', min: 1, max: 3 },
      { word: 'gunung', min: 1, max: 3 },
      // Level 2-4
      { word: 'Indonesia', min: 2, max: 4 },
      { word: 'Jakarta', min: 2, max: 4 },
      { word: 'pemrograman', min: 2, max: 4 },
      { word: 'ilmu komputer', min: 2, max: 4 },
      { word: 'kecerdasan buatan', min: 2, max: 4 },
      { word: 'basis data', min: 2, max: 4 },
      { word: 'algoritma', min: 2, max: 4 },
      { word: 'jaringan', min: 2, max: 4 },
      { word: 'sistem keamanan', min: 2, max: 4 },
      { word: 'perangkat lunak', min: 2, max: 4 },
      { word: 'perangkat keras', min: 2, max: 4 },
      { word: 'sistem operasi', min: 2, max: 4 },
      { word: 'program', min: 2, max: 4 },
      { word: 'aplikasi', min: 2, max: 4 },
      { word: 'situs web', min: 2, max: 4 },
      { word: 'internet', min: 2, max: 4 },
      { word: 'surat elektronik', min: 2, max: 4 },
      { word: 'pesan', min: 2, max: 4 },
      { word: 'file', min: 2, max: 4 },
      { word: 'folder', min: 2, max: 4 },
      // Level 3-5
      { word: 'pembelajaran mesin', min: 3, max: 5 },
      { word: 'pembelajaran mendalam', min: 3, max: 5 },
      { word: 'rantai blok', min: 3, max: 5 },
      { word: 'komputasi awan', min: 3, max: 5 },
      { word: 'keamanan siber', min: 3, max: 5 },
      { word: 'data besar', min: 3, max: 5 },
      { word: 'internet of things', min: 3, max: 5 },
      { word: 'realitas virtual', min: 3, max: 5 },
      { word: 'realitas tertambah', min: 3, max: 5 },
      { word: 'komputer kuantum', min: 3, max: 5 },
      // Level 4-6 단어들 (초등 중급)
      { word: 'matematika', min: 4, max: 6 },
      { word: 'sains', min: 4, max: 6 },
      { word: 'bahasa', min: 4, max: 6 },
      { word: 'bahasa inggris', min: 4, max: 6 },
      { word: 'ilmu sosial', min: 4, max: 6 },
      { word: 'olahraga', min: 4, max: 6 },
      { word: 'musik', min: 4, max: 6 },
      { word: 'seni', min: 4, max: 6 },
      { word: 'perpustakaan', min: 4, max: 6 },
      { word: 'lapangan', min: 4, max: 6 },
      { word: 'ruang kelas', min: 4, max: 6 },
      { word: 'guru', min: 4, max: 6 },
      { word: 'siswa', min: 4, max: 6 },
      { word: 'buku tulis', min: 4, max: 6 },
      { word: 'pensil', min: 4, max: 6 },
      { word: 'penghapus', min: 4, max: 6 },
      { word: 'tas', min: 4, max: 6 },
      { word: 'makan siang', min: 4, max: 6 },
      { word: 'kotak makan', min: 4, max: 6 },
      { word: 'botol air', min: 4, max: 6 },
      // Level 5-7 단어들 (초등 고급)
      { word: 'kebun binatang', min: 5, max: 7 },
      { word: 'museum', min: 5, max: 7 },
      { word: 'galeri seni', min: 5, max: 7 },
      { word: 'taman', min: 5, max: 7 },
      { word: 'tempat bermain', min: 5, max: 7 },
      { word: 'ayunan', min: 5, max: 7 },
      { word: 'jungkat jungkit', min: 5, max: 7 },
      { word: 'perosotan', min: 5, max: 7 },
      { word: 'sepeda', min: 5, max: 7 },
      { word: 'sepatu roda', min: 5, max: 7 },
      { word: 'sepak bola', min: 5, max: 7 },
      { word: 'bisbol', min: 5, max: 7 },
      { word: 'basket', min: 5, max: 7 },
      { word: 'voli', min: 5, max: 7 },
      { word: 'tenis', min: 5, max: 7 },
      { word: 'renang', min: 5, max: 7 },
      { word: 'membaca', min: 5, max: 7 },
      { word: 'menggambar', min: 5, max: 7 },
      { word: 'bermain musik', min: 5, max: 7 },
      { word: 'menyanyi', min: 5, max: 7 },
      // Level 6-8 단어들 (초등 상급)
      { word: 'keluarga', min: 6, max: 8 },
      { word: 'ayah', min: 6, max: 8 },
      { word: 'ibu', min: 6, max: 8 },
      { word: 'saudara laki laki', min: 6, max: 8 },
      { word: 'saudara perempuan', min: 6, max: 8 },
      { word: 'kakek', min: 6, max: 8 },
      { word: 'nenek', min: 6, max: 8 },
      { word: 'paman', min: 6, max: 8 },
      { word: 'bibi', min: 6, max: 8 },
      { word: 'sepupu', min: 6, max: 8 },
      { word: 'ulang tahun', min: 6, max: 8 },
      { word: 'selamat', min: 6, max: 8 },
      { word: 'hadiah', min: 6, max: 8 },
      { word: 'kue', min: 6, max: 8 },
      { word: 'lilin', min: 6, max: 8 },
      { word: 'pesta', min: 6, max: 8 },
      { word: 'perjalanan', min: 6, max: 8 },
      { word: 'liburan', min: 6, max: 8 },
      { word: 'libur sekolah', min: 6, max: 8 },
      { word: 'musim panas', min: 6, max: 8 },
      // Level 7-9 단어들 (초등 최상급)
      { word: 'musim dingin', min: 7, max: 9 },
      { word: 'musim semi', min: 7, max: 9 },
      { word: 'musim gugur', min: 7, max: 9 },
      { word: 'musim', min: 7, max: 9 },
      { word: 'cuaca', min: 7, max: 9 },
      { word: 'hujan', min: 7, max: 9 },
      { word: 'salju', min: 7, max: 9 },
      { word: 'angin', min: 7, max: 9 },
      { word: 'awan', min: 7, max: 9 },
      { word: 'pelangi', min: 7, max: 9 },
      { word: 'petir', min: 7, max: 9 },
      { word: 'guntur', min: 7, max: 9 },
      { word: 'kabut', min: 7, max: 9 },
      { word: 'embun beku', min: 7, max: 9 },
      { word: 'es', min: 7, max: 9 },
      { word: 'manusia salju', min: 7, max: 9 },
      { word: 'ski', min: 7, max: 9 },
      { word: 'seluncuran salju', min: 7, max: 9 },
      { word: 'sarung tangan', min: 7, max: 9 },
      { word: 'syal', min: 7, max: 9 },
      // Level 8-10 단어들 (초등 최고급)
      { word: 'angkasa', min: 8, max: 10 },
      { word: 'bumi', min: 8, max: 10 },
      { word: 'bulan', min: 8, max: 10 },
      { word: 'mars', min: 8, max: 10 },
      { word: 'jupiter', min: 8, max: 10 },
      { word: 'saturnus', min: 8, max: 10 },
      { word: 'pesawat ruang angkasa', min: 8, max: 10 },
      { word: 'roket', min: 8, max: 10 },
      { word: 'astronot', min: 8, max: 10 },
      { word: 'rasi bintang', min: 8, max: 10 },
      { word: 'bima sakti', min: 8, max: 10 },
      { word: 'komet', min: 8, max: 10 },
      { word: 'asteroid', min: 8, max: 10 },
      { word: 'lubang hitam', min: 8, max: 10 },
      { word: 'galaksi', min: 8, max: 10 },
      { word: 'tata surya', min: 8, max: 10 },
      { word: 'planet', min: 8, max: 10 },
      { word: 'satelit', min: 8, max: 10 },
      { word: 'teleskop', min: 8, max: 10 },
      { word: 'observatorium', min: 8, max: 10 },
    ]
  };

  // 각 언어별로 50개씩 채우기 위해 반복
  for (const [lang, wordList] of Object.entries(words)) {
    // 기본 단어들을 반복해서 50개 채우기
    const expandedWords = [];
    while (expandedWords.length < 50) {
      expandedWords.push(...wordList);
    }
    
    // Promise 배열을 만들어서 모든 삽입이 완료될 때까지 기다림
    const insertPromises = expandedWords.slice(0, 50).map(({ word, min, max }) => {
      return pool.query(
        'INSERT INTO words (language, word, min_level, max_level) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING',
        [lang, word, min, max]
      );
    });
    
    await Promise.all(insertPromises);
  }
}

export async function getWords(language, level) {
  const result = await pool.query(
    `SELECT word FROM words 
     WHERE language = $1 AND min_level <= $2 AND max_level >= $2 
     ORDER BY RANDOM() 
     LIMIT 100`,
    [language, level]
  );
  return result.rows.map(row => row.word);
}

export async function saveScore(name, language, score, level) {
  const result = await pool.query(
    'INSERT INTO scores (name, language, score, level) VALUES ($1, $2, $3, $4) RETURNING id',
    [name, language, score, level]
  );
  return result.rows[0].id;
}

export async function getTopScores(language, limit = 10) {
  const result = await pool.query(
    `SELECT name, score, level, created_at 
     FROM scores 
     WHERE language = $1 
     ORDER BY score DESC, created_at ASC 
     LIMIT $2`,
    [language, limit]
  );
  return result.rows;
}

export async function deleteScores(language = null) {
  if (language) {
    // 특정 언어의 점수만 삭제
    const result = await pool.query(
      'DELETE FROM scores WHERE language = $1',
      [language]
    );
    return result.rowCount;
  } else {
    // 모든 점수 삭제
    const result = await pool.query('DELETE FROM scores');
    return result.rowCount;
  }
}

export { pool };
