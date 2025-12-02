// Game Configuration
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game Constants
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const TILE_SIZE = 32;
const PLAYER_SIZE = 32;
const PLAYER_SPEED = 2.5;
const ITEM_SIZE = 24;
const CHARACTER_SIZE = 32;

// World size - larger grid-based world
const WORLD_WIDTH = 3200;  // 100 tiles wide
const WORLD_HEIGHT = 2400; // 75 tiles tall

// Game State
let gameState = 'start';
let player = {
    x: WORLD_WIDTH / 2,
    y: WORLD_HEIGHT / 2,
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    speed: PLAYER_SPEED,
    sprite: null
};

let camera = { x: 0, y: 0 };
let keys = {};
let inventory = [];
let currentDialog = null;
let lastTrailSpawn = 0;

// Timer System
const timer = {
    startTime: 0,
    elapsedTime: 0,
    isRunning: false
};

function startTimer() {
    if (!timer.isRunning) {
        timer.startTime = Date.now() - timer.elapsedTime;
        timer.isRunning = true;
    }
}

function stopTimer() {
    if (timer.isRunning) {
        timer.elapsedTime = Date.now() - timer.startTime;
        timer.isRunning = false;
    }
}

function getElapsedTime() {
    if (timer.isRunning) {
        return Date.now() - timer.startTime;
    }
    return timer.elapsedTime;
}

function formatTime(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const ms = milliseconds % 1000;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
}

// Storage System
function saveHighScore(time) {
    try {
        const highScoreData = {
            bestTime: time,
            date: new Date().toISOString()
        };
        localStorage.setItem('motherGooseHighScore', JSON.stringify(highScoreData));
    } catch (e) {
        console.warn('Failed to save high score:', e);
    }
}

function loadHighScore() {
    try {
        const data = localStorage.getItem('motherGooseHighScore');
        if (data) {
            const parsed = JSON.parse(data);
            return parsed.bestTime;
        }
    } catch (e) {
        console.warn('Failed to load high score:', e);
    }
    return null;
}

function isNewHighScore(time) {
    const currentHighScore = loadHighScore();
    return currentHighScore === null || time < currentHighScore;
}

// Particle System
const particles = [];
const MAX_PARTICLES = 500;

