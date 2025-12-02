# Project Structure

## File Organization

```
/
├── index.html          # Main HTML entry point with embedded CSS
├── game.js             # Complete game implementation
├── kiro-logo.png       # Player character sprite
├── tile-set1.webp      # Tileset for world rendering
├── humpty.jpg          # Reference image for Humpty Dumpty
├── sheep.jpg           # Reference image for sheep
├── castle.webp         # Reference image for castle
└── .kiro/
    └── steering/       # AI assistant guidance files
```

## Code Architecture (game.js)

### Configuration & Constants
- Canvas setup and game constants
- World dimensions and tile sizes
- Player and camera initialization

### Data Structures
- `nurseryRhymes[]` - 22 character objects with positions, items, and rhymes
- `items[]` - 22 collectible items with world positions and colors
- `pathGrid[][]` - 2D array for tile-based world map
- `environments[]` - Environment zones for each character

### Core Systems
1. **Input System** - Keyboard event handlers for movement and interactions
2. **Player System** - Movement, collision detection, inventory management
3. **Camera System** - Follows player with world boundary constraints
4. **Rendering System** - Layered drawing (tiles → environments → items → characters → player)
5. **State System** - Game state machine (start, playing, dialog, credits)

### Rendering Functions
- `drawTileWorld()` - Renders visible tiles with varied textures
- `drawEnvironments()` - Draws 17 unique environment types
- `drawItems()` - Renders collectible items with glow effects
- `drawCharacters()` - Renders NPCs with names and needed items
- `drawPlayer()` - Renders Kiro sprite
- Screen-specific: `drawStartScreen()`, `drawDialog()`, `drawCredits()`

### Game Loop
- Single `gameLoop()` function using `requestAnimationFrame`
- Updates and renders based on current game state

## Styling Approach

- Embedded CSS in `index.html`
- Kiro brand colors (#790ECB purple, dark backgrounds)
- Pixel art aesthetic with `image-rendering: pixelated`
- Monospace font (Courier New) for retro feel
