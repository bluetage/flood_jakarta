import { useState, useEffect, useRef, useCallback } from 'react';
import './GameScreen.css';

interface Word {
  id: number;
  text: string;
  x: number;
  y: number;
  speed: number;
}

interface GameScreenProps {
  language: string;
  playerName: string;
  initialLevel: number;
  onBackToMain: () => void;
}

function GameScreen({ language, playerName, initialLevel, onBackToMain }: GameScreenProps) {
  const [currentLevel, setCurrentLevel] = useState(initialLevel);
  const [score, setScore] = useState(0);
  const [words, setWords] = useState<Word[]>([]);
  const [input, setInput] = useState('');
  const [gamePaused, setGamePaused] = useState(false);
  const [levelUpAnimation, setLevelUpAnimation] = useState(false);
  const [wordsData, setWordsData] = useState<string[]>([]);
  const [cannonPosition, setCannonPosition] = useState({ x: 0, y: 0 });
  const [projectiles, setProjectiles] = useState<Array<{ id: number; x: number; y: number; targetX: number; targetY: number; wordId: number; word: string }>>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const [lives, setLives] = useState(3); // 하트 개수 (생명)
  const [gameOver, setGameOver] = useState(false);
  const scoreSavedRef = useRef(false); // 점수가 이미 저장되었는지 추적
  const processedFallenWordsRef = useRef<Set<number>>(new Set()); // 이미 처리된 떨어진 단어 ID 추적
  
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const wordIdCounter = useRef(0);
  const projectileIdCounter = useRef(0);
  const animationFrameRef = useRef<number>();
  const lastWordSpawnRef = useRef(0);
  const backgroundMusicRef = useRef<HTMLAudioElement | null>(null);
  const hitSoundRef = useRef<HTMLAudioElement | null>(null);
  const lastFrameTimeRef = useRef<number>(0);

  // 레벨별 점수 기준
  const getLevelScoreThreshold = (level: number) => {
    return level * 100;
  };

  // 단어 생성 속도 계산
  const getWordSpawnRate = (level: number) => {
    const baseRate = 2000; // 2초
    return baseRate / (1 + (level - 1) * 0.05);
  };

  // 단어 떨어지는 속도 계산
  const getWordSpeed = (level: number) => {
    if (level === 1) {
      return 0.3; // Level 1은 더 느리게
    }
    const baseSpeed = 0.5; // 기본 속도를 더 느리게
    return baseSpeed * (1 + (level - 1) * 0.05);
  };

  // 동시에 떨어지는 단어 수 계산
  const getMaxWords = (level: number) => {
    const baseMax = 5;
    return Math.floor(baseMax * (1 + (level - 1) * 0.05));
  };

  // 단어 데이터 로드
  useEffect(() => {
    fetch(`/api/words/${language}/${currentLevel}`)
      .then(res => res.json())
      .then(data => {
        setWordsData(data.words);
      })
      .catch(err => console.error('Failed to load words:', err));
  }, [language, currentLevel]);

  // 배경음악 로드
  useEffect(() => {
    try {
      backgroundMusicRef.current = new Audio('/sounds/background.mp3');
      backgroundMusicRef.current.loop = true;
      backgroundMusicRef.current.volume = 0.3;
      backgroundMusicRef.current.play().catch(() => {
        // 음악 파일이 없어도 게임은 계속 진행
        console.log('Background music not available');
      });
    } catch (err) {
      console.log('Background music initialization failed');
    }

    try {
      hitSoundRef.current = new Audio('/sounds/hit.mp3');
      hitSoundRef.current.volume = 0.5;
    } catch (err) {
      console.log('Hit sound initialization failed');
    }

    return () => {
      if (backgroundMusicRef.current) {
        backgroundMusicRef.current.pause();
        backgroundMusicRef.current = null;
      }
    };
  }, []);

  // 대포 위치 설정
  useEffect(() => {
    if (gameAreaRef.current) {
      const rect = gameAreaRef.current.getBoundingClientRect();
      setCannonPosition({
        x: rect.width / 2,
        y: rect.height - 100
      });
    }
  }, []);

  // 단어 생성
  const spawnWord = useCallback(() => {
    if (wordsData.length === 0 || gamePaused || gameOver) return;

    const gameArea = gameAreaRef.current;
    if (!gameArea) return;

    setWords(prev => {
      if (prev.length >= getMaxWords(currentLevel)) return prev;
      
      const gameWidth = gameArea.clientWidth;
      const randomWord = wordsData[Math.floor(Math.random() * wordsData.length)];
      const newWord: Word = {
        id: wordIdCounter.current++,
        text: randomWord,
        x: Math.random() * (gameWidth - 200) + 100, // 좌우 여백 100px
        y: 0, // 화면 상단에서 시작
        speed: getWordSpeed(currentLevel)
      };

      return [...prev, newWord];
    });
  }, [wordsData, gamePaused, gameOver, currentLevel]);

  // 게임 루프
  useEffect(() => {
    if (gamePaused || gameOver) return;

    // 게임 시작 시 단어 생성 타이머 초기화
    lastWordSpawnRef.current = Date.now();
    lastFrameTimeRef.current = performance.now();

    const gameLoop = (currentTime: number) => {
      const deltaTime = currentTime - lastFrameTimeRef.current;
      lastFrameTimeRef.current = currentTime;
      
      const now = Date.now();
      
      // 단어 생성
      if (now - lastWordSpawnRef.current > getWordSpawnRate(currentLevel)) {
        spawnWord();
        lastWordSpawnRef.current = now;
      }

      // 단어 이동 (deltaTime 기반으로 부드럽게)
      setWords(prev => {
        const gameArea = gameAreaRef.current;
        if (!gameArea) return prev;
        
        const gameHeight = gameArea.clientHeight;
        const gameWidth = gameArea.clientWidth;
        const speedMultiplier = Math.max(0.1, Math.min(2, deltaTime / 16)); // 프레임 드롭 보정
        const bottomThreshold = gameHeight - 100; // 대공포 위치 고려
        
        // 바닥에 떨어지기 전 단어들만 이동
        const activeWords = prev.filter(word => {
          const currentY = word.y;
          // 이미 처리된 떨어진 단어는 제외
          return currentY < bottomThreshold && !processedFallenWordsRef.current.has(word.id);
        });
        
        const newWords = activeWords.map(word => {
          const newY = word.y + word.speed * speedMultiplier;
          return {
            ...word,
            y: newY
          };
        });
        
        // 이번 프레임에 새로 바닥에 도달한 단어 찾기 (아직 처리되지 않은 것만)
        const newlyFallenWords = newWords.filter(word => {
          return word.y >= bottomThreshold && !processedFallenWordsRef.current.has(word.id);
        });
        
        // 새로 떨어진 단어가 있으면 생명 감소 (한 번만)
        if (newlyFallenWords.length > 0) {
          // 처리된 단어로 표시
          newlyFallenWords.forEach(word => {
            processedFallenWordsRef.current.add(word.id);
          });
          
          setLives(prev => {
            const newLives = Math.max(0, prev - newlyFallenWords.length);
            if (newLives <= 0 && !gameOver) {
              setGameOver(true);
              setGamePaused(true);
              if (!scoreSavedRef.current && score > 0) {
                saveScore(); // 게임 오버 시 점수 저장 (한 번만)
                scoreSavedRef.current = true;
              }
            }
            return newLives;
          });
        }
        
        // 바닥에 도달하지 않은 단어들만 반환
        return newWords.filter(word => {
          return word.y < bottomThreshold && word.x >= 0 && word.x <= gameWidth;
        });
      });

      // 발사체 이동 및 충돌 체크
      setProjectiles(prev => {
        return prev.map(proj => {
          const dx = proj.targetX - proj.x;
          const dy = proj.targetY - proj.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          const speed = 10;
          
          // 목표에 도달했는지 확인
          if (distance < speed) {
            // 발사체가 목표에 도달 - 단어 제거 및 점수 추가
            setWords(prevWords => {
              const wordExists = prevWords.find(w => w.id === proj.wordId);
              if (wordExists) {
                setScore(prevScore => prevScore + 10);
                // 효과음 재생
                if (hitSoundRef.current) {
                  hitSoundRef.current.currentTime = 0;
                  hitSoundRef.current.play().catch(() => {});
                }
              }
              return prevWords.filter(w => w.id !== proj.wordId);
            });
            return null; // 발사체 제거
          }
          
          return {
            ...proj,
            x: proj.x + (dx / distance) * speed,
            y: proj.y + (dy / distance) * speed
          };
        }).filter((proj): proj is typeof prev[0] => proj !== null);
      });

      animationFrameRef.current = requestAnimationFrame(gameLoop);
    };

    lastFrameTimeRef.current = performance.now();
    animationFrameRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [gamePaused, currentLevel, spawnWord, gameOver]);

  // 입력 처리 (입력만 처리, 발사는 Enter 키로)
  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInput(value);
  };

  // Enter 키 처리 - 대포 발사
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim()) {
      // 일치하는 단어 찾기
      const matchingWord = words.find(word => 
        word.text.toLowerCase() === input.toLowerCase()
      );

      if (matchingWord) {
        // 단어 맞춤
        const wordElement = document.getElementById(`word-${matchingWord.id}`);
        if (wordElement) {
          const rect = wordElement.getBoundingClientRect();
          const gameRect = gameAreaRef.current?.getBoundingClientRect();
          if (gameRect) {
            const targetX = rect.left + rect.width / 2 - gameRect.left;
            const targetY = rect.top + rect.height / 2 - gameRect.top;
            
            // 발사체 생성 (단어는 아직 제거하지 않음)
            setProjectiles(prev => [...prev, {
              id: projectileIdCounter.current++,
              x: cannonPosition.x,
              y: cannonPosition.y,
              targetX,
              targetY,
              wordId: matchingWord.id,
              word: matchingWord.text
            }]);

            // 입력창 초기화
            setInput('');
          }
        }
      } else {
        // 일치하는 단어가 없으면 입력창만 초기화
        setInput('');
      }
    }
  };

  // 레벨 체크
  const previousScoreRef = useRef(0);
  useEffect(() => {
    const threshold = getLevelScoreThreshold(currentLevel);
    if (score >= threshold && score > previousScoreRef.current && previousScoreRef.current < threshold) {
      const nextLevel = currentLevel + 1;
      if (nextLevel <= 10) {
        setGamePaused(true);
        setLevelUpAnimation(true);
        setLives(3); // 레벨 업 시 생명 초기화
        
        setTimeout(() => {
          setCurrentLevel(nextLevel);
          setLevelUpAnimation(false);
          setGamePaused(false);
          previousScoreRef.current = score;
          // 레벨 변경 시 단어 생성 타이머 초기화
          lastWordSpawnRef.current = Date.now();
          // 입력창에 포커스
          setTimeout(() => {
            if (inputRef.current) {
              inputRef.current.focus();
            }
          }, 100);
        }, 2000);
      }
    }
    previousScoreRef.current = score;
  }, [score, currentLevel]);

  // 레벨이 변경되면 단어 생성 타이머 초기화
  useEffect(() => {
    if (!gamePaused && !gameOver && wordsData.length > 0) {
      lastWordSpawnRef.current = Date.now();
    }
  }, [currentLevel, gamePaused, gameOver, wordsData.length]);

  // 레벨 업 후 입력창 포커스
  useEffect(() => {
    if (!levelUpAnimation && !gamePaused && !gameOver) {
      // 레벨 업 애니메이션이 끝나고 게임이 재개되면 포커스
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 100);
    }
  }, [levelUpAnimation, gamePaused, gameOver]);

  // 새로 시작
  const handleRestart = () => {
    setScore(0);
    setWords([]);
    setInput('');
    setCurrentLevel(initialLevel);
    setGamePaused(false);
    setLevelUpAnimation(false);
    setProjectiles([]);
    setLives(3);
    setGameOver(false);
    scoreSavedRef.current = false; // 점수 저장 플래그 초기화
    processedFallenWordsRef.current.clear(); // 처리된 떨어진 단어 추적 초기화
    wordIdCounter.current = 0;
    projectileIdCounter.current = 0;
    lastWordSpawnRef.current = Date.now();
    lastFrameTimeRef.current = performance.now();
  };

  // 점수 저장
  const saveScore = async () => {
    // 이미 저장된 점수는 다시 저장하지 않음
    if (scoreSavedRef.current) {
      return;
    }
    
    try {
      await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: playerName,
          language,
          score,
          level: currentLevel
        })
      });
      scoreSavedRef.current = true; // 저장 완료 표시
    } catch (err) {
      console.error('Failed to save score:', err);
    }
  };

  // 게임 종료 시 점수 저장
  const handleBackToMainWithSave = () => {
    if (score > 0 && !scoreSavedRef.current) {
      saveScore();
    }
    onBackToMain();
  };

  return (
    <div className="game-screen">
      <div className="game-header">
        <div className="level-display">
          {levelUpAnimation ? (
            <>
              <div className="level-up-animation">
                Level {currentLevel + 1}
              </div>
              <div className="level-badge moving">
                Level {currentLevel}
              </div>
            </>
          ) : (
            <div className="level-badge">
              Level {currentLevel}
            </div>
          )}
          <div className="lives-display">
            {[1, 2, 3].map((life) => (
              <span
                key={life}
                className={`heart ${life <= lives ? 'active' : 'lost'}`}
              >
                ❤️
              </span>
            ))}
          </div>
        </div>
        <div className="score-display">Score: {score}</div>
      </div>
      
      {gameOver && (
        <div className="game-over-overlay">
          <div className="game-over-content">
            <h2>게임 오버!</h2>
            <p>최종 점수: {score}</p>
            <p>도달 레벨: {currentLevel}</p>
            <button className="restart-btn" onClick={handleRestart}>
              다시 시작
            </button>
            <button className="main-btn" onClick={handleBackToMainWithSave}>
              메인으로
            </button>
          </div>
        </div>
      )}

      <div className="game-area" ref={gameAreaRef}>
        {/* 대공포 */}
        <div
          className="cannon"
          style={{
            left: `${cannonPosition.x}px`,
            top: `${cannonPosition.y}px`,
            transform: 'translate(-50%, -50%)'
          }}
        >
          <div className="cannon-base"></div>
          <div className="cannon-barrel"></div>
        </div>

        {/* 발사체 */}
        {projectiles.map(proj => (
          <div
            key={proj.id}
            className="projectile"
            style={{
              left: `${proj.x}px`,
              top: `${proj.y}px`,
              transform: 'translate(-50%, -50%)'
            }}
          />
        ))}

        {/* 떨어지는 단어들 */}
        {words.map(word => (
          <div
            key={word.id}
            id={`word-${word.id}`}
            className="falling-word"
            style={{
              left: `${word.x}px`,
              top: `${word.y}px`,
              transform: 'translate(-50%, 0)'
            }}
          >
            {word.text}
          </div>
        ))}
      </div>

      <div className="game-controls">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          className="typing-input"
          placeholder="단어를 입력하고 Enter를 누르세요..."
          autoFocus
          disabled={gamePaused || gameOver}
        />
        <div className="control-buttons">
          <button className="main-btn" onClick={handleBackToMainWithSave}>
            Main
          </button>
          <button className="restart-btn" onClick={handleRestart}>
            새로시작
          </button>
        </div>
      </div>
    </div>
  );
}

export default GameScreen;