class Particle {
    constructor(x, y, vx, vy, color, lifetime, type, size = 4, rotation = 0) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.opacity = 1.0;
        this.lifetime = lifetime;
        this.age = 0;
        this.type = type;
        this.size = size;
        this.rotation = rotation;
    }
    
    update(deltaTime) {
        this.age += deltaTime;
        this.x += this.vx * (deltaTime / 16.67); // Normalize to ~60fps
        this.y += this.vy * (deltaTime / 16.67);
        
        // Update opacity based on age for fading particles
        if (this.type === 'trail' || this.type === 'explosion' || this.type === 'sparkle') {
            this.opacity = Math.max(0, 1 - (this.age / this.lifetime));
        }
        
        // Sparkle twinkling effect
        if (this.type === 'sparkle') {
            this.opacity = 0.5 + 0.5 * Math.sin((this.age / this.lifetime) * Math.PI * 4);
        }
        
        // Confetti physics
        if (this.type === 'confetti') {
            this.vy += 0.15; // Gravity
            this.rotation += 0.1; // Rotation
            this.opacity = Math.max(0, 1 - (this.age / this.lifetime));
        }
    }
    
    render(ctx, camera) {
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y;
        
        // Only render if on screen
        if (screenX < -20 || screenX > CANVAS_WIDTH + 20 || 
            screenY < -20 || screenY > CANVAS_HEIGHT + 20) {
            return;
        }
        
        ctx.save();
        ctx.globalAlpha = this.opacity;
        
        if (this.type === 'confetti') {
            ctx.translate(screenX, screenY);
            ctx.rotate(this.rotation);
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        } else {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(screenX, screenY, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    isDead() {
        // Remove if lifetime exceeded
        if (this.age >= this.lifetime) {
            return true;
        }
        
        // Remove confetti that falls below screen
        if (this.type === 'confetti' && this.y > WORLD_HEIGHT + 100) {
            return true;
        }
        
        return false;
    }
}

function updateParticles(deltaTime) {
    // Update all particles
    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update(deltaTime);
        
        // Remove dead particles
        if (particles[i].isDead()) {
            particles.splice(i, 1);
        }
    }
    
    // Enforce particle limit
    while (particles.length > MAX_PARTICLES) {
        particles.shift(); // Remove oldest particles
    }
}

function renderParticles() {
    particles.forEach(particle => {
        particle.render(ctx, camera);
    });
}

function createTrailParticle(x, y) {
    if (particles.length >= MAX_PARTICLES) return;
    
    const particle = new Particle(
        x,
        y,
        (Math.random() - 0.5) * 0.5, // Small random horizontal velocity
        (Math.random() - 0.5) * 0.5, // Small random vertical velocity
        '#790ECB', // Kiro purple
        500, // 500ms lifetime
        'trail',
        3 // Small size
    );
    
    particles.push(particle);
}

function createExplosionEffect(x, y) {
    const explosionColors = ['#FF6347', '#FF8C00', '#DC143C', '#FF4500'];
    
    for (let i = 0; i < 15; i++) {
        if (particles.length >= MAX_PARTICLES) break;
        
        // Calculate outward velocity in a radial pattern
        const angle = (i / 15) * Math.PI * 2;
        const speed = 2 + Math.random() * 2; // Random speed between 2-4
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        
        // Pick a random explosion color
        const color = explosionColors[Math.floor(Math.random() * explosionColors.length)];
        
        const particle = new Particle(
            x,
            y,
            vx,
            vy,
            color,
            800, // 800ms lifetime
            'explosion',
            5 // Slightly larger size for visibility
        );
        
        particles.push(particle);
    }
}

function createSparkleEffect(x, y) {
    const sparkleColors = ['#FFD700', '#FFFFFF', '#FFFF00', '#FFF8DC'];
    
    for (let i = 0; i < 20; i++) {
        if (particles.length >= MAX_PARTICLES) break;
        
        // Random position around the character
        const offsetX = (Math.random() - 0.5) * 40; // Spread within 40 pixels
        const offsetY = (Math.random() - 0.5) * 40;
        
        // Slight random movement
        const vx = (Math.random() - 0.5) * 0.8;
        const vy = (Math.random() - 0.5) * 0.8;
        
        // Pick a random sparkle color (yellow/white)
        const color = sparkleColors[Math.floor(Math.random() * sparkleColors.length)];
        
        const particle = new Particle(
            x + offsetX,
            y + offsetY,
            vx,
            vy,
            color,
            1200, // 1200ms lifetime
            'sparkle',
            4 // Medium size for visibility
        );
        
        particles.push(particle);
    }
}

function createConfettiEffect() {
    const confettiColors = ['#790ECB', '#FF69B4', '#FFD700', '#4169E1', '#FF6347', '#98FB98'];
    
    for (let i = 0; i < 50; i++) {
        if (particles.length >= MAX_PARTICLES) break;
        
        // Spawn confetti across screen width
        const x = camera.x + (Math.random() * CANVAS_WIDTH);
        const y = camera.y - 50 - (Math.random() * 100); // Start above screen
        
        // Random horizontal velocity
        const vx = (Math.random() - 0.5) * 3;
        // Initial upward or slight downward velocity
        const vy = -2 + Math.random() * 2;
        
        // Pick a random confetti color (including Kiro purple)
        const color = confettiColors[Math.floor(Math.random() * confettiColors.length)];
        
        // Random rotation
        const rotation = Math.random() * Math.PI * 2;
        
        const particle = new Particle(
            x,
            y,
            vx,
            vy,
            color,
            3000, // 3000ms lifetime
            'confetti',
            6 + Math.random() * 4, // Size between 6-10 pixels
            rotation
        );
        
        particles.push(particle);
    }
}

// Load tileset
const tileset = new Image();
tileset.src = 'tile-set1.webp';

// Load player sprite
const playerSprite = new Image();
playerSprite.src = 'kiro-logo.png';
playerSprite.onload = () => { player.sprite = playerSprite; };

// Tile types for the world map
const TILES = {
    GRASS: 0,
    DIRT_PATH: 1,
    STONE: 2,
    WATER: 3,
    TREE: 4,
    HOUSE: 5,
    CASTLE: 6
};

// All 18 Nursery Rhyme Characters
const nurseryRhymes = [
    { name: "Jack and Jill", item: "Bucket", rhyme: "Jack and Jill went up the hill\nTo fetch a pail of water.", x: 800, y: 400, completed: false, location: 'hill' },
    { name: "Tommy Tucker", item: "Bread Knife", rhyme: "Little Tommy Tucker sings for his supper.\nWhat shall we give him? White bread and butter.", x: 1200, y: 600, completed: false, location: 'town' },
    { name: "Old King Cole", item: "Pipe", rhyme: "Old King Cole was a merry old soul,\nAnd a merry old soul was he.", x: 400, y: 300, completed: false, location: 'castle' },
    { name: "Old King Cole", item: "Bowl", rhyme: "He called for his pipe, and he called for his bowl,\nAnd he called for his fiddlers three.", x: 400, y: 300, completed: false, location: 'castle' },
    { name: "Old King Cole", item: "Fiddler 1", rhyme: "Every fiddler had a fine fiddle,\nAnd a very fine fiddle had he.", x: 400, y: 300, completed: false, location: 'castle' },
    { name: "Old King Cole", item: "Fiddler 2", rhyme: "Every fiddler had a fine fiddle,\nAnd a very fine fiddle had he.", x: 400, y: 300, completed: false, location: 'castle' },
    { name: "Old King Cole", item: "Fiddler 3", rhyme: "Every fiddler had a fine fiddle,\nAnd a very fine fiddle had he.", x: 400, y: 300, completed: false, location: 'castle' },
    { name: "Humpty Dumpty", item: "Ladder", rhyme: "Humpty Dumpty sat on a wall,\nHumpty Dumpty had a great fall.", x: 500, y: 350, completed: false, location: 'castle' },
    { name: "Cat", item: "Fiddle", rhyme: "Hey diddle diddle, the cat and the fiddle,\nThe cow jumped over the moon.", x: 1600, y: 800, completed: false, location: 'field' },
    { name: "Miss Muffet", item: "Tuffet", rhyme: "Little Miss Muffet sat on a tuffet,\nEating her curds and whey.", x: 1400, y: 1000, completed: false, location: 'garden' },
    { name: "Sprats", item: "Meat", rhyme: "Jack Sprat could eat no fat,\nHis wife could eat no lean.", x: 2000, y: 600, completed: false, location: 'house' },
    { name: "Peter Pumpkin Eater", item: "Wife", rhyme: "Peter, Peter, pumpkin eater,\nHad a wife and couldn't keep her.", x: 2200, y: 1200, completed: false, location: 'house' },
    { name: "Crooked Man", item: "Sixpence", rhyme: "There was a crooked man,\nAnd he walked a crooked mile.", x: 1000, y: 1400, completed: false, location: 'path' },
    { name: "Banbury Cross", item: "Bagpipes", rhyme: "Ride a cock-horse to Banbury Cross,\nTo see a fine lady upon a white horse.", x: 1800, y: 400, completed: false, location: 'cross' },
    { name: "Mary", item: "Little Lamb", rhyme: "Mary had a little lamb,\nIts fleece was white as snow.", x: 2400, y: 1000, completed: false, location: 'school' },
    { name: "Old Lady", item: "Broth", rhyme: "Pease porridge hot, pease porridge cold,\nPease porridge in the pot, nine days old.", x: 600, y: 1600, completed: false, location: 'cottage' },
    { name: "Little Bo Peep", item: "Sheep", rhyme: "Little Bo Peep has lost her sheep,\nAnd doesn't know where to find them.", x: 2800, y: 800, completed: false, location: 'field' },
    { name: "Mouse", item: "Clock", rhyme: "Hickory dickory dock,\nThe mouse ran up the clock.", x: 2100, y: 700, completed: false, location: 'house' },
    { name: "Jack Horner", item: "Pie", rhyme: "Little Jack Horner sat in a corner,\nEating his Christmas pie.", x: 2000, y: 500, completed: false, location: 'house' },
    { name: "Boy", item: "Dog", rhyme: "Where, oh where has my little dog gone?\nOh where, oh where can he be?", x: 1200, y: 1800, completed: false, location: 'park' },
    { name: "Mary Mary", item: "Watering Can", rhyme: "Mary, Mary, quite contrary,\nHow does your garden grow?", x: 2600, y: 1400, completed: false, location: 'garden' },
    { name: "Jack", item: "Candlestick", rhyme: "Jack be nimble, Jack be quick,\nJack jump over the candlestick.", x: 800, y: 1200, completed: false, location: 'town' }
];

// Items scattered in the world
let items = [
    { name: "Bucket", x: 2500, y: 500, collected: false, color: '#87CEEB' },
    { name: "Bread Knife", x: 1500, y: 1600, collected: false, color: '#C0C0C0' },
    { name: "Pipe", x: 900, y: 900, collected: false, color: '#8B4513' },
    { name: "Bowl", x: 1800, y: 1200, collected: false, color: '#FFD700' },
    { name: "Fiddler 1", x: 600, y: 800, collected: false, color: '#FF69B4' },
    { name: "Fiddler 2", x: 1400, y: 500, collected: false, color: '#FF69B4' },
    { name: "Fiddler 3", x: 2200, y: 900, collected: false, color: '#FF69B4' },
    { name: "Ladder", x: 1000, y: 600, collected: false, color: '#8B4513' },
    { name: "Fiddle", x: 2600, y: 600, collected: false, color: '#DEB887' },
    { name: "Tuffet", x: 700, y: 1400, collected: false, color: '#90EE90' },
    { name: "Meat", x: 2900, y: 1100, collected: false, color: '#DC143C' },
    { name: "Wife", x: 500, y: 1800, collected: false, color: '#FFB6C1' },
    { name: "Sixpence", x: 1600, y: 1800, collected: false, color: '#FFD700' },
    { name: "Bagpipes", x: 2400, y: 400, collected: false, color: '#4169E1' },
    { name: "Little Lamb", x: 800, y: 2000, collected: false, color: '#FFFACD' },
    { name: "Broth", x: 2800, y: 1600, collected: false, color: '#CD853F' },
    { name: "Sheep", x: 1100, y: 1100, collected: false, color: '#F0F0F0' },
    { name: "Clock", x: 400, y: 1200, collected: false, color: '#8B4513' },
    { name: "Pie", x: 2000, y: 2000, collected: false, color: '#FFE4B5' },
    { name: "Dog", x: 3000, y: 1800, collected: false, color: '#8B4513' },
    { name: "Watering Can", x: 1300, y: 300, collected: false, color: '#98FB98' },
    { name: "Candlestick", x: 2700, y: 1000, collected: false, color: '#FFD700' }
];

// Grid-based path system with 90-degree turns
const pathGrid = [];
for (let y = 0; y < Math.ceil(WORLD_HEIGHT / TILE_SIZE); y++) {
    pathGrid[y] = [];
    for (let x = 0; x < Math.ceil(WORLD_WIDTH / TILE_SIZE); x++) {
        pathGrid[y][x] = TILES.GRASS;
    }
}

// Create city-walk style paths with 90-degree angles and variation
function createPaths() {
    // Main horizontal paths with width variation
    for (let x = 10; x < 90; x++) {
        pathGrid[15][x] = TILES.DIRT_PATH;
        if (x % 5 === 0) pathGrid[14][x] = TILES.DIRT_PATH; // Wider sections
        
        pathGrid[35][x] = TILES.DIRT_PATH;
        pathGrid[36][x] = TILES.DIRT_PATH; // Double width
        
        pathGrid[55][x] = TILES.DIRT_PATH;
        if (x % 7 === 0) pathGrid[56][x] = TILES.DIRT_PATH;
    }
    
    // Main vertical paths with variation
    for (let y = 5; y < 70; y++) {
        pathGrid[y][20] = TILES.DIRT_PATH;
        if (y % 4 === 0) pathGrid[y][21] = TILES.DIRT_PATH;
        
        pathGrid[y][40] = TILES.DIRT_PATH;
        pathGrid[y][41] = TILES.DIRT_PATH; // Double width
        
        pathGrid[y][60] = TILES.DIRT_PATH;
        
        pathGrid[y][80] = TILES.DIRT_PATH;
        if (y % 6 === 0) pathGrid[y][79] = TILES.DIRT_PATH;
    }
    
    // Add some diagonal shortcuts and curves
    for (let i = 0; i < 10; i++) {
        pathGrid[25 + i][30 + i] = TILES.DIRT_PATH;
        pathGrid[45 - i][50 + i] = TILES.DIRT_PATH;
    }
}

createPaths();

// Environment areas for each character
const environments = [
    { type: 'castle', x: 300, y: 200, width: 400, height: 300, character: 'Humpty Dumpty' },
    { type: 'hill', x: 700, y: 300, width: 300, height: 250, character: 'Jack and Jill' },
    { type: 'town_square', x: 1100, y: 500, width: 300, height: 300, character: 'Tommy Tucker' },
    { type: 'field', x: 1500, y: 700, width: 500, height: 400, character: 'Cat' },
    { type: 'garden', x: 1300, y: 900, width: 350, height: 350, character: 'Miss Muffet' },
    { type: 'cottage', x: 1900, y: 500, width: 350, height: 300, character: 'Sprats' },
    { type: 'pumpkin_house', x: 2100, y: 1100, width: 400, height: 350, character: 'Peter' },
    { type: 'crooked_path', x: 900, y: 1300, width: 300, height: 250, character: 'Crooked Man' },
    { type: 'cross', x: 1700, y: 300, width: 250, height: 250, character: 'Banbury Cross' },
    { type: 'school', x: 2300, y: 900, width: 350, height: 350, character: 'Mary' },
    { type: 'old_cottage', x: 500, y: 1500, width: 300, height: 300, character: 'Old Lady' },
    { type: 'meadow', x: 2700, y: 700, width: 450, height: 400, character: 'Bo Peep' },
    { type: 'clock_house', x: 2000, y: 600, width: 300, height: 250, character: 'Mouse' },
    { type: 'corner_house', x: 1900, y: 400, width: 300, height: 250, character: 'Jack Horner' },
    { type: 'park', x: 1100, y: 1700, width: 400, height: 350, character: 'Boy' },
    { type: 'flower_garden', x: 2500, y: 1300, width: 400, height: 350, character: 'Mary Mary' },
    { type: 'town_hall', x: 700, y: 1100, width: 300, height: 300, character: 'Jack' }
];

// Input handling
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === ' ' || e.key === 'Spacebar') {
        if (gameState === 'start') {
            gameState = 'playing';
            startTimer();
        }
        else if (gameState === 'dialog') closeDialog();
        else if (gameState === 'credits') restartGame();
        e.preventDefault();
    }
    if (e.key === 'r' || e.key === 'R') {
        if (gameState === 'credits') restartGame();
    }
});

