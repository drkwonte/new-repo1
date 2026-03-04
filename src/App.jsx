
import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  TextField,
  Button,
  Grid,
  Typography,
  Paper,
  Alert,
  GlobalStyles,
  ThemeProvider,
  createTheme,
  Box,
} from '@mui/material';
import { styled } from '@mui/system';

// 테마 정의
const theme = createTheme({
  palette: {
    primary: {
      main: '#FF6B6B',
    },
    secondary: {
      main: '#4ECDC4',
    },
    background: {
      default: '#f0f2f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Poppins", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 700,
    },
    h5: {
      fontWeight: 600,
    },
  },
});

// 글로벌 스타일
const GlobalStylesComponent = () => (
  <GlobalStyles
    styles={{
      body: {
        backgroundColor: theme.palette.background.default,
        margin: 0,
        padding: 0,
      },
      '#root': {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      },
    }}
  />
);

const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  borderRadius: theme.spacing(2),
  boxShadow: '0px 10px 30px -5px rgba(0,0,0,0.1)',
}));

const App = () => {
  const [playerCount, setPlayerCount] = useState(4);
  const [playerNames, setPlayerNames] = useState(['Player 1', 'Player 2', 'Player 3', 'Player 4']);
  const [results, setResults] = useState(['Result 1', 'Result 2', 'Result 3', 'Result 4']);
  const [ladders, setLadders] = useState([]);
  const [paths, setPaths] = useState([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [error, setError] = useState('');
  const [activePlayer, setActivePlayer] = useState(null);

  const handlePlayerNameChange = (index, value) => {
    const newPlayerNames = [...playerNames];
    newPlayerNames[index] = value;
    setPlayerNames(newPlayerNames);
  };

  const handleResultChange = (index, value) => {
    const newResults = [...results];
    newResults[index] = value;
    setResults(newResults);
  };

  const handlePlayerCountChange = (e) => {
    const count = parseInt(e.target.value, 10);
    if (count > 0 && count <= 10) {
        setPlayerCount(count);
        setPlayerNames(Array.from({ length: count }, (_, i) => `Player ${i + 1}`));
        setResults(Array.from({ length: count }, (_, i) => `Result ${i + 1}`));
    }
  };

  const generateLadders = useCallback(() => {
    const newLadders = [];
    const ladderHeight = 300;
    const horizontalLineCount = 10;
    const segmentHeight = ladderHeight / (horizontalLineCount + 1);

    if (playerCount > 1) {
      // For each potential horizontal row, decide where to place rungs
      for (let j = 0; j < horizontalLineCount; j++) {
        const y = segmentHeight * (j + 1);
        // Keep track of which vertical lines already have a rung on this row
        let lastRungPlaced = false;
        for (let i = 0; i < playerCount - 1; i++) {
          if (!lastRungPlaced && Math.random() > 0.6) { // Use 0.6 to make it a bit sparser
            newLadders.push({ x1: i, y1: y, x2: i + 1, y2: y });
            lastRungPlaced = true;
          } else {
            lastRungPlaced = false;
          }
        }
      }
    }
    setLadders(newLadders);
  }, [playerCount]);


  const startGame = () => {
    if (playerCount < 2) {
      setError('적어도 2명 이상의 플레이어가 필요합니다.');
      return;
    }
    setError('');
    generateLadders();
    setGameStarted(true);
    setPaths([]);
    setActivePlayer(null);
  };

  const tracePath = useCallback((playerIndex) => {
    if (!gameStarted) return;
    setActivePlayer(playerIndex);

    const path = [];
    let currentX = playerIndex;
    const ladderWidth = 100;

    path.push({ x: playerIndex * ladderWidth + 50, y: 0 });

    const yCoords = [...new Set(ladders.map(l => l.y1))].sort((a, b) => a - b);
    let lastY = 0;

    for (const y of yCoords) {
      if (y < lastY) continue;

      const rung = ladders.find(l => l.y1 === y && (l.x1 === currentX || l.x2 === currentX));

      if (rung) {
        path.push({ x: currentX * ladderWidth + 50, y: rung.y1 });
        currentX = (rung.x1 === currentX) ? rung.x2 : rung.x1;
        path.push({ x: currentX * ladderWidth + 50, y: rung.y2 });
        lastY = y;
      }
    }

    path.push({ x: currentX * ladderWidth + 50, y: 350 });

    const newPaths = [...paths.filter(p => p.playerIndex !== playerIndex), { path, playerIndex, finalX: currentX }];
    setPaths(newPaths);

  }, [gameStarted, ladders, paths, playerCount]);
  
  const getPathForPlayer = (playerIndex) => {
    return paths.find(p => p.playerIndex === playerIndex);
  };


  return (
    <ThemeProvider theme={theme}>
      <GlobalStylesComponent />
      <Container maxWidth="lg">
        <StyledPaper>
          <Typography variant="h4" gutterBottom align="center">
            사다리 게임
          </Typography>
          {error && <Alert severity="error">{error}</Alert>}

          {!gameStarted ? (
            <Grid container spacing={3} justifyContent="center">
              <Grid item xs={12} sm={6}>
                <Typography variant="h5" gutterBottom>
                  설정
                </Typography>
                <TextField
                  label="플레이어 수"
                  type="number"
                  value={playerCount}
                  onChange={handlePlayerCountChange}
                  fullWidth
                  margin="normal"
                  InputProps={{ inputProps: { min: 2, max: 10 } }}
                />
                {playerNames.map((name, i) => (
                  <TextField
                    key={i}
                    label={`플레이어 ${i + 1}`}
                    value={name}
                    onChange={(e) => handlePlayerNameChange(i, e.target.value)}
                    fullWidth
                    margin="normal"
                  />
                ))}
              </Grid>
              <Grid item xs={12} sm={6}>
                 <Typography variant="h5" gutterBottom>
                  결과
                </Typography>
                {results.map((result, i) => (
                  <TextField
                    key={i}
                    label={`결과 ${i + 1}`}
                    value={result}
                    onChange={(e) => handleResultChange(i, e.target.value)}
                    fullWidth
                    margin="normal"
                  />
                ))}
              </Grid>
              <Grid item xs={12} align="center">
                <Button variant="contained" color="primary" onClick={startGame} size="large">
                  게임 시작
                </Button>
              </Grid>
            </Grid>
          ) : (
            <>
              <Box display="flex" justifyContent="center" mb={2}>
                 {playerNames.map((name, i) => (
                  <Button
                    key={i}
                    variant={activePlayer === i ? "contained" : "outlined"}
                    onClick={() => tracePath(i)}
                    style={{ margin: '0 10px' }}
                  >
                    {name}
                  </Button>
                ))}
              </Box>

              <Box display="flex" justifyContent="center" style={{ position: 'relative' }}>
                <svg width={playerCount * 100} height={400}>
                  {/* 세로선 */}
                  {Array.from({ length: playerCount }, (_, i) => (
                    <line key={i} x1={i * 100 + 50} y1={0} x2={i * 100 + 50} y2={350} stroke="black" strokeWidth="2" />
                  ))}
                  {/* 가로선 */}
                  {ladders.map((l, i) => (
                    <line key={i} x1={l.x1 * 100 + 50} y1={l.y1} x2={l.x2 * 100 + 50} y2={l.y2} stroke="black" strokeWidth="2" />
                  ))}

                  {/* 경로 */}
                  {paths.map(({ path, playerIndex }, index) => (
                    <path
                      key={index}
                      d={`M ${path.map(p => `${p.x},${p.y}`).join(' L ')}`}
                      stroke={theme.palette.secondary.main}
                      strokeWidth="4"
                      fill="none"
                      style={{
                        transition: 'stroke-dashoffset 2s ease-in-out',
                        strokeDasharray: 1000,
                        strokeDashoffset: activePlayer === playerIndex ? 0 : 1000
                      }}
                    />
                  ))}
                </svg>
              </Box>
              
               <Box display="flex" justifyContent="center" mt={2}>
                {results.map((result, i) => (
                    <Typography key={i} variant="h6" style={{ width: '100px', textAlign: 'center', margin: '0 10px' }}>
                         {result}
                    </Typography>
                ))}
              </Box>

                {paths.length > 0 && (
                    <Box mt={4} textAlign="center">
                        <Typography variant="h5">결과</Typography>
                        {paths.map(({ playerIndex, finalX }) => (
                            <Typography key={playerIndex}>
                                {playerNames[playerIndex]} → {results[finalX]}
                            </Typography>
                        ))}
                    </Box>
                )}


              <Box textAlign="center" mt={3}>
                <Button variant="outlined" onClick={() => setGameStarted(false)}>
                  게임 재설정
                </Button>
              </Box>
            </>
          )}
        </StyledPaper>
      </Container>
    </ThemeProvider>
  );
};

export default App;
