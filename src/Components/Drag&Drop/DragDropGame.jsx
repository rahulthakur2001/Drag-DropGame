import React, { useState, useRef, useCallback } from "react";
import { Upload, RotateCcw, Check, X } from "lucide-react";
import { Input } from "antd";

const DragDropGame = () => {
  const [gameState, setGameState] = useState("setup");
  const [uploadedSheetFront, setuploadedSheetFront] = useState(null);
  const [uploadedSheetBack, setuploadedSheetBack] = useState(null);
  const [targetPositions, setTargetPositions] = useState([]);
  const [correctAnswers, setCorrectAnswers] = useState({});
  const [userAnswers, setUserAnswers] = useState({});
  const [availableColors] = useState([
    "#ff0000",
    "#fbff00",
    "#07ff00",
    "#ff6800",
    "#0098c4",
    "#9683d5",
  ]);
  const [shuffledColors, setShuffledColors] = useState([]);
  const [draggedColor, setDraggedColor] = useState(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [showResult, setShowResult] = useState(false);
  const fileInputRef = useRef(null);
  const fileInputBackRef = useRef(null);
  const gameAreaRef = useRef(null);

  const shuffleColors = useCallback(() => {
    const shuffled = [...availableColors].sort(() => Math.random() - 0.5);
    setShuffledColors(shuffled);
  }, [availableColors]);

  // Upload FRONT image
  const handleFrontImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setuploadedSheetFront(e.target.result);
        setGameState("setup");
        localStorage.setItem("gameImage", e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Upload BACK image
  const handleBackImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setuploadedSheetBack(e.target.result);
        localStorage.setItem("backImage", e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Add target position for color matching
  const handleImageClick = (event) => {
    if (gameState !== "setup") return;

    const rect = event.target.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    console.log("Location Is X : ", x, " Y :", y);

    const newPosition = {
      id: Date.now(),
      x: x,
      y: y,
      width: 60,
      height: 60,
    };

    console.log("New Location : ", newPosition);

    setTargetPositions((prev) => [...prev, newPosition]);
  };

  // Set correct answer for a position
  const setCorrectAnswer = (positionId, color) => {
    setCorrectAnswers((prev) => ({
      ...prev,
      [positionId]: color,
    }));
  };

  // Start the game
  const startGame = () => {
    if (targetPositions.length === 0) {
      alert("Please click on the image to add target positions first!");
      return;
    }
    if (Object.keys(correctAnswers).length !== targetPositions.length) {
      alert("Please set correct answers for all positions!");
      return;
    }

    console.log("Corrected Answer : ", correctAnswers);

    shuffleColors();
    setGameState("playing");
    setUserAnswers({});
    setShowResult(false);
    // Save game data to localStorage
    localStorage.setItem(
      "gameData",
      JSON.stringify({
        targetPositions,
        correctAnswers,
      })
    );
  };

  // Handle drag start
  const handleDragStart = (event, color) => {
    setDraggedColor(color);
    event.dataTransfer.effectAllowed = "copy";
  };

  // Handle drop on target
  const handleDrop = (event, positionId) => {
    event.preventDefault();
    if (draggedColor && gameState === "playing") {
      setUserAnswers((prev) => ({
        ...prev,
        [positionId]: draggedColor,
      }));
    }
    setDraggedColor(null);
  };

  // Handle drag over
  const handleDragOver = (event) => {
    event.preventDefault();
  };

  // Remove target position
  const removeTargetPosition = (positionId) => {
    setTargetPositions((prev) => prev.filter((pos) => pos.id !== positionId));
    setCorrectAnswers((prev) => {
      const newAnswers = { ...prev };
      delete newAnswers[positionId];
      return newAnswers;
    });
  };

  // Submit answers and check results
  const submitAnswers = () => {
    const total = targetPositions.length;
    let correct = 0;

    targetPositions.forEach((pos) => {
      console.log("Ans Corrected : ", pos);

      if (userAnswers[pos.id] === correctAnswers[pos.id]) {
        correct++;
      }
    });

    setScore({ correct, total });
    setShowResult(true);

    // Save results to localStorage
    localStorage.setItem(
      "gameResults",
      JSON.stringify({
        score: { correct, total },
        userAnswers,
        correctAnswers,
        timestamp: new Date().toISOString(),
      })
    );
  };

  // Reset game
  const resetGame = () => {
    setGameState("setup");
    setTargetPositions([]);
    setCorrectAnswers({});
    setUserAnswers({});
    setScore({ correct: 0, total: 0 });
    setShowResult(false);
    localStorage.removeItem("gameData");
    localStorage.removeItem("gameResults");
  };

  // Load saved game data
  React.useEffect(() => {
    const savedImage = localStorage.getItem("gameImage");
    const backImage = localStorage.getItem("backImage");
    const savedGameData = localStorage.getItem("gameData");

    if (backImage) {
      setuploadedSheetBack(backImage);
    }
    if (savedImage) {
      setuploadedSheetFront(savedImage);
    }

    if (savedGameData) {
      const { targetPositions: savedPositions, correctAnswers: savedAnswers } =
        JSON.parse(savedGameData);
      setTargetPositions(savedPositions);
      setCorrectAnswers(savedAnswers);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-8xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 shadow-lg mb-5">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-blue-600">
              Color Matching Game
            </h1>
            <div className="flex gap-4">
              {gameState === "playing" && (
                <button
                  onClick={submitAnswers}
                  disabled={
                    Object.keys(userAnswers).length !== targetPositions.length
                  }
                  className="bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white px-6 py-2 rounded-full font-semibold flex items-center gap-2 transition-colors"
                >
                  <Check size={20} />
                  Submit
                </button>
              )}
              <button
                onClick={resetGame}
                className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-full font-semibold flex items-center gap-2 transition-colors"
              >
                <RotateCcw size={20} />
                Reset
              </button>
            </div>
          </div>

          {/* Game Status */}
          <div className="flex items-center justify-between bg-blue-50 p-4 rounded-xl">
            <div className="text-lg font-semibold">
              {gameState === "setup" && "Setup Mode: Upload Image"}
              {gameState === "playing" &&
                "Playing : Drag colors to complete the pattern"}
              {showResult && `Results: ${score.correct}/${score.total} correct`}
            </div>
            {showResult && (
              <div className="text-2xl">
                {score.correct === score.total
                  ? "🎉"
                  : score.correct > score.total / 2
                  ? "👍"
                  : "😔"}
              </div>
            )}
          </div>
        </div>

        {/* Main Game Area */}
        <div className="bg-blue-100 p-8 shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Game Board */}

            <div className="lg:col-span-3 bg-white rounded-2xl p-6 shadow-inner">
              <div className="flex gap-8 mb-4">
                <Input type="text" placeholder="Enter Title" />
                <Input type="Number" placeholder="Enter Sheet no" />
              </div>
              <div className="flex gap-8 mb-4">
                <Input type="text" placeholder="Select Class" />
                <Input type="text" placeholder="Enter Subject or Topic" />
              </div>
              <div className="flex gap-8">
                {!uploadedSheetFront ? (
                  <div
                    className="border-4 border-dashed border-blue-300 rounded-xl p-12 text-center cursor-pointer hover:border-blue-500 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={64} className="mx-auto text-blue-400 mb-4" />
                    <p className="text-xl text-blue-600 font-semibold">
                      Upload Game Front Sheet
                    </p>
                    <p className="text-blue-400">
                      Upload your game image to start
                    </p>
                  </div>
                ) : (
                  <div className="relative inline-block" ref={gameAreaRef}>
                    <img
                      src={uploadedSheetFront}
                      alt="Game"
                      className="max-w-full h-auto cursor-crosshair"
                      onClick={handleImageClick}
                      style={{ maxHeight: "500px" }}
                    />

                    {/* Target Positions */}
                    {targetPositions.map((position) => (
                      <div
                        key={position.id}
                        className={`absolute border-4 rounded-full transition-all duration-200 ${
                          gameState === "setup"
                            ? "border-red-500 bg-red-100 cursor-pointer hover:bg-red-200"
                            : userAnswers[position.id]
                            ? "border-green-500 cursor-default"
                            : "border-blue-500 border-dashed cursor-pointer hover:border-blue-700"
                        }`}
                        style={{
                          left: position.x - position.width / 2,
                          top: position.y - position.height / 2,
                          width: position.width,
                          height: position.height,
                          backgroundColor:
                            userAnswers[position.id] || "transparent",
                        }}
                        onDrop={(e) => handleDrop(e, position.id)}
                        onDragOver={handleDragOver}
                        onClick={() =>
                          gameState === "setup" &&
                          removeTargetPosition(position.id)
                        }
                      >
                        {gameState === "setup" && (
                          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white px-2 py-1 rounded text-xs whitespace-nowrap">
                            Click to remove
                          </div>
                        )}
                        {showResult && (
                          <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2">
                            {userAnswers[position.id] ===
                            correctAnswers[position.id] ? (
                              <Check className="text-green-500" size={20} />
                            ) : (
                              <X className="text-red-500" size={20} />
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {!uploadedSheetBack ? (
                  <div
                    className="border-4 border-dashed border-blue-300 rounded-xl p-12 text-center cursor-pointer hover:border-blue-500 transition-colors"
                    onClick={() => fileInputBackRef.current?.click()}
                  >
                    <Upload size={64} className="mx-auto text-blue-400 mb-4" />
                    <p className="text-xl text-blue-600 font-semibold">
                      Upload Game Back Sheet
                    </p>
                    <p className="text-blue-400">
                      Upload your game image to start
                    </p>
                  </div>
                ) : (
                  <div className="relative inline-block">
                    <img
                      src={uploadedSheetBack}
                      alt="Game"
                      className="max-w-full h-auto cursor-not-allowed"
                      style={{ maxHeight: "500px" }}
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-center">
                <button
                  onClick={startGame}
                  className="mt-5 bg-blue-500 hover:bg-blue-600 text-white px-8 py-2 rounded-full font-semibold text-lg transition-colors"
                >
                  Start Game
                </button>
              </div>
            </div>

            {/* Right Panel */}
            <div className="bg-white rounded-2xl p-6 shadow-inner">
              {/* Setup Panel */}
              {gameState === "setup" && targetPositions.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-4 text-blue-600">
                    Set Correct Answers
                  </h3>
                  {targetPositions.map((position) => (
                    <div
                      key={position.id}
                      className="mb-3 p-3 bg-blue-50 rounded-lg"
                    >
                      <p className="text-sm text-gray-600 mb-2">
                        Target {position.id}
                      </p>
                      <div className="grid grid-cols-4 gap-2">
                        {availableColors.map((color) => (
                          <button
                            key={color}
                            onClick={() => setCorrectAnswer(position.id, color)}
                            className={`w-8 h-8 rounded-full border-2 ${
                              correctAnswers[position.id] === color
                                ? "border-black scale-110"
                                : "border-gray-300"
                            } transition-all`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Color Palette */}
              {(gameState === "playing" || gameState === "result") && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-blue-600">
                    {gameState === "playing"
                      ? "Drag Colors"
                      : "Available Colors"}
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {shuffledColors.map((color, index) => (
                      <div
                        key={`${color}-${index}`}
                        draggable={gameState === "playing"}
                        onDragStart={(e) => handleDragStart(e, color)}
                        className={`w-16 h-16 rounded-full border-4 border-gray-300 ${
                          gameState === "playing"
                            ? "cursor-grab active:cursor-grabbing hover:scale-110"
                            : "cursor-default"
                        } transition-transform duration-200 shadow-lg`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Results Panel */}
              {showResult && (
                <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                  <h3 className="text-lg font-semibold mb-3 text-center">
                    Results
                  </h3>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">
                      {score.correct}/{score.total}
                    </div>
                    <div className="text-gray-600 mb-3">
                      {Math.round((score.correct / score.total) * 100)}%
                      Accuracy
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                      <div
                        className="bg-gradient-to-r from-green-400 to-blue-500 h-3 rounded-full transition-all duration-1000"
                        style={{
                          width: `${(score.correct / score.total) * 100}%`,
                        }}
                      />
                    </div>
                    <button
                      onClick={() => setGameState("setup")}
                      className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-full font-semibold transition-colors"
                    >
                      Play Again
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Panel - Color Bank */}
        {gameState === "playing" && (
          <div className="bg-white rounded-b-3xl p-6 shadow-lg">
            <div className="bg-blue-500 rounded-2xl p-6">
              <h3 className="text-white text-xl font-semibold mb-4 text-center">
                Color Bank - Drag from here!
              </h3>
              <div className="flex justify-center gap-4 flex-wrap">
                {shuffledColors.map((color, index) => (
                  <div
                    key={`bottom-${color}-${index}`}
                    draggable
                    onDragStart={(e) => handleDragStart(e, color)}
                    className="w-20 h-20 rounded-full border-4 border-white cursor-grab active:cursor-grabbing hover:scale-110 transition-transform duration-200 shadow-xl"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFrontImageUpload}
          accept="image/*"
          className="hidden"
        />
        <input
          type="file"
          ref={fileInputBackRef}
          onChange={handleBackImageUpload}
          accept="image/*"
          className="hidden"
        />
      </div>
    </div>
  );
};

export default DragDropGame;
