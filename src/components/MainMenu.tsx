import { useState } from 'react';
import './MainMenu.css';

interface MainMenuProps {
  onStartGame: (level: number) => void;
  onShowLeaderboard: () => void;
  language: string;
}

function MainMenu({ onStartGame, onShowLeaderboard, language }: MainMenuProps) {
  const [selectedLevel, setSelectedLevel] = useState(1);

  return (
    <div className="main-menu">
      <div className="clouds-background">
        <div className="cloud cloud1"></div>
        <div className="cloud cloud2"></div>
        <div className="cloud cloud3"></div>
        <div className="cloud cloud4"></div>
      </div>
      <div className="main-menu-content">
        <h1 className="game-title">물에 잠기는 자카르타</h1>
        <div className="menu-controls">
          <div className="level-select-group">
            <label htmlFor="level-select">Level:</label>
            <select
              id="level-select"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(parseInt(e.target.value))}
              className="level-select"
            >
              {Array.from({ length: 10 }, (_, i) => i + 1).map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
          <div className="button-group">
            <button
              className="start-btn"
              onClick={() => onStartGame(selectedLevel)}
            >
              시작
            </button>
            <button className="leaderboard-btn" onClick={onShowLeaderboard}>
              기록보기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MainMenu;
