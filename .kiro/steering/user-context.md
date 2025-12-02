---
inclusion: always
---

# User Game Preferences - Mixed Up Mother Goose

## Game Type
- Mixed Up Mother Goose style adventure game
- Top-down movement (no gravity)
- Camera follows Kiro character

## Technical Stack
- Vanilla JavaScript
- HTML5 Canvas
- Browser-based

## Game Design
- 5 nursery rhyme characters, each in their own screen/environment
- Items scattered across the world that need to be returned to correct characters
- Dialog appears when correct item is delivered, showing full nursery rhyme
- Game ends with credits when all items are correctly returned
- Kiro-logo.png used as player character sprite

## Features
- North, South, East, West movement with balanced speed
- Simple collision detection
- Inventory display for collected items
- Game states: 'start', 'playing', 'gameOver', 'credits'
- Audio effects for pickups and success moments (to be added)

## Development Approach
- Start with simplest playable version
- Test after each major feature
- Iterate based on user feedback
