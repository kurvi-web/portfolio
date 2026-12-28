// =====================================
// ROAD RUSH - CAR RACING GAME
// =====================================


// 1. GET HTML ELEMENTS

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const bestScoreElement = document.getElementById("bestScore");

const overlay = document.getElementById("gameOverlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");

const actionBtn = document.getElementById("actionBtn");

const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");


// 2. GAME VARIABLES

const road = {
    x: 45,
    width: 270
};

const lanes = [100, 180, 260];

let playerLane = 1;

let player = {
    x: lanes[playerLane],
    y: 490,
    width: 42,
    height: 75
};

let enemyCars = [];

let score = 0;
let bestScore = 0;

let roadSpeed = 260;
let roadOffset = 0;

let spawnTimer = 0;
let gameState = "menu";

let lastTime = 0;


// 3. LOAD BEST SCORE

try {
    bestScore = Number(localStorage.getItem("roadRushBest")) || 0;
} catch (error) {
    bestScore = 0;
}

bestScoreElement.textContent = bestScore;


// 4. DRAW THE ROAD

function drawRoad() {

    // Green grass background

    ctx.fillStyle = "#17652b";
    ctx.fillRect(0, 0, 360, 600);

    // Road surface

    ctx.fillStyle = "#424242";
    ctx.fillRect(road.x, 0, road.width, 600);

    // Road side borders

    ctx.fillStyle = "white";

    ctx.fillRect(road.x, 0, 5, 600);
    ctx.fillRect(road.x + road.width - 5, 0, 5, 600);

    // Moving lane markings

    ctx.fillStyle = "#ffffff";

    for (let y = -70; y < 650; y += 100) {

        let position = y + roadOffset;

        // First lane line

        ctx.fillRect(133, position, 6, 45);

        // Second lane line

        ctx.fillRect(223, position, 6, 45);

    }

}


// 5. DRAW A CAR

function drawCar(x, y, color) {

    // Main car body

    ctx.fillStyle = color;

    ctx.beginPath();

    ctx.roundRect(
        x - 21,
        y,
        42,
        75,
        9
    );

    ctx.fill();


    // Front windshield

    ctx.fillStyle = "#a9dce8";

    ctx.fillRect(
        x - 14,
        y + 12,
        28,
        17
    );


    // Back windshield

    ctx.fillStyle = "#a9dce8";

    ctx.fillRect(
        x - 14,
        y + 48,
        28,
        13
    );


    // Left wheels

    ctx.fillStyle = "#111111";

    ctx.fillRect(
        x - 25,
        y + 13,
        5,
        17
    );

    ctx.fillRect(
        x - 25,
        y + 47,
        5,
        17
    );


    // Right wheels

    ctx.fillRect(
        x + 20,
        y + 13,
        5,
        17
    );

    ctx.fillRect(
        x + 20,
        y + 47,
        5,
        17
    );


    // Headlights

    ctx.fillStyle = "#ffff88";

    ctx.fillRect(
        x - 16,
        y + 2,
        8,
        5
    );

    ctx.fillRect(
        x + 8,
        y + 2,
        8,
        5
    );

}


// 6. DRAW PLAYER CAR

function drawPlayer() {

    drawCar(
        player.x,
        player.y,
        "#e53935"
    );

}


// 7. DRAW ENEMY CARS

function drawEnemies() {

    enemyCars.forEach(function(car) {

        drawCar(
            car.x,
            car.y,
            car.color
        );

    });

}


// 8. MOVE PLAYER CAR

function movePlayer(direction) {

    if (gameState !== "running") {
        return;
    }

    playerLane += direction;

    // Prevent leaving the road

    if (playerLane < 0) {
        playerLane = 0;
    }

    if (playerLane > 2) {
        playerLane = 2;
    }

    player.x = lanes[playerLane];

}


// 9. KEYBOARD CONTROLS

document.addEventListener("keydown", function(event) {

    if (
        ["ArrowLeft", "ArrowRight", " "].includes(event.key)
    ) {
        event.preventDefault();
    }

    if (
        event.repeat ||
        gameState !== "running"
    ) {
        return;
    }

    if (
        event.key === "ArrowLeft" ||
        event.key.toLowerCase() === "a"
    ) {
        movePlayer(-1);
    }

    if (
        event.key === "ArrowRight" ||
        event.key.toLowerCase() === "d"
    ) {
        movePlayer(1);
    }

});


