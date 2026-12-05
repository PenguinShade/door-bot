# Door Bot

A kid-friendly 2D puzzle game. A robot shoots a blue door and a red door onto walls, floors and ceilings, and walks in one to come out of the other.

The whole game is `index.html`. Open it in a browser to play.

## Controls

| Action | Controller | Keyboard | Phone (held sideways) |
| --- | --- | --- | --- |
| Move | Left stick or d-pad | Arrow keys | Left and right arrows |
| Aim | Right stick, any direction (or hold the left stick up or down) | Up and down arrows | Up and down arrows |
| Jump | A | Space | Jump |
| Blue door | Left trigger or X | Z | Blue button |
| Red door | Right trigger or B | X | Red button |
| Pick up or drop a box | Y | C | Box |
| Start the room over | Start | R | Round arrow |

Press M, or the Music button, to turn the music on or off. A browser only starts sound after a click or a key press, so a controller alone can't start it.

## Test

`node test/play-rooms.js` plays each room without a browser.
