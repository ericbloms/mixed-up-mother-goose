# Technical Stack

## Core Technologies

- **Vanilla JavaScript** - No frameworks or build tools
- **HTML5 Canvas** - All rendering done via 2D canvas context
- **Browser-based** - Runs directly in modern web browsers

## Libraries & Dependencies

None - completely dependency-free implementation

## Key Technical Features

- Canvas-based 2D rendering with pixel art aesthetic
- Grid-based tile system (32x32 tiles)
- Camera system that follows player with world boundaries
- Collision detection for items and characters
- Keyboard input handling (Arrow keys + WASD)
- Image loading for sprites and tilesets
- State machine for game flow (start, playing, dialog, credits)

## World Specifications

- World size: 3200x2400 pixels (100x75 tiles)
- Canvas viewport: 800x600 pixels
- Tile size: 32x32 pixels
- Player size: 32x32 pixels
- Item size: 24x24 pixels

## Running the Game

1. Open `index.html` in a web browser
2. No build step or compilation required
3. All assets must be in the same directory

## File Structure

- `index.html` - Entry point with embedded CSS
- `game.js` - All game logic and rendering
- Image assets: `kiro-logo.png`, `tile-set1.webp`, `humpty.jpg`, `sheep.jpg`, `castle.webp`

## Performance Targets

- 60 FPS gameplay via `requestAnimationFrame`
- Efficient tile rendering (only visible tiles drawn)
- Immediate input response
