# Mixed Up Mother Goose - Kiro Edition

A browser-based adventure game inspired by the classic "Mixed Up Mother Goose" where you help 22 nursery rhyme characters find their missing items.

![Game Preview](kiro-logo.png)

## 🎮 About the Game

Play as Kiro, exploring a vast tile-based world filled with beloved nursery rhyme characters who need your help! Each character has lost an important item from their rhyme. Your mission is to find these scattered items and return them to their rightful owners.

## ✨ Features

- **22 Nursery Rhyme Characters** - Meet classic characters like Humpty Dumpty, Little Bo Peep, Jack and Jill, and many more
- **Large Explorable World** - Navigate a 3200x2400 pixel world with diverse environments
- **17 Unique Environments** - Explore castles, hills, gardens, meadows, and more
- **Particle Effects** - Beautiful trail, explosion, sparkle, and confetti effects
- **Timer System** - Race against the clock and set new high scores
- **Persistent High Scores** - Your best times are saved locally
- **Smooth Camera System** - Camera follows the player with world boundary constraints
- **Retro Pixel Art Aesthetic** - Classic gaming feel with modern polish

## 🎯 How to Play

1. **Movement**: Use Arrow Keys or WASD to move Kiro around the world
2. **Collect Items**: Walk over glowing items to add them to your inventory
3. **Deliver Items**: Bring items to the correct nursery rhyme characters
4. **Read Rhymes**: When you deliver the correct item, you'll see the character's nursery rhyme
5. **Complete the Game**: Return all 22 items to win and see your completion time!

### Controls

- **Arrow Keys** or **WASD** - Move Kiro
- **Spacebar** or **Click** - Start game / Close dialog / Restart
- **R** - Restart game (on credits screen)

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, or Edge)
- No installation or build tools required!

### Running the Game

1. Clone this repository:
   ```bash
   git clone https://github.com/ericbloms/mixed-up-mother-goose.git
   ```

2. Navigate to the project directory:
   ```bash
   cd mixed-up-mother-goose
   ```

3. Open `index.html` in your web browser:
   - Double-click the file, or
   - Right-click and select "Open with" your preferred browser, or
   - Use a local server: `python -m http.server 8000` (then visit `http://localhost:8000`)

That's it! No build step or compilation needed.

## 🏗️ Technical Details

### Tech Stack

- **Vanilla JavaScript** - No frameworks or dependencies
- **HTML5 Canvas** - All rendering via 2D canvas context
- **Browser-based** - Runs directly in modern browsers

### Game Specifications

- World Size: 3200x2400 pixels (100x75 tiles)
- Canvas Viewport: 800x600 pixels
- Tile Size: 32x32 pixels
- Target: 60 FPS gameplay

### File Structure

```
/
├── index.html          # Main HTML entry point
├── game.js             # Complete game implementation
├── kiro-logo.png       # Player character sprite
├── tile-set1.webp      # Tileset for world rendering
├── humpty.jpg          # Reference image
├── sheep.jpg           # Reference image
├── castle.webp         # Reference image
└── README.md           # This file
```

## 🎨 Visual Effects

The game features several particle systems:

- **Trail Particles** - Purple trail follows Kiro as you move
- **Explosion Effects** - Red/orange bursts when approaching characters without the correct item
- **Sparkle Effects** - Golden sparkles when successfully delivering items
- **Confetti** - Celebration effect when setting a new high score

## 🎭 Nursery Rhyme Characters

The game includes 22 characters from classic nursery rhymes:

- Jack and Jill
- Old King Cole (with 5 items to find!)
- Humpty Dumpty
- Little Bo Peep
- Mary Had a Little Lamb
- Little Miss Muffet
- Jack Horner
- And many more!

## 🏆 High Scores

Your best completion time is automatically saved to your browser's local storage. Try to beat your own record!

## 🎯 Game Design

This game was created as part of the AWS re:Invent workshop, demonstrating:

- Vanilla JavaScript game development
- Canvas-based 2D rendering
- State management
- Collision detection
- Camera systems
- Particle effects
- Local storage integration

## 🤝 Contributing

This is a workshop project, but feel free to fork and experiment! Some ideas:

- Add sound effects and music
- Create new environments
- Add more nursery rhyme characters
- Implement power-ups or obstacles
- Add multiplayer support

## 📝 License

This project was created for educational purposes as part of an AWS re:Invent workshop.

## 🙏 Acknowledgments

- Inspired by the classic Sierra game "Mixed Up Mother Goose"
- Built with Kiro AI assistant
- Created during AWS re:Invent 2024

---

**Enjoy the game and happy exploring!** 🎮✨