document.addEventListener('keyup', (e) => { keys[e.key] = false; });

canvas.addEventListener('click', () => {
    if (gameState === 'start') {
        gameState = 'playing';
        startTimer();
    }
    else if (gameState === 'dialog') closeDialog();
    else if (gameState === 'credits') restartGame();
});

// Game Functions
function updatePlayer() {
    if (gameState !== 'playing') return;
    
    let newX = player.x;
    let newY = player.y;
    
    if (keys['ArrowUp'] || keys['w'] || keys['W']) newY -= player.speed;
    if (keys['ArrowDown'] || keys['s'] || keys['S']) newY += player.speed;
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) newX -= player.speed;
    if (keys['ArrowRight'] || keys['d'] || keys['D']) newX += player.speed;
    
    // Check if player is moving
    const isMoving = newX !== player.x || newY !== player.y;
    
    player.x = Math.max(0, Math.min(WORLD_WIDTH - player.width, newX));
    player.y = Math.max(0, Math.min(WORLD_HEIGHT - player.height, newY));
    
    // Spawn trail particles when moving
    if (isMoving) {
        const currentTime = Date.now();
        if (currentTime - lastTrailSpawn >= 50) { // Spawn every 50ms
            createTrailParticle(
                player.x + player.width / 2,
                player.y + player.height / 2
            );
            lastTrailSpawn = currentTime;
        }
    }
    
    // Check item collision
    items.forEach(item => {
        if (!item.collected && checkCollision(player, item)) {
            item.collected = true;
            inventory.push(item.name);
            updateInventoryDisplay();
        }
    });
    
    // Check character collision
    nurseryRhymes.forEach(character => {
        if (!character.completed && checkCollision(player, { x: character.x, y: character.y, width: CHARACTER_SIZE, height: CHARACTER_SIZE })) {
            if (inventory.includes(character.item)) {
                showDialog(character);
            } else {
                // Trigger explosion effect when player doesn't have correct item
                createExplosionEffect(
                    character.x + CHARACTER_SIZE / 2,
                    character.y + CHARACTER_SIZE / 2
                );
            }
        }
    });
}

