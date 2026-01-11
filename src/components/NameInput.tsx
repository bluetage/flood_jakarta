import { useState } from 'react';
import './NameInput.css';

interface NameInputProps {
  onSubmit: (name: string) => void;
  language: string;
}

function NameInput({ onSubmit, language }: NameInputProps) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSubmit(name.trim());
    }
  };

  const getPlaceholder = () => {
    switch (language) {
      case 'korean':
        return '이름을 입력하세요';
      case 'english':
        return 'Enter your name';
      case 'indonesian':
        return 'Masukkan nama Anda';
      default:
        return '이름을 입력하세요';
    }
  };

  return (
    <div className="name-input-screen">
      <div className="clouds-background">
        <div className="cloud cloud1"></div>
        <div className="cloud cloud2"></div>
        <div className="cloud cloud3"></div>
      </div>
      <div className="name-input-content">
        <h1 className="game-title">물에 잠기는 자카르타</h1>
        <form onSubmit={handleSubmit} className="name-form">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={getPlaceholder()}
            className="name-input"
            autoFocus
            maxLength={20}
          />
          <button type="submit" className="submit-btn">
            시작
          </button>
        </form>
      </div>
    </div>
  );
}

export default NameInput;
