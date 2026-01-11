import './LanguageSelection.css';

interface LanguageSelectionProps {
  onSelect: (language: string) => void;
}

function LanguageSelection({ onSelect }: LanguageSelectionProps) {
  return (
    <div className="language-selection">
      <div className="clouds-background">
        <div className="cloud cloud1"></div>
        <div className="cloud cloud2"></div>
        <div className="cloud cloud3"></div>
        <div className="cloud cloud4"></div>
      </div>
      <div className="language-content">
        <h1 className="game-title">물에 잠기는 자카르타</h1>
        <p className="subtitle">언어를 선택하세요</p>
        <div className="language-buttons">
          <button className="lang-btn" onClick={() => onSelect('korean')}>
            한글
          </button>
          <button className="lang-btn" onClick={() => onSelect('english')}>
            English
          </button>
          <button className="lang-btn" onClick={() => onSelect('indonesian')}>
            Indonesia
          </button>
        </div>
      </div>
    </div>
  );
}

export default LanguageSelection;
