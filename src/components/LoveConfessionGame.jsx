import React, { useState, useEffect, useRef } from "react";

const LoveConfessionGame = () => {
  const [stage, setStage] = useState("intro");
  const [hearts, setHearts] = useState([]);
  const [score, setScore] = useState(0);

  // Memory Game States
  const [memoryCards, setMemoryCards] = useState([]);
  const [flippedCards, setFlippedCards] = useState([]);
  const [matchedCards, setMatchedCards] = useState([]);
  const [memoryComplete, setMemoryComplete] = useState(false);

  // Heart Collector Game States
  const [collectorHearts, setCollectorHearts] = useState([]);
  const [collectorScore, setCollectorScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [collectorActive, setCollectorActive] = useState(false);

  // Drawing Game States
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingComplete, setDrawingComplete] = useState(false);

  // Question Game States
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [questionAnswers, setQuestionAnswers] = useState([]);

  // Final Confession States
  const [noButtonPosition, setNoButtonPosition] = useState({ x: 50, y: 50 });
  const [noButtonSize, setNoButtonSize] = useState(1);
  const [yesButtonSize, setYesButtonSize] = useState(1);
  const [completedGames, setCompletedGames] = useState([]);

  const questions = [
    {
      question: "What's your favorite color?",
      options: ["Purple 💜", "Blue 💙", "Pink 💕", "Red ❤️"],
      correct: 0,
    },
    {
      question: "Perfect date activity?",
      options: [
        "Movie Night 🎬",
        "Walk in Park 🌳",
        "Restaurant 🍽️",
        "Gaming 🎮",
      ],
      correct: 1,
    },
    {
      question: "Your dream vacation?",
      options: ["Beach 🏖️", "Mountains ⛰️", "City 🏙️", "Countryside 🌾"],
      correct: 0,
    },
  ];

  // Initialize memory game
  const initMemoryGame = () => {
    const emojis = ["💕", "💖", "💗", "💝", "🌹", "🌺", "⭐", "✨"];
    const cards = [...emojis, ...emojis]
      .map((emoji, index) => ({
        id: index,
        emoji,
        flipped: false,
        matched: false,
      }))
      .sort(() => Math.random() - 0.5);
    setMemoryCards(cards);
    setFlippedCards([]);
    setMatchedCards([]);
    setMemoryComplete(false);
  };

  // Initialize heart collector game
  const initHeartCollector = () => {
    setCollectorScore(0);
    setTimeLeft(15);
    setCollectorActive(true);
    generateCollectorHearts();

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCollectorActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const generateCollectorHearts = () => {
    const hearts = [];
    for (let i = 0; i < 5; i++) {
      hearts.push({
        id: Date.now() + i,
        x: Math.random() * 80 + 10,
        y: Math.random() * 80 + 10,
        size: 30 + Math.random() * 20,
      });
    }
    setCollectorHearts(hearts);
  };

  // Generate floating hearts
  const generateHearts = () => {
    const newHearts = [];
    for (let i = 0; i < 15; i++) {
      newHearts.push({
        id: i,
        left: Math.random() * 100,
        animationDelay: Math.random() * 3,
        size: 20 + Math.random() * 20,
      });
    }
    setHearts(newHearts);
  };

  useEffect(() => {
    generateHearts();
  }, []);

  useEffect(() => {
    if (collectorActive) {
      const interval = setInterval(() => {
        generateCollectorHearts();
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [collectorActive]);

  // Memory game handlers
  const handleCardClick = (cardId) => {
    if (
      flippedCards.length === 2 ||
      flippedCards.includes(cardId) ||
      matchedCards.includes(cardId)
    )
      return;

    const newFlipped = [...flippedCards, cardId];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      const [first, second] = newFlipped;
      const firstCard = memoryCards.find((c) => c.id === first);
      const secondCard = memoryCards.find((c) => c.id === second);

      if (firstCard.emoji === secondCard.emoji) {
        setMatchedCards((prev) => [...prev, first, second]);
        setFlippedCards([]);
        if (matchedCards.length + 2 === memoryCards.length) {
          setMemoryComplete(true);
          setScore((prev) => prev + 100);
        }
      } else {
        setTimeout(() => setFlippedCards([]), 1000);
      }
    }
  };

  // Heart collector handlers
  const handleHeartClick = (heartId) => {
    setCollectorHearts((prev) => prev.filter((h) => h.id !== heartId));
    setCollectorScore((prev) => prev + 10);
    setScore((prev) => prev + 10);
  };

  // Drawing handlers
  const startDrawing = (e) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;

    const ctx = canvas.getContext("2d");
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;

    const ctx = canvas.getContext("2d");
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#ff6b9d";
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  // Question handlers
  const handleQuestionAnswer = (answerIndex) => {
    const newAnswers = [...questionAnswers, answerIndex];
    setQuestionAnswers(newAnswers);
    setScore((prev) => prev + 50);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      setCompletedGames((prev) => [...prev, "questions"]);
    }
  };

  // Final confession handlers
  const handleNoButtonHover = () => {
    const newX = Math.random() * 70;
    const newY = Math.random() * 70;
    setNoButtonPosition({ x: newX, y: newY });
    setNoButtonSize((prev) => Math.max(0.3, prev - 0.1));
    setYesButtonSize((prev) => prev + 0.2);
  };

  const completeGame = (gameType) => {
    setCompletedGames((prev) => [...prev, gameType]);
    setScore((prev) => prev + 200);
  };

  const styles = {
    container: {
      minHeight: "100vh",
      background:
        "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
      fontFamily: "Arial, sans-serif",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      padding: "20px",
      position: "relative",
      overflow: "hidden",
    },

    heartsContainer: {
      position: "fixed",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      zIndex: 1,
    },

    heart: {
      position: "absolute",
      color: "#ff6b9d",
      fontSize: "20px",
      animation: "float 6s ease-in-out infinite",
      opacity: "0.8",
    },

    gameCard: {
      backgroundColor: "rgba(255, 255, 255, 0.95)",
      borderRadius: "20px",
      padding: "30px",
      maxWidth: "90vw",
      width: "400px",
      textAlign: "center",
      boxShadow: "0 20px 40px rgba(0,0,0,0.1)",
      backdropFilter: "blur(10px)",
      border: "2px solid rgba(255,255,255,0.2)",
      zIndex: 2,
      position: "relative",
      maxHeight: "80vh",
      overflowY: "auto",
    },

    scoreDisplay: {
      position: "absolute",
      top: "20px",
      right: "20px",
      backgroundColor: "#667eea",
      color: "white",
      padding: "10px 15px",
      borderRadius: "25px",
      fontSize: "16px",
      fontWeight: "bold",
    },

    title: {
      fontSize: "24px",
      color: "#4a5568",
      marginBottom: "20px",
      fontWeight: "bold",
    },

    gameMenu: {
      display: "grid",
      gridTemplateColumns: "repeat(2, 1fr)",
      gap: "15px",
      marginTop: "20px",
    },

    gameButton: {
      backgroundColor: "#48bb78",
      color: "white",
      border: "none",
      borderRadius: "15px",
      padding: "20px 15px",
      fontSize: "16px",
      fontWeight: "bold",
      cursor: "pointer",
      boxShadow: "0 8px 16px rgba(72, 187, 120, 0.3)",
      transition: "all 0.3s ease",
    },

    completedButton: {
      backgroundColor: "#38a169",
      opacity: "0.7",
    },

    memoryGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(4, 1fr)",
      gap: "10px",
      marginTop: "20px",
    },

    memoryCard: {
      aspectRatio: "1",
      border: "none",
      borderRadius: "10px",
      fontSize: "24px",
      cursor: "pointer",
      backgroundColor: "#e2e8f0",
      transition: "all 0.3s ease",
    },

    cardFlipped: {
      backgroundColor: "#bee3f8",
    },

    cardMatched: {
      backgroundColor: "#c6f6d5",
    },

    collectorArea: {
      position: "relative",
      height: "300px",
      border: "2px dashed #667eea",
      borderRadius: "15px",
      marginTop: "20px",
      overflow: "hidden",
    },

    collectorHeart: {
      position: "absolute",
      fontSize: "30px",
      cursor: "pointer",
      userSelect: "none",
      animation: "bounce 1s infinite",
    },

    timer: {
      fontSize: "20px",
      fontWeight: "bold",
      color: "#e53e3e",
      marginBottom: "10px",
    },

    canvas: {
      border: "2px solid #667eea",
      borderRadius: "10px",
      marginTop: "20px",
      touchAction: "none",
    },

    questionCard: {
      backgroundColor: "#f7fafc",
      padding: "20px",
      borderRadius: "15px",
      marginBottom: "20px",
    },

    answerButton: {
      backgroundColor: "#4299e1",
      color: "white",
      border: "none",
      borderRadius: "10px",
      padding: "12px",
      margin: "5px",
      fontSize: "14px",
      cursor: "pointer",
      width: "100%",
    },

    finalButton: {
      backgroundColor: "#48bb78",
      color: "white",
      border: "none",
      borderRadius: "15px",
      padding: "15px 30px",
      fontSize: "20px",
      fontWeight: "bold",
      cursor: "pointer",
      boxShadow: "0 8px 16px rgba(72, 187, 120, 0.3)",
      transition: "all 0.3s ease",
      margin: "10px",
    },

    buttonContainer: {
      position: "relative",
      height: "200px",
      width: "100%",
    },

    noButton: {
      backgroundColor: "#f56565",
      color: "white",
      border: "none",
      borderRadius: "15px",
      padding: "15px 30px",
      fontSize: "20px",
      fontWeight: "bold",
      cursor: "pointer",
      position: "absolute",
      left: `${noButtonPosition.x}%`,
      top: `${noButtonPosition.y}%`,
      boxShadow: "0 8px 16px rgba(245, 101, 101, 0.3)",
      transition: "all 0.5s ease",
      transform: `scale(${noButtonSize})`,
      touchAction: "manipulation",
    },

    yesButton: {
      backgroundColor: "#48bb78",
      color: "white",
      border: "none",
      borderRadius: "15px",
      padding: "15px 30px",
      fontSize: "20px",
      fontWeight: "bold",
      cursor: "pointer",
      boxShadow: "0 8px 16px rgba(72, 187, 120, 0.3)",
      transition: "all 0.3s ease",
      transform: `scale(${yesButtonSize})`,
      margin: "10px",
    },
  };

  const animations = `
    @keyframes float {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-20px) rotate(10deg); }
    }
    
    @keyframes heartFall {
      0% { transform: translateY(-100vh) rotate(0deg); opacity: 1; }
      100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
    }
    
    @keyframes bounce {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-10px); }
    }
    
    .heart-fall {
      animation: heartFall 4s linear infinite;
    }
    
    .button-hover:hover {
      transform: scale(1.05);
    }
    
    .pulse {
      animation: pulse 2s infinite;
    }
    
    @keyframes pulse {
      0% { transform: scale(1); }
      50% { transform: scale(1.05); }
      100% { transform: scale(1); }
    }
  `;

  return (
    <div style={styles.container}>
      <style>{animations}</style>

      {/* Score Display */}
      {stage !== "intro" && stage !== "success" && (
        <div style={styles.scoreDisplay}>Score: {score} ✨</div>
      )}

      {/* Floating hearts background */}
      <div style={styles.heartsContainer}>
        {hearts.map((heart) => (
          <div
            key={heart.id}
            className="heart-fall"
            style={{
              ...styles.heart,
              left: `${heart.left}%`,
              fontSize: `${heart.size}px`,
              animationDelay: `${heart.animationDelay}s`,
            }}
          >
            ❤️
          </div>
        ))}
      </div>

      <div style={styles.gameCard}>
        {/* Intro Stage */}
        {stage === "intro" && (
          <>
            <div style={{ fontSize: "50px", marginBottom: "20px" }}>💕</div>
            <h1 style={styles.title}>Welcome to Love Quest! 💖</h1>
            <p
              style={{ fontSize: "16px", color: "#666", marginBottom: "30px" }}
            >
              Complete fun mini-games to unlock a special surprise! Each game
              will earn you points and bring you closer to something magical ✨
            </p>
            <button
              style={styles.finalButton}
              onClick={() => setStage("menu")}
              className="button-hover pulse"
            >
              Start Your Journey 🚀
            </button>
          </>
        )}

        {/* Game Menu */}
        {stage === "menu" && (
          <>
            <h2 style={styles.title}>Choose Your Adventure! 🎮</h2>
            <p
              style={{ fontSize: "14px", color: "#666", marginBottom: "20px" }}
            >
              Complete games to unlock the final surprise!
            </p>

            <div style={styles.gameMenu}>
              <button
                style={{
                  ...styles.gameButton,
                  ...(completedGames.includes("memory")
                    ? styles.completedButton
                    : {}),
                }}
                onClick={() => {
                  setStage("memory");
                  initMemoryGame();
                }}
                className="button-hover"
              >
                💝 Memory Match
                {completedGames.includes("memory") && <div>✅ Complete</div>}
              </button>

              <button
                style={{
                  ...styles.gameButton,
                  ...(completedGames.includes("collector")
                    ? styles.completedButton
                    : {}),
                }}
                onClick={() => {
                  setStage("collector");
                  initHeartCollector();
                }}
                className="button-hover"
              >
                💖 Heart Collector
                {completedGames.includes("collector") && <div>✅ Complete</div>}
              </button>

              <button
                style={{
                  ...styles.gameButton,
                  ...(completedGames.includes("drawing")
                    ? styles.completedButton
                    : {}),
                }}
                onClick={() => setStage("drawing")}
                className="button-hover"
              >
                🎨 Draw a Heart
                {completedGames.includes("drawing") && <div>✅ Complete</div>}
              </button>

              <button
                style={{
                  ...styles.gameButton,
                  ...(completedGames.includes("questions")
                    ? styles.completedButton
                    : {}),
                }}
                onClick={() => setStage("questions")}
                className="button-hover"
              >
                ❓ Love Quiz
                {completedGames.includes("questions") && <div>✅ Complete</div>}
              </button>
            </div>

            {completedGames.length >= 2 && (
              <button
                style={{
                  ...styles.finalButton,
                  backgroundColor: "#e53e3e",
                  marginTop: "30px",
                }}
                onClick={() => setStage("confession")}
                className="button-hover pulse"
              >
                🎁 Unlock Special Surprise!
              </button>
            )}

            {completedGames.length < 2 && (
              <p style={{ fontSize: "14px", color: "#999", marginTop: "20px" }}>
                Complete at least 2 games to unlock the surprise! (
                {completedGames.length}/2)
              </p>
            )}
          </>
        )}

        {/* Memory Game */}
        {stage === "memory" && (
          <>
            <h2 style={styles.title}>Memory Match 💝</h2>
            <p style={{ fontSize: "14px", marginBottom: "20px" }}>
              Find matching pairs of love symbols!
            </p>

            <div style={styles.memoryGrid}>
              {memoryCards.map((card) => (
                <button
                  key={card.id}
                  style={{
                    ...styles.memoryCard,
                    ...(flippedCards.includes(card.id) ||
                    matchedCards.includes(card.id)
                      ? styles.cardFlipped
                      : {}),
                    ...(matchedCards.includes(card.id)
                      ? styles.cardMatched
                      : {}),
                  }}
                  onClick={() => handleCardClick(card.id)}
                >
                  {flippedCards.includes(card.id) ||
                  matchedCards.includes(card.id)
                    ? card.emoji
                    : "❓"}
                </button>
              ))}
            </div>

            {memoryComplete && (
              <>
                <p
                  style={{
                    color: "#38a169",
                    fontWeight: "bold",
                    marginTop: "20px",
                  }}
                >
                  🎉 Complete! +100 points!
                </p>
                <button
                  style={styles.finalButton}
                  onClick={() => {
                    completeGame("memory");
                    setStage("menu");
                  }}
                >
                  Continue ➡️
                </button>
              </>
            )}

            <button
              style={{
                ...styles.finalButton,
                backgroundColor: "#6b7280",
                marginTop: "20px",
              }}
              onClick={() => setStage("menu")}
            >
              Back to Menu
            </button>
          </>
        )}

        {/* Heart Collector Game */}
        {stage === "collector" && (
          <>
            <h2 style={styles.title}>Heart Collector 💖</h2>

            {collectorActive && (
              <>
                <div style={styles.timer}>Time: {timeLeft}s</div>
                <p style={{ fontSize: "16px", marginBottom: "10px" }}>
                  Score: {collectorScore} 💕 Tap the hearts!
                </p>

                <div style={styles.collectorArea}>
                  {collectorHearts.map((heart) => (
                    <div
                      key={heart.id}
                      style={{
                        ...styles.collectorHeart,
                        left: `${heart.x}%`,
                        top: `${heart.y}%`,
                        fontSize: `${heart.size}px`,
                      }}
                      onClick={() => handleHeartClick(heart.id)}
                    >
                      💖
                    </div>
                  ))}
                </div>
              </>
            )}

            {!collectorActive && timeLeft === 0 && (
              <>
                <p
                  style={{
                    color: "#38a169",
                    fontWeight: "bold",
                    marginTop: "20px",
                  }}
                >
                  🎉 Game Over! Final Score: {collectorScore}
                </p>
                <button
                  style={styles.finalButton}
                  onClick={() => {
                    completeGame("collector");
                    setStage("menu");
                  }}
                >
                  Continue ➡️
                </button>
              </>
            )}

            <button
              style={{
                ...styles.finalButton,
                backgroundColor: "#6b7280",
                marginTop: "20px",
              }}
              onClick={() => setStage("menu")}
            >
              Back to Menu
            </button>
          </>
        )}

        {/* Drawing Game */}
        {stage === "drawing" && (
          <>
            <h2 style={styles.title}>Draw a Heart 🎨</h2>
            <p style={{ fontSize: "14px", marginBottom: "20px" }}>
              Draw something beautiful with your finger!
            </p>

            <canvas
              ref={canvasRef}
              width={300}
              height={200}
              style={styles.canvas}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />

            <div style={{ marginTop: "20px" }}>
              <button
                style={styles.finalButton}
                onClick={() => {
                  const canvas = canvasRef.current;
                  const ctx = canvas.getContext("2d");
                  ctx.clearRect(0, 0, canvas.width, canvas.height);
                }}
              >
                Clear Canvas
              </button>

              <button
                style={styles.finalButton}
                onClick={() => {
                  completeGame("drawing");
                  setStage("menu");
                }}
              >
                Finish Drawing ✨
              </button>
            </div>

            <button
              style={{ ...styles.finalButton, backgroundColor: "#6b7280" }}
              onClick={() => setStage("menu")}
            >
              Back to Menu
            </button>
          </>
        )}

        {/* Questions Game */}
        {stage === "questions" && (
          <>
            <h2 style={styles.title}>Love Quiz ❓</h2>

            {currentQuestion < questions.length ? (
              <div style={styles.questionCard}>
                <h3 style={{ marginBottom: "20px" }}>
                  Question {currentQuestion + 1}/{questions.length}
                </h3>
                <p style={{ fontSize: "18px", marginBottom: "20px" }}>
                  {questions[currentQuestion].question}
                </p>

                {questions[currentQuestion].options.map((option, index) => (
                  <button
                    key={index}
                    style={styles.answerButton}
                    onClick={() => handleQuestionAnswer(index)}
                    className="button-hover"
                  >
                    {option}
                  </button>
                ))}
              </div>
            ) : (
              <>
                <p
                  style={{
                    color: "#38a169",
                    fontWeight: "bold",
                    marginBottom: "20px",
                  }}
                >
                  🎉 Quiz Complete! You're amazing! +150 points
                </p>
                <button
                  style={styles.finalButton}
                  onClick={() => setStage("menu")}
                >
                  Continue ➡️
                </button>
              </>
            )}

            <button
              style={{ ...styles.finalButton, backgroundColor: "#6b7280" }}
              onClick={() => setStage("menu")}
            >
              Back to Menu
            </button>
          </>
        )}

        {/* Final Confession */}
        {stage === "confession" && (
          <>
            <div style={{ fontSize: "50px", marginBottom: "20px" }}>💖</div>
            <h2
              style={{
                fontSize: "22px",
                color: "#2d3748",
                marginBottom: "30px",
                fontWeight: "bold",
              }}
            >
              You've unlocked my heart! 💕
              <br />
              Will you be my girlfriend? 🥰
            </h2>

            <div style={styles.buttonContainer}>
              <button
                style={styles.yesButton}
                onClick={() => setStage("success")}
                className="button-hover"
              >
                Yes! 💕
              </button>

              <button
                style={styles.noButton}
                onMouseEnter={handleNoButtonHover}
                onTouchStart={handleNoButtonHover}
                onClick={(e) => {
                  e.preventDefault();
                  handleNoButtonHover();
                }}
              >
                No 😢
              </button>
            </div>

            <p style={{ fontSize: "12px", color: "#999", marginTop: "20px" }}>
              Try to click "No" if you dare 😏
            </p>
          </>
        )}

        {/* Success */}
        {stage === "success" && (
          <>
            <div style={{ fontSize: "60px", marginBottom: "20px" }}>🎉💕🎉</div>
            <h2
              style={{
                fontSize: "24px",
                color: "#38a169",
                fontWeight: "bold",
                marginBottom: "20px",
              }}
            >
              YES! You made my day! 🥳
            </h2>
            <div
              style={{
                fontSize: "18px",
                color: "#4a5568",
                lineHeight: "1.6",
                marginBottom: "30px",
              }}
            >
              Final Score: {score} points! 🌟
              <br />
              <br />
              Thank you for playing all my games and saying yes! ❤️
              <br />
              You mean the world to me! 💖✨
            </div>
            <button
              style={{ ...styles.finalButton, backgroundColor: "#e53e3e" }}
              onClick={() => {
                setStage("intro");
                setScore(0);
                setCompletedGames([]);
                setCurrentQuestion(0);
                setQuestionAnswers([]);
                setNoButtonPosition({ x: 50, y: 50 });
                setNoButtonSize(1);
                setYesButtonSize(1);
                generateHearts();
              }}
              className="button-hover"
            >
              Play Again 🔄
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default LoveConfessionGame;
