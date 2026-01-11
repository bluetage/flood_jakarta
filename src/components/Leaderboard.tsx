import { useState, useEffect } from 'react';
import './Leaderboard.css';

interface Score {
  name: string;
  score: number;
  level: number;
  created_at: string;
}

interface LeaderboardProps {
  language: string;
  onBack: () => void;
}

function Leaderboard({ language, onBack }: LeaderboardProps) {
  const [activeTab, setActiveTab] = useState<'korean' | 'english' | 'indonesian'>('korean');
  const [scores, setScores] = useState<Record<string, Score[]>>({
    korean: [],
    english: [],
    indonesian: []
  });

  useEffect(() => {
    fetchScores('korean');
    fetchScores('english');
    fetchScores('indonesian');
  }, []);

  const handleClearScores = async () => {
    const confirmMessage = activeTab === 'korean' 
      ? '한글 기록을 모두 삭제하시겠습니까?'
      : activeTab === 'english'
      ? '영어 기록을 모두 삭제하시겠습니까?'
      : '인도네시아어 기록을 모두 삭제하시겠습니까?';
    
    if (window.confirm(confirmMessage)) {
      try {
        const response = await fetch(`/api/scores/${activeTab}`, {
          method: 'DELETE'
        });
        const data = await response.json();
        if (data.success) {
          // 해당 언어의 점수만 새로고침
          setScores(prev => ({
            ...prev,
            [activeTab]: []
          }));
          alert('기록이 삭제되었습니다.');
        }
      } catch (err) {
        console.error('Failed to delete scores:', err);
        alert('기록 삭제에 실패했습니다.');
      }
    }
  };

  const handleClearAllScores = async () => {
    if (window.confirm('모든 언어의 기록을 삭제하시겠습니까?')) {
      try {
        const response = await fetch('/api/scores', {
          method: 'DELETE'
        });
        const data = await response.json();
        if (data.success) {
          // 모든 점수 초기화
          setScores({
            korean: [],
            english: [],
            indonesian: []
          });
          alert('모든 기록이 삭제되었습니다.');
        }
      } catch (err) {
        console.error('Failed to delete scores:', err);
        alert('기록 삭제에 실패했습니다.');
      }
    }
  };

  const fetchScores = async (lang: string) => {
    try {
      const response = await fetch(`/api/scores/${lang}`);
      const data = await response.json();
      setScores(prev => ({
        ...prev,
        [lang]: data.scores
      }));
    } catch (err) {
      console.error('Failed to fetch scores:', err);
    }
  };

  const getTabLabel = (lang: string) => {
    switch (lang) {
      case 'korean':
        return '한글';
      case 'english':
        return 'English';
      case 'indonesian':
        return 'Indonesia';
      default:
        return lang;
    }
  };

  return (
    <div className="leaderboard-screen">
      <div className="clouds-background">
        <div className="cloud cloud1"></div>
        <div className="cloud cloud2"></div>
        <div className="cloud cloud3"></div>
      </div>
      <div className="leaderboard-content">
        <h1 className="leaderboard-title">기록보기</h1>
        
        <div className="tabs">
          {(['korean', 'english', 'indonesian'] as const).map(lang => (
            <button
              key={lang}
              className={`tab ${activeTab === lang ? 'active' : ''}`}
              onClick={() => setActiveTab(lang)}
            >
              {getTabLabel(lang)}
            </button>
          ))}
        </div>

        <div className="scores-list">
          {scores[activeTab].length === 0 ? (
            <div className="no-scores">기록이 없습니다</div>
          ) : (
            <table className="scores-table">
              <thead>
                <tr>
                  <th>순위</th>
                  <th>이름</th>
                  <th>점수</th>
                  <th>레벨</th>
                  <th>날짜/시간</th>
                </tr>
              </thead>
              <tbody>
                {scores[activeTab].map((score, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>{score.name}</td>
                    <td>{score.score}</td>
                    <td>{score.level}</td>
                    <td>{new Date(score.created_at).toLocaleString('ko-KR', {
                      year: 'numeric',
                      month: '2-digit',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit'
                    })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="leaderboard-buttons">
          <button className="clear-btn" onClick={handleClearScores} disabled={scores[activeTab].length === 0}>
            현재 언어 기록 삭제
          </button>
          <button className="clear-all-btn" onClick={handleClearAllScores}>
            모든 기록 삭제
          </button>
          <button className="back-btn" onClick={onBack}>
            돌아가기
          </button>
        </div>
      </div>
    </div>
  );
}

export default Leaderboard;
