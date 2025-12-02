# Implementation Plan

- [x] 1. Implement timer system and storage





  - Add timer state variables (startTime, elapsedTime, isRunning)
  - Create startTimer(), stopTimer(), getElapsedTime(), formatTime() functions
  - Integrate timer start on game state transition to 'playing'
  - Integrate timer stop on game completion
  - Create saveHighScore() and loadHighScore() functions using Local Storage
  - Implement isNewHighScore() comparison logic
  - Load high score on game initialization
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [ ]* 1.1 Write property test for timer monotonic increase
  - **Property 1: Timer monotonic increase**
  - **Validates: Requirements 1.2**

- [ ]* 1.2 Write property test for high score comparison
  - **Property 2: High score comparison logic**
  - **Validates: Requirements 1.4**

- [ ]* 1.3 Write property test for high score update conditions
  - **Property 3: High score update conditions**
  - **Validates: Requirements 1.5**

- [x] 2. Update credits screen with timer display





  - Modify drawCredits() to show current completion time
  - Display high score on credits screen
  - Format times in readable format (MM:SS.mmm)
  - Add visual distinction between current time and high score
  - _Requirements: 1.6_

- [x] 3. Implement particle system foundation





  - Create Particle class with constructor (x, y, vx, vy, color, lifetime, type, size, rotation)
  - Add particles array to game state
  - Implement Particle.update(deltaTime) method
  - Implement Particle.render(ctx, camera) method
  - Implement Particle.isDead() method
  - Create updateParticles(deltaTime) function
  - Create renderParticles() function
  - Integrate particle update and render into game loop
  - Add particle count limit (MAX_PARTICLES = 500)
  - _Requirements: 2.2, 2.4, 2.5_

- [ ]* 3.1 Write property test for particle initialization
  - **Property 5: Particle initialization**
  - **Validates: Requirements 2.2**

- [ ]* 3.2 Write property test for particle lifecycle management
  - **Property 6: Particle lifecycle management**
  - **Validates: Requirements 2.4, 3.5, 4.4, 5.5**

- [ ]* 3.3 Write property test for opacity fading
  - **Property 7: Opacity fading**
  - **Validates: Requirements 2.3**

- [x] 4. Implement trail particle effect





  - Create createTrailParticle(x, y) function
  - Add trail spawn logic in updatePlayer() when player is moving
  - Implement trail spawn interval (every 50ms)
  - Set trail particle properties (purple color, 500ms lifetime, fade behavior)
  - Add lastTrailSpawn timestamp tracking
  - _Requirements: 2.1, 2.3_

- [ ]* 4.1 Write property test for movement generates trail particles
  - **Property 4: Movement generates trail particles**
  - **Validates: Requirements 2.1**

- [x] 5. Implement explosion effect for incorrect collisions





  - Create createExplosionEffect(x, y) function
  - Spawn 15 particles radiating outward from collision point
  - Set explosion particle properties (red/orange colors, 800ms lifetime, outward velocity)
  - Modify character collision handler to check for correct item
  - Trigger explosion when player collides without correct item
  - _Requirements: 3.1, 3.2, 3.3, 3.4_

- [ ]* 5.1 Write property test for collision triggers item check
  - **Property 8: Collision triggers item check**
  - **Validates: Requirements 3.1**

- [ ]* 5.2 Write property test for incorrect item triggers explosion
  - **Property 9: Incorrect item triggers explosion**
  - **Validates: Requirements 3.2**

- [ ]* 5.3 Write property test for effect particle generation
  - **Property 10: Effect particle generation**
  - **Validates: Requirements 3.3, 4.2, 5.2**

- [ ]* 5.4 Write property test for explosion particle motion
  - **Property 11: Explosion particle motion**
  - **Validates: Requirements 3.4**

- [x] 6. Implement sparkle effect for successful deliveries





  - Create createSparkleEffect(x, y) function
  - Spawn 20 sparkle particles around character position
  - Set sparkle particle properties (yellow/white colors, 1200ms lifetime, twinkling behavior)
  - Implement twinkling opacity oscillation in particle update
  - Trigger sparkle effect in showDialog() when correct item delivered
  - _Requirements: 4.1, 4.3_

- [ ]* 6.1 Write property test for correct item triggers sparkle
  - **Property 12: Correct item triggers sparkle**
  - **Validates: Requirements 4.1**

- [ ]* 6.2 Write property test for sparkle particle animation
  - **Property 13: Sparkle particle animation**
  - **Validates: Requirements 4.3**
-

- [x] 7. Implement confetti effect for new high scores




  - Create createConfettiEffect() function
  - Spawn 50 confetti particles across screen width
  - Set confetti particle properties (multi-color including #790ECB, 3000ms lifetime, gravity, rotation)
  - Implement gravity and rotation in particle update for confetti type
  - Trigger confetti when new high score is achieved
  - Add confetti cleanup when particles fall below screen
  - _Requirements: 5.1, 5.3, 5.4, 5.5_

- [ ]* 7.1 Write property test for new high score triggers confetti
  - **Property 14: New high score triggers confetti**
  - **Validates: Requirements 5.1**

- [ ]* 7.2 Write property test for confetti particle physics
  - **Property 15: Confetti particle physics**
  - **Validates: Requirements 5.3, 5.4**

- [x] 8. Final checkpoint - Ensure all tests pass





  - Ensure all tests pass, ask the user if questions arise.
