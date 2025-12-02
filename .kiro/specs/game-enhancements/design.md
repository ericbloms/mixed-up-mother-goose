# Design Document

## Overview

This design document outlines the implementation of score tracking, save functionality, and visual effects for the Mixed Up Mother Goose - Kiro Edition game. The enhancements will add persistent high score tracking based on completion time, particle effects for player movement and interactions, and visual feedback for game events. All features will be implemented in vanilla JavaScript without external dependencies, maintaining the existing architecture and performance targets.

## Architecture

The enhancements will integrate into the existing game architecture with minimal disruption:

### New Systems

1. **Timer System**: Tracks elapsed game time from start to completion
2. **Storage System**: Manages high score persistence using browser Local Storage
3. **Particle System**: Manages creation, updating, and rendering of particle effects

### Modified Systems

1. **Game State**: Extended to include timer state and particle arrays
2. **Rendering Pipeline**: Enhanced to include particle rendering layer
3. **Collision Detection**: Extended to trigger appropriate visual effects
4. **Credits Screen**: Updated to display completion time and high score

### Integration Points

- Timer starts when `gameState` transitions to 'playing'
- Particles are rendered between environment and player layers
- Storage operations occur on game completion and initialization
- Collision handlers trigger particle effects based on interaction type

## Components and Interfaces

### Timer Component

```javascript
const timer = {
    startTime: 0,
    elapsedTime: 0,
    isRunning: false
};

function startTimer() { /* ... */ }
function stopTimer() { /* ... */ }
function getElapsedTime() { /* ... */ }
function formatTime(milliseconds) { /* ... */ }
```

### Storage Component

```javascript
function saveHighScore(time) { /* ... */ }
function loadHighScore() { /* ... */ }
function isNewHighScore(time) { /* ... */ }
```

### Particle System

```javascript
const particles = [];

class Particle {
    constructor(x, y, vx, vy, color, lifetime, type) { /* ... */ }
    update(deltaTime) { /* ... */ }
    render(ctx, camera) { /* ... */ }
    isDead() { /* ... */ }
}

function createTrailParticle(x, y) { /* ... */ }
function createExplosionEffect(x, y) { /* ... */ }
function createSparkleEffect(x, y) { /* ... */ }
function createConfettiEffect() { /* ... */ }
function updateParticles(deltaTime) { /* ... */ }
function renderParticles() { /* ... */ }
```

## Data Models

### Timer State

```javascript
{
    startTime: Number,      // Timestamp when game started (milliseconds)
    elapsedTime: Number,    // Current elapsed time (milliseconds)
    isRunning: Boolean      // Whether timer is currently active
}
```

### High Score Data

```javascript
{
    bestTime: Number,       // Best completion time in milliseconds
    date: String           // ISO date string of achievement
}
```

### Particle Object

