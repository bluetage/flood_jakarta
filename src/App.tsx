import { useState } from 'react';
import MainMenu from './components/MainMenu';
import GameScreen from './components/GameScreen';
import Leaderboard from './components/Leaderboard';
import LanguageSelection from './components/LanguageSelection';
import NameInput from './components/NameInput';

type Screen = 'language' | 'name' | 'main' | 'game' | 'leaderboard';

function App() {
  const [screen, setScreen] = useState<Screen>('language');
  const [language, setLanguage] = useState<string>('');
  const [playerName, setPlayerName] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<number>(1);

  const handleLanguageSelect = (lang: string) => {
    setLanguage(lang);
    setScreen('name');
  };

  const handleNameSubmit = (name: string) => {
    setPlayerName(name);
    setScreen('main');
  };

  const handleStartGame = (level: number) => {
    setSelectedLevel(level);
    setScreen('game');
  };

  const handleBackToMain = () => {
    setScreen('main');
  };

  const handleShowLeaderboard = () => {
    setScreen('leaderboard');
  };

  if (screen === 'language') {
    return <LanguageSelection onSelect={handleLanguageSelect} />;
  }

  if (screen === 'name') {
    return <NameInput onSubmit={handleNameSubmit} language={language} />;
  }

  if (screen === 'main') {
    return (
      <MainMenu
        onStartGame={handleStartGame}
        onShowLeaderboard={handleShowLeaderboard}
        language={language}
      />
    );
  }

  if (screen === 'game') {
    return (
      <GameScreen
        language={language}
        playerName={playerName}
        initialLevel={selectedLevel}
        onBackToMain={handleBackToMain}
      />
    );
  }

  if (screen === 'leaderboard') {
    return (
      <Leaderboard
        language={language}
        onBack={handleBackToMain}
      />
    );
  }

  return null;
}

export default App;