function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + (rect2.width || ITEM_SIZE) &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + (rect2.height || ITEM_SIZE) &&
           rect1.y + rect1.height > rect2.y;
}

function showDialog(character) {
    gameState = 'dialog';
    currentDialog = character;
    character.completed = true;
    
    // Trigger sparkle effect when correct item is delivered
    createSparkleEffect(
        character.x + CHARACTER_SIZE / 2,
        character.y + CHARACTER_SIZE / 2
    );
    
    const index = inventory.indexOf(character.item);
    if (index > -1) {
        inventory.splice(index, 1);
        updateInventoryDisplay();
    }
    
    if (nurseryRhymes.every(c => c.completed)) {
        stopTimer();
        const completionTime = getElapsedTime();
        if (isNewHighScore(completionTime)) {
            saveHighScore(completionTime);
            // Trigger confetti effect for new high score
            createConfettiEffect();
        }
        setTimeout(() => { gameState = 'credits'; }, 100);
    }
}

function closeDialog() {
    gameState = 'playing';
    currentDialog = null;
}

function updateCamera() {
    camera.x = player.x - CANVAS_WIDTH / 2 + player.width / 2;
    camera.y = player.y - CANVAS_HEIGHT / 2 + player.height / 2;
    camera.x = Math.max(0, Math.min(WORLD_WIDTH - CANVAS_WIDTH, camera.x));
    camera.y = Math.max(0, Math.min(WORLD_HEIGHT - CANVAS_HEIGHT, camera.y));
}