// 10. MOBILE CONTROL BUTTONS

leftBtn.addEventListener("click", function() {

    movePlayer(-1);

});

rightBtn.addEventListener("click", function() {

    movePlayer(1);

});


// 11. CREATE ENEMY CARS

function createEnemy() {

    const availableLanes = [0, 1, 2];

    // Avoid spawning too close to another car

    const safeLanes = availableLanes.filter(function(lane) {

        return !enemyCars.some(function(car) {

            return car.lane === lane && car.y < 140;

        });

    });

    if (safeLanes.length === 0) {
        return;
    }

    const lane = safeLanes[
        Math.floor(Math.random() * safeLanes.length)
    ];

    const colors = [
        "#2196f3",
        "#ff9800",
        "#9c27b0",
        "#eeeeee",
        "#00bcd4"
    ];

    const color = colors[
        Math.floor(Math.random() * colors.length)
    ];

    enemyCars.push({

        x: lanes[lane],

        y: -85,

        width: 42,

        height: 75,

        lane: lane,

        color: color

    });

}


// 12. MOVE ENEMY CARS

function updateEnemies(deltaTime) {

    spawnTimer += deltaTime;

    if (spawnTimer >= 1.1) {

        createEnemy();

        spawnTimer = 0;

    }

    enemyCars.forEach(function(car) {

        car.y += roadSpeed * deltaTime;

    });

    // Remove cars that leave the screen

    enemyCars = enemyCars.filter(function(car) {

        return car.y < 650;

    });

}


// 13. CHECK COLLISION

function checkCollision() {

    for (let car of enemyCars) {

        const hit =

            Math.abs(player.x - car.x) < 38 &&

            Math.abs(player.y - car.y) < 65;

        if (hit) {

            endGame();

            return;

        }

    }

}


// 14. UPDATE SCORE

function updateScore(deltaTime) {

    score += deltaTime * 10;

    scoreElement.textContent = Math.floor(score);

    // Increase speed gradually

    roadSpeed = Math.min(
        260 + score * 1.5,
        550
    );

}


// 15. START GAME

function startGame() {

    score = 0;

    roadSpeed = 260;

    roadOffset = 0;

    spawnTimer = 0;

    enemyCars = [];

    playerLane = 1;

    player.x = lanes[playerLane];

    scoreElement.textContent = "0";

    gameState = "running";

    overlay.style.display = "none";

    lastTime = performance.now();

}


// 16. GAME OVER

function endGame() {

    gameState = "over";

    const finalScore = Math.floor(score);

    if (finalScore > bestScore) {

        bestScore = finalScore;

        bestScoreElement.textContent = bestScore;

        try {
            localStorage.setItem(
                "roadRushBest",
                bestScore
            );
        } catch (error) {
            // Game still works if storage is unavailable
        }

    }

    overlayTitle.textContent = "GAME OVER!";

    overlayMessage.textContent =
        "Your score: " + finalScore +
        " | Best score: " + bestScore;

    actionBtn.textContent = "PLAY AGAIN";

    overlay.style.display = "flex";

}


// 17. BUTTON ACTION

actionBtn.addEventListener("click", function() {

    startGame();

});


// 18. UPDATE GAME

function update(deltaTime) {

    if (gameState !== "running") {
        return;
    }

    roadOffset += roadSpeed * deltaTime;

    if (roadOffset >= 100) {
        roadOffset = 0;
    }

    updateEnemies(deltaTime);

    updateScore(deltaTime);

    checkCollision();

}


// 19. DRAW GAME

function drawGame() {

    ctx.clearRect(0, 0, 360, 600);

    drawRoad();

    drawEnemies();

    drawPlayer();

}


// 20. MAIN GAME LOOP

function gameLoop(currentTime) {

    let deltaTime = (currentTime - lastTime) / 1000;

    deltaTime = Math.min(deltaTime, 0.05);

    lastTime = currentTime;

    update(deltaTime);

    drawGame();

    requestAnimationFrame(gameLoop);

}


// 21. START ANIMATION

requestAnimationFrame(function(time) {

    lastTime = time;

    gameLoop(time);

});