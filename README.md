# Door Bot

A kid-friendly 2D puzzle game. A robot shoots a blue door and a red door onto walls, floors and ceilings, and walks in one to come out of the other.

The whole game is `index.html`. Open it in a browser to play.

## Modes

The start menu offers **1 Player** (one robot shoots both doors, 14 rooms) and **2 Players** (two robots, 8 rooms). In 2 Players, player 1 owns the blue door and player 2 owns the red door, and both robots must reach the exit.

With two controllers, each player uses one. With one controller, the keyboard is player 1 and the controller is player 2.

## Controls

| Action | Controller | Keyboard (player 1) | Keyboard (player 2) | Phone (held sideways) |
| --- | --- | --- | --- | --- |
| Move | Left stick or d-pad | Arrow keys | J and L | Left and right arrows |
| Aim | Right stick, any direction | Up and down arrows, with left or right for a diagonal | I and K | Up and down arrows |
| Jump | A | Space | U | Jump |
| Blue door | Left trigger, left bumper or X | Z | O (their own door) | Blue button |
| Red door | Right trigger, right bumper or B | X | O (their own door) | Red button |
| Pick up or drop a box | Y | C | P | Box |
| Start the room over | Start | R | R | Round arrow |
| Back to the menu | Back | Esc | Esc | |

In 2 Players, any door button shoots that player's own door.

Press M, or the Music button, to turn the music on or off. A browser only starts sound after a click or a key press, so a controller alone can't start it. The `[` and `]` keys skip back and forward a room.

## Test

`node test/play-rooms.js` plays each room without a browser.