function updateInventoryDisplay() {
    const inventoryDiv = document.getElementById('inventoryItems');
    if (inventory.length === 0) {
        inventoryDiv.textContent = 'Empty';
    } else {
        inventoryDiv.textContent = inventory.join(', ');
    }
}

function drawTileWorld() {
    const startCol = Math.floor(camera.x / TILE_SIZE);
    const endCol = Math.min(startCol + Math.ceil(CANVAS_WIDTH / TILE_SIZE) + 1, pathGrid[0].length);
    const startRow = Math.floor(camera.y / TILE_SIZE);
    const endRow = Math.min(startRow + Math.ceil(CANVAS_HEIGHT / TILE_SIZE) + 1, pathGrid.length);
    
    for (let row = startRow; row < endRow; row++) {
        for (let col = startCol; col < endCol; col++) {
            const x = col * TILE_SIZE - camera.x;
            const y = row * TILE_SIZE - camera.y;
            
            const tile = pathGrid[row][col];
            
            if (tile === TILES.GRASS) {
                // Varied grass colors
                const grassShade = 74 + ((col + row) % 10);
                ctx.fillStyle = `rgb(${grassShade - 30}, ${grassShade + 50}, ${grassShade - 28})`;
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                // Grass texture details
                ctx.fillStyle = `rgba(90, 140, 62, 0.4)`;
                if ((col + row) % 2 === 0) {
                    ctx.fillRect(x + 2, y + 2, 4, 4);
                    ctx.fillRect(x + 20, y + 15, 4, 4);
                }
                if ((col * 3 + row * 7) % 5 === 0) {
                    ctx.fillRect(x + 10, y + 8, 3, 6);
                }
            } else if (tile === TILES.DIRT_PATH) {
                // Varied dirt path
                const dirtShade = 139 + ((col + row) % 8);
                ctx.fillStyle = `rgb(${dirtShade}, ${dirtShade - 24}, ${dirtShade - 54})`;
                ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
                // Path stones and texture
                ctx.fillStyle = '#6B5345';
                ctx.fillRect(x + 5, y + 8, 3, 3);
                ctx.fillRect(x + 18, y + 20, 3, 3);
                ctx.fillRect(x + 25, y + 12, 2, 2);
                // Random pebbles
                if ((col * 5 + row * 3) % 7 === 0) {
                    ctx.fillStyle = '#A9A9A9';
                    ctx.beginPath();
                    ctx.arc(x + 15, y + 15, 2, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
    }
    
    // Draw environments on top of tiles
    drawEnvironments();
}

function drawEnvironments() {
    environments.forEach(env => {
        const screenX = env.x - camera.x;
        const screenY = env.y - camera.y;
        
        if (screenX < CANVAS_WIDTH && screenX + env.width > 0 && 
            screenY < CANVAS_HEIGHT && screenY + env.height > 0) {
            
            switch(env.type) {
                case 'castle':
                    drawCastle(screenX, screenY, env.width, env.height);
                    break;
                case 'hill':
                    drawHill(screenX, screenY, env.width, env.height);
                    break;
                case 'town_square':
                    drawTownSquare(screenX, screenY, env.width, env.height);
                    break;
                case 'field':
                    drawField(screenX, screenY, env.width, env.height);
                    break;
                case 'garden':
                    drawGarden(screenX, screenY, env.width, env.height);
                    break;
                case 'cottage':
                    drawCottage(screenX, screenY, env.width, env.height);
                    break;
                case 'pumpkin_house':
                    drawPumpkinHouse(screenX, screenY, env.width, env.height);
                    break;
                case 'crooked_path':
                    drawCrookedPath(screenX, screenY, env.width, env.height);
                    break;
                case 'cross':
                    drawCross(screenX, screenY, env.width, env.height);
                    break;
                case 'school':
                    drawSchool(screenX, screenY, env.width, env.height);
                    break;
                case 'old_cottage':
                    drawOldCottage(screenX, screenY, env.width, env.height);
                    break;
                case 'meadow':
                    drawMeadow(screenX, screenY, env.width, env.height);
                    break;
                case 'clock_house':
                    drawClockHouse(screenX, screenY, env.width, env.height);
                    break;
                case 'corner_house':
                    drawCornerHouse(screenX, screenY, env.width, env.height);
                    break;
                case 'park':
                    drawPark(screenX, screenY, env.width, env.height);
                    break;
                case 'flower_garden':
                    drawFlowerGarden(screenX, screenY, env.width, env.height);
                    break;
                case 'town_hall':
                    drawTownHall(screenX, screenY, env.width, env.height);
                    break;
            }
        }
    });
}

function drawItems() {
    items.forEach(item => {
        if (!item.collected) {
            const screenX = item.x - camera.x;
            const screenY = item.y - camera.y;
            
            if (screenX > -ITEM_SIZE && screenX < CANVAS_WIDTH && 
                screenY > -ITEM_SIZE && screenY < CANVAS_HEIGHT) {
                
                // Draw item with glow effect
                ctx.shadowColor = item.color;
                ctx.shadowBlur = 10;
                ctx.fillStyle = item.color;
                ctx.beginPath();
                ctx.arc(screenX + ITEM_SIZE / 2, screenY + ITEM_SIZE / 2, ITEM_SIZE / 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
                
                // Item border
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 2;
                ctx.stroke();
                
                // Item name
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 11px Courier New';
                ctx.textAlign = 'center';
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 3;
                ctx.strokeText(item.name, screenX + ITEM_SIZE / 2, screenY - 8);
                ctx.fillText(item.name, screenX + ITEM_SIZE / 2, screenY - 8);
            }
        }
    });
}

// Environment drawing functions
function drawCastle(x, y, w, h) {
    // Castle wall with stone texture
    ctx.fillStyle = '#7a7a7a';
    ctx.fillRect(x, y + h - 120, w, 120);
    
    // Stone blocks
    ctx.strokeStyle = '#4a4a4a';
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 8; col++) {
            const bx = x + col * 50 + (row % 2) * 25;
            const by = y + h - 120 + row * 30;
            ctx.strokeRect(bx, by, 50, 30);
        }
    }
    
    // Battlements
    ctx.fillStyle = '#696969';
    for (let i = 0; i < w / 50; i++) {
        if (i % 2 === 0) {
            ctx.fillRect(x + i * 50, y + h - 140, 40, 20);
        }
    }
    
    // Castle towers
    ctx.fillStyle = '#8B8680';
    ctx.fillRect(x + 20, y + h - 200, 60, 80);
    ctx.fillRect(x + w - 80, y + h - 200, 60, 80);
    
    // Tower tops
    ctx.fillStyle = '#654321';
    ctx.beginPath();
    ctx.moveTo(x + 10, y + h - 200);
    ctx.lineTo(x + 50, y + h - 240);
    ctx.lineTo(x + 90, y + h - 200);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w - 90, y + h - 200);
    ctx.lineTo(x + w - 50, y + h - 240);
    ctx.lineTo(x + w - 10, y + h - 200);
    ctx.fill();
}

function drawHill(x, y, w, h) {
    // Rolling hill
    const gradient = ctx.createRadialGradient(x + w/2, y + h/2, 50, x + w/2, y + h/2, h);
    gradient.addColorStop(0, '#9ACD32');
    gradient.addColorStop(1, '#6B8E23');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + w/2, y, x + w, y + h);
    ctx.fill();
    
    // Well at top
    ctx.fillStyle = '#696969';
    ctx.fillRect(x + w/2 - 25, y + 40, 50, 35);
    ctx.strokeStyle = '#4a4a4a';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + w/2 - 25, y + 40, 50, 35);
}