```javascript
{
    x: Number,             // World X position
    y: Number,             // World Y position
    vx: Number,            // X velocity
    vy: Number,            // Y velocity
    color: String,         // CSS color string
    opacity: Number,       // Current opacity (0-1)
    lifetime: Number,      // Total lifetime in milliseconds
    age: Number,           // Current age in milliseconds
    type: String,          // 'trail', 'explosion', 'sparkle', 'confetti'
    size: Number,          // Particle size in pixels
    rotation: Number       // Rotation angle (for confetti)
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property Reflection

After analyzing all acceptance criteria, several properties were identified as redundant:
- Particle cleanup (2.4, 3.5, 4.4) - consolidated into single lifecycle property
- Effect particle spawning (3.3, 4.2, 5.2) - consolidated into effect generation property
- Particle animation behaviors - consolidated by animation type rather than effect type

### Correctness Properties

**Property 1: Timer monotonic increase**
*For any* game session in 'playing' state, the elapsed time should increase monotonically and never decrease.
**Validates: Requirements 1.2**

**Property 2: High score comparison logic**
*For any* completion time, the system should correctly determine whether it is better than (less than) the stored high score.
**Validates: Requirements 1.4**

**Property 3: High score update conditions**
*For any* completion time, if it is lower than the existing high score OR no high score exists, then the new time should be saved to Local Storage.
**Validates: Requirements 1.5**

**Property 4: Movement generates trail particles**
*For any* player movement (non-zero velocity), the system should spawn trail particles at the player's position.
**Validates: Requirements 2.1**

**Property 5: Particle initialization**
*For any* spawned particle, it should have a defined lifespan, initial opacity, position, and velocity.
**Validates: Requirements 2.2**

**Property 6: Particle lifecycle management**
*For any* particle, when its age exceeds its lifetime OR it moves outside cleanup boundaries, it should be removed from the active particles array.
**Validates: Requirements 2.4, 3.5, 4.4, 5.5**

**Property 7: Opacity fading**
*For any* particle with fade behavior (trail, explosion, sparkle), its opacity should decrease over time as it ages.
**Validates: Requirements 2.3**

**Property 8: Collision triggers item check**
*For any* collision between player and character, the system should check whether the player's inventory contains the character's required item.
**Validates: Requirements 3.1**

**Property 9: Incorrect item triggers explosion**
*For any* collision where the player does not have the correct item, an explosion effect should be triggered at the collision position.
**Validates: Requirements 3.2**

**Property 10: Effect particle generation**
*For any* triggered effect (explosion, sparkle, confetti), the system should spawn multiple particles (at least 5) with varied properties.
**Validates: Requirements 3.3, 4.2, 5.2**

**Property 11: Explosion particle motion**
*For any* explosion particle, it should have outward velocity (moving away from the spawn point) and decreasing opacity.
**Validates: Requirements 3.4**

**Property 12: Correct item triggers sparkle**
*For any* successful item delivery, a sparkle effect should be triggered at the character's position.
**Validates: Requirements 4.1**

**Property 13: Sparkle particle animation**
*For any* sparkle particle, it should have twinkling behavior (oscillating opacity) and slight random movement.
**Validates: Requirements 4.3**

**Property 14: New high score triggers confetti**
*For any* game completion where the time is a new high score, a confetti effect should be triggered.
**Validates: Requirements 5.1**

**Property 15: Confetti particle physics**
*For any* confetti particle, it should have downward velocity (gravity), rotation that changes over time, and one of multiple colors including Kiro purple (#790ECB).
**Validates: Requirements 5.3, 5.4**

## Error Handling

### Timer System Errors

- **Invalid State Transitions**: Prevent timer from starting if already running
- **Negative Time Values**: Ensure elapsed time never becomes negative
- **Timestamp Overflow**: Handle edge cases with very long game sessions

### Storage System Errors

- **Local Storage Unavailable**: Gracefully degrade if Local Storage is disabled or full
- **Corrupted Data**: Validate and sanitize data read from Local Storage
- **Parse Errors**: Handle JSON parse failures with default values

### Particle System Errors

- **Memory Management**: Limit maximum particle count to prevent performance degradation
- **Invalid Particle Data**: Validate particle properties before creation
- **Rendering Errors**: Handle cases where particle rendering fails without crashing game

### Error Recovery Strategies

1. **Silent Degradation**: If storage fails, continue without high score tracking
2. **Particle Limits**: Cap active particles at 500 to maintain 60 FPS
3. **Validation**: Check all numeric values for NaN and Infinity
4. **Fallbacks**: Provide default values for all optional features

## Testing Strategy

### Unit Testing Approach

Unit tests will verify specific examples and edge cases:

- Timer initialization starts at zero
- Credits screen displays both times correctly
- Particles render in correct layer order
- Storage handles missing/corrupted data
- Particle cleanup at boundaries
- Effect triggering on specific events

### Property-Based Testing Approach

Property-based tests will verify universal properties across all inputs using **fast-check** library for JavaScript:

**Configuration**:
- Minimum 100 iterations per property test
- Each test tagged with format: `**Feature: game-enhancements, Property {number}: {property_text}**`
- One property-based test per correctness property

**Test Generators**:
- Random game states (playing, dialog, credits)
- Random player positions and velocities
- Random particle configurations
- Random completion times
- Random inventory states

**Property Test Coverage**:
- Properties 1-15 will each have dedicated property-based tests
- Tests will generate random valid inputs and verify properties hold
- Focus on invariants that must hold across all executions

**Testing Library**: fast-check (JavaScript property-based testing library)

### Integration Testing

- Full game flow from start to completion with timer
- Particle effects during actual gameplay
- Storage persistence across page reloads
- Multiple game sessions with high score updates

### Performance Testing

- Verify 60 FPS maintained with 500 active particles
- Measure memory usage with continuous particle generation
- Test particle cleanup efficiency

## Implementation Notes

### Performance Considerations

1. **Particle Pooling**: Reuse particle objects instead of creating new ones
2. **Culling**: Only update/render particles within camera view + margin
3. **Batch Rendering**: Group particles by type for efficient rendering
4. **Delta Time**: Use frame delta time for smooth animations regardless of FPS

### Browser Compatibility

- Local Storage is supported in all modern browsers
- Use `requestAnimationFrame` for consistent timing
- Test in Chrome, Firefox, Safari, Edge

### Visual Design

- Trail particles: Semi-transparent purple (#790ECB with 0.6 opacity)
- Explosion particles: Red/orange gradient (#FF6347, #FF8C00)
- Sparkle particles: Yellow/white (#FFD700, #FFFFFF)
- Confetti particles: Multi-color including purple, pink, gold, blue

### Code Organization

```
game.js additions:
├── Timer System (lines ~50-100)
├── Storage System (lines ~100-150)
├── Particle System (lines ~150-350)
│   ├── Particle class
│   ├── Effect generators
│   ├── Update logic
│   └── Render logic
└── Modified game loop (integrate timer and particles)
```

### Constants

```javascript
const PARTICLE_LIMITS = {
    MAX_PARTICLES: 500,
    TRAIL_LIFETIME: 500,      // milliseconds
    EXPLOSION_LIFETIME: 800,
    SPARKLE_LIFETIME: 1200,
    CONFETTI_LIFETIME: 3000
};

const PARTICLE_SPAWN_RATES = {
    TRAIL_INTERVAL: 50,        // spawn every 50ms when moving
    EXPLOSION_COUNT: 15,
    SPARKLE_COUNT: 20,
    CONFETTI_COUNT: 50
};
```