function drawTownSquare(x, y, w, h) {
    // Cobblestone square
    ctx.fillStyle = '#A9A9A9';
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 50; i++) {
        ctx.fillStyle = '#8B8680';
        const cx = x + (i * 37) % w;
        const cy = y + (i * 53) % h;
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawField(x, y, w, h) {
    // Lush field
    ctx.fillStyle = '#7CFC00';
    ctx.fillRect(x, y, w, h);
    // Flowers
    for (let i = 0; i < 30; i++) {
        ctx.fillStyle = ['#FF69B4', '#FFD700', '#9370DB'][i % 3];
        ctx.beginPath();
        ctx.arc(x + (i * 67) % w, y + (i * 43) % h, 4, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawGarden(x, y, w, h) {
    // Garden with hedges
    ctx.fillStyle = '#90EE90';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#228B22';
    ctx.fillRect(x + 10, y + 10, 30, h - 20);
    ctx.fillRect(x + w - 40, y + 10, 30, h - 20);
}

function drawCottage(x, y, w, h) {
    // Small cottage
    ctx.fillStyle = '#D2691E';
    ctx.fillRect(x + 50, y + 80, 200, 150);
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.moveTo(x + 40, y + 80);
    ctx.lineTo(x + 150, y + 30);
    ctx.lineTo(x + 260, y + 80);
    ctx.fill();
}

function drawPumpkinHouse(x, y, w, h) {
    // Giant pumpkin house
    ctx.fillStyle = '#FF8C00';
    ctx.beginPath();
    ctx.ellipse(x + w/2, y + h/2, w/2 - 20, h/2 - 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FF6347';
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(x + w/2, y + 20);
        ctx.lineTo(x + w/2 + Math.cos(i * Math.PI/4) * (w/2 - 20), y + h/2 + Math.sin(i * Math.PI/4) * (h/2 - 20));
        ctx.stroke();
    }
}

function drawCrookedPath(x, y, w, h) {
    // Winding crooked path
    ctx.strokeStyle = '#8B7355';
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + w/3, y + h/3, x + 2*w/3, y + 2*h/3);
    ctx.quadraticCurveTo(x + w, y + h/4, x + w, y);
    ctx.stroke();
}

function drawCross(x, y, w, h) {
    // Stone cross monument
    ctx.fillStyle = '#A9A9A9';
    ctx.fillRect(x + w/2 - 15, y + 40, 30, 120);
    ctx.fillRect(x + w/2 - 50, y + 70, 100, 30);
}

function drawSchool(x, y, w, h) {
    // Schoolhouse
    ctx.fillStyle = '#CD5C5C';
    ctx.fillRect(x + 50, y + 100, 250, 180);
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.moveTo(x + 40, y + 100);
    ctx.lineTo(x + 175, y + 40);
    ctx.lineTo(x + 310, y + 100);
    ctx.fill();
    // Bell tower
    ctx.fillRect(x + 160, y + 40, 30, 60);
}

function drawOldCottage(x, y, w, h) {
    // Old weathered cottage
    ctx.fillStyle = '#8B7355';
    ctx.fillRect(x + 40, y + 90, 220, 160);
    ctx.fillStyle = '#654321';
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 90);
    ctx.lineTo(x + 150, y + 40);
    ctx.lineTo(x + 270, y + 90);
    ctx.fill();
}

function drawMeadow(x, y, w, h) {
    // Open meadow with sheep
    ctx.fillStyle = '#90EE90';
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 5; i++) {
        ctx.fillStyle = '#F5F5F5';
        ctx.beginPath();
        ctx.ellipse(x + 80 + i * 80, y + 150 + (i % 2) * 80, 20, 15, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawClockHouse(x, y, w, h) {
    // House with large clock
    ctx.fillStyle = '#DEB887';
    ctx.fillRect(x + 50, y + 80, 200, 150);
    // Clock face
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + 150, y + 120, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.stroke();
}

function drawCornerHouse(x, y, w, h) {
    // Cozy corner house
    ctx.fillStyle = '#F4A460';
    ctx.fillRect(x + 60, y + 90, 180, 140);
    ctx.fillStyle = '#8B4513';
    ctx.beginPath();
    ctx.moveTo(x + 50, y + 90);
    ctx.lineTo(x + 150, y + 50);
    ctx.lineTo(x + 250, y + 90);
    ctx.fill();
}

function drawPark(x, y, w, h) {
    // Park with trees
    ctx.fillStyle = '#7CFC00';
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 6; i++) {
        ctx.fillStyle = '#8B4513';
        const tx = x + 50 + i * 60;
        ctx.fillRect(tx, y + 150, 15, 60);
        ctx.fillStyle = '#228B22';
        ctx.beginPath();
        ctx.arc(tx + 7, y + 140, 30, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawFlowerGarden(x, y, w, h) {
    // Elaborate flower garden
    ctx.fillStyle = '#98FB98';
    ctx.fillRect(x, y, w, h);
    const colors = ['#FF1493', '#FFD700', '#FF69B4', '#9370DB', '#FF6347'];
    for (let i = 0; i < 50; i++) {
        ctx.fillStyle = colors[i % colors.length];
        for (let p = 0; p < 5; p++) {
            const fx = x + (i * 73) % w;
            const fy = y + (i * 47) % h;
            const angle = (p / 5) * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(fx + Math.cos(angle) * 4, fy + Math.sin(angle) * 4, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

function drawTownHall(x, y, w, h) {
    // Town hall building
    ctx.fillStyle = '#B8860B';
    ctx.fillRect(x + 40, y + 80, 220, 180);
    ctx.fillStyle = '#DAA520';
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 80);
    ctx.lineTo(x + 150, y + 30);
    ctx.lineTo(x + 270, y + 80);
    ctx.fill();
}

function drawCharacters() {
    nurseryRhymes.forEach(character => {
        if (!character.completed) {
            const screenX = character.x - camera.x;
            const screenY = character.y - camera.y;
            
            if (screenX > -CHARACTER_SIZE * 2 && screenX < CANVAS_WIDTH && 
                screenY > -CHARACTER_SIZE * 2 && screenY < CANVAS_HEIGHT) {
                
                // Draw character based on name
                if (character.name === "Humpty Dumpty") {
                    drawHumptyDumpty(screenX, screenY);
                } else {
                    // Generic character
                    ctx.fillStyle = '#FFB6C1';
                    ctx.fillRect(screenX, screenY + 10, CHARACTER_SIZE, CHARACTER_SIZE - 10);
                    ctx.fillStyle = '#FFDAB9';
                    ctx.beginPath();
                    ctx.arc(screenX + CHARACTER_SIZE / 2, screenY + 10, 12, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.strokeStyle = '#000';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                }
                
                // Character name
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 11px Courier New';
                ctx.textAlign = 'center';
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 3;
                ctx.strokeText(character.name, screenX + CHARACTER_SIZE / 2, screenY - 5);
                ctx.fillText(character.name, screenX + CHARACTER_SIZE / 2, screenY - 5);
                
                // Needed item
                ctx.font = '9px Courier New';
                ctx.fillStyle = '#FFD700';
                ctx.strokeText(`Needs: ${character.item}`, screenX + CHARACTER_SIZE / 2, screenY + CHARACTER_SIZE + 15);
                ctx.fillText(`Needs: ${character.item}`, screenX + CHARACTER_SIZE / 2, screenY + CHARACTER_SIZE + 15);
            }
        }
    });
}

function drawHumptyDumpty(x, y) {
    // Egg-shaped body like in humpty.jpg
    ctx.fillStyle = '#FFE4B5';
    ctx.beginPath();
    ctx.ellipse(x + 16, y + 22, 16, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Face
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(x + 11, y + 18, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 21, y + 18, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Smile
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 16, y + 22, 6, 0, Math.PI);
    ctx.stroke();
    
    // Arms
    ctx.strokeStyle = '#FFE4B5';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 3, y + 22);
    ctx.lineTo(x - 3, y + 28);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 29, y + 22);
    ctx.lineTo(x + 35, y + 28);
    ctx.stroke();
    
    // Legs
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 40);
    ctx.lineTo(x + 7, y + 50);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 22, y + 40);
    ctx.lineTo(x + 25, y + 50);
    ctx.stroke();
}

function drawPlayer() {
    const screenX = player.x - camera.x;
    const screenY = player.y - camera.y;
    
    if (player.sprite && player.sprite.complete) {
        ctx.drawImage(player.sprite, screenX, screenY, player.width, player.height);
    } else {
        ctx.fillStyle = '#790ECB';
        ctx.fillRect(screenX, screenY, player.width, player.height);
    }
}

function drawStartScreen() {
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    ctx.fillStyle = '#790ECB';
    ctx.font = 'bold 42px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('Mixed Up Mother Goose', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 100);
    
    ctx.fillStyle = '#fff';
    ctx.font = '20px Courier New';
    ctx.fillText('Kiro Edition', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 60);
    
    ctx.fillStyle = '#b8b8b8';
    ctx.font = '16px Courier New';
    ctx.fillText('Help return 22 lost items to their', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 10);
    ctx.fillText('rightful nursery rhyme characters!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 15);
    
    ctx.fillStyle = '#790ECB';
    ctx.font = 'bold 18px Courier New';
    ctx.fillText('Press SPACE or Click to Start!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 80);
    
    ctx.fillStyle = '#b8b8b8';
    ctx.font = '14px Courier New';
    ctx.fillText('Use Arrow Keys or WASD to move', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 120);
}

function drawDialog() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    const boxWidth = 600;
    const boxHeight = 300;
    const boxX = (CANVAS_WIDTH - boxWidth) / 2;
    const boxY = (CANVAS_HEIGHT - boxHeight) / 2;
    
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
    ctx.strokeStyle = '#790ECB';
    ctx.lineWidth = 4;
    ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
    
    ctx.fillStyle = '#790ECB';
    ctx.font = 'bold 24px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText(currentDialog.name, CANVAS_WIDTH / 2, boxY + 45);
    
    ctx.fillStyle = '#98FB98';
    ctx.font = 'bold 18px Courier New';
    ctx.fillText('✓ Item Returned!', CANVAS_WIDTH / 2, boxY + 80);
    
    ctx.fillStyle = '#fff';
    ctx.font = '15px Courier New';
    const lines = currentDialog.rhyme.split('\n');
    lines.forEach((line, index) => {
        ctx.fillText(line, CANVAS_WIDTH / 2, boxY + 120 + (index * 22));
    });
    
    ctx.fillStyle = '#790ECB';
    ctx.font = 'bold 14px Courier New';
    ctx.fillText('Press SPACE or Click to Continue', CANVAS_WIDTH / 2, boxY + boxHeight - 25);
}

function drawCredits() {
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    ctx.fillStyle = '#790ECB';
    ctx.font = 'bold 48px Courier New';
    ctx.textAlign = 'center';
    ctx.fillText('Congratulations!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 140);
    
    ctx.fillStyle = '#98FB98';
    ctx.font = 'bold 28px Courier New';
    ctx.fillText('All Items Returned!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 90);
    
    // Display completion time with visual box
    const completionTime = getElapsedTime();
    const highScore = loadHighScore();
    const isNew = completionTime === highScore;
    
    // Current time box
    ctx.fillStyle = 'rgba(255, 215, 0, 0.1)';
    ctx.fillRect(CANVAS_WIDTH / 2 - 200, CANVAS_HEIGHT / 2 - 50, 400, 50);
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 3;
    ctx.strokeRect(CANVAS_WIDTH / 2 - 200, CANVAS_HEIGHT / 2 - 50, 400, 50);
    
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 24px Courier New';
    ctx.fillText('Your Time: ' + formatTime(completionTime), CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
    
    // Display high score
    if (highScore !== null) {
        if (isNew) {
            // New high score celebration
            ctx.fillStyle = 'rgba(255, 105, 180, 0.2)';
            ctx.fillRect(CANVAS_WIDTH / 2 - 220, CANVAS_HEIGHT / 2 + 10, 440, 50);
            ctx.strokeStyle = '#FF69B4';
            ctx.lineWidth = 4;
            ctx.strokeRect(CANVAS_WIDTH / 2 - 220, CANVAS_HEIGHT / 2 + 10, 440, 50);
            
            ctx.fillStyle = '#FF69B4';
            ctx.font = 'bold 28px Courier New';
            ctx.fillText('★ NEW HIGH SCORE! ★', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 45);
        } else {
            // Best time box
            ctx.fillStyle = 'rgba(255, 105, 180, 0.1)';
            ctx.fillRect(CANVAS_WIDTH / 2 - 200, CANVAS_HEIGHT / 2 + 10, 400, 50);
            ctx.strokeStyle = '#FF69B4';
            ctx.lineWidth = 2;
            ctx.strokeRect(CANVAS_WIDTH / 2 - 200, CANVAS_HEIGHT / 2 + 10, 400, 50);
            
            ctx.fillStyle = '#FF69B4';
            ctx.font = 'bold 20px Courier New';
            ctx.fillText('Best Time: ' + formatTime(highScore), CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 40);
        }
    }
    
    ctx.fillStyle = '#fff';
    ctx.font = '18px Courier New';
    ctx.fillText('You helped all 22 nursery rhyme characters', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 95);
    ctx.fillText('find their missing items!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 120);
    
    ctx.fillStyle = '#790ECB';
    ctx.font = 'bold 18px Courier New';
    ctx.fillText('Press SPACE or R to Restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 160);
}

function restartGame() {
    gameState = 'start';
    player.x = WORLD_WIDTH / 2;
    player.y = WORLD_HEIGHT / 2;
    inventory = [];
    currentDialog = null;
    items.forEach(item => item.collected = false);
    nurseryRhymes.forEach(character => character.completed = false);
    updateInventoryDisplay();
    
    // Reset timer
    timer.startTime = 0;
    timer.elapsedTime = 0;
    timer.isRunning = false;
}

let lastFrameTime = performance.now();

function gameLoop() {
    const currentTime = performance.now();
    const deltaTime = currentTime - lastFrameTime;
    lastFrameTime = currentTime;
    
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    if (gameState === 'start') {
        drawStartScreen();
    } else if (gameState === 'playing') {
        updatePlayer();
        updateCamera();
        updateParticles(deltaTime);
        drawTileWorld();
        renderParticles(); // Render particles between environment and items
        drawItems();
        drawCharacters();
        drawPlayer();
    } else if (gameState === 'dialog') {
        updateCamera();
        updateParticles(deltaTime);
        drawTileWorld();
        renderParticles();
        drawItems();
        drawCharacters();
        drawPlayer();
        drawDialog();
    } else if (gameState === 'credits') {
        updateParticles(deltaTime);
        drawCredits();
        renderParticles(); // Render particles on credits screen too
    }
    
    requestAnimationFrame(gameLoop);
}

// Start game loop
gameLoop();
