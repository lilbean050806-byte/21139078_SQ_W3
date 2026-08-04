# Week 3 Example 1 (Upgraded): Classes and Fighter Objects

## What This Example Demonstrates

> **Note for students:** This section is included in example files only to help you study. Do not include it in your Side Quest submissions.

This upgraded version keeps the original `Fighter` class structure and adds the combat systems needed to make it play like an actual fighting game.

**Carried over from the original:**

- **Class** — a blueprint that defines what an object has (properties) and what it can do (methods); defined once, used to create many instances
- **`constructor()`** — runs once when a new instance is created with `new Fighter(...)`
- **`this`** — refers to the specific instance calling the method, so each fighter keeps its own independent data
- **Methods** — functions defined inside a class, called on each instance separately
- **Instances** — `fighter1` and `fighter2` are two separate objects from the same class

**New in this upgrade:**

- **Attacking** — `tryAttack()` starts a punch if `attackCooldown` has finished. The punch has an `attackActiveTimer` window during which it can actually land, mimicking a real hit-box.
- **`checkAttackHit(enemy)`** — measures distance to the enemy with `dist()` and confirms the fighter is facing them before applying damage, so punches can't land through your own back.
- **`takeHit(damage, attackerFacing)`** — applies damage, and if the fighter *isn't* blocking, adds knockback (`vx`) and starts `hitStun`, a short window where that fighter can't move or attack.
- **Blocking now matters mechanically** — held `block` reduces incoming damage by 80% instead of just being a visual ring.
- **Health bars** — `drawHealthBar()` renders a proportional fill based on `health / maxHealth` for each fighter.
- **Round state machine** — a simple `roundState` variable (`"fighting"` / `"roundOver"`) drives whether input is processed and whether the win overlay is shown.
- **`reset(x, y)`** — restores a fighter to full health and starting position, used when the round restarts.

## Setup and Interaction Instructions

To run the sketch locally, open `index.html` in Google Chrome using Live Server.

**Player 1 Controls:**

- Move: A / D
- Block: G
- Attack: H

**Player 2 Controls:**

- Move: Arrow Keys
- Block: L
- Attack: K

**Restarting a round:** once a fighter's health reaches zero, press **R** to reset both fighters and start again.

**Opening the Chrome Console**

- **Windows:** Press `F12` or `Ctrl + Shift + J`, then click the **Console** tab
- **Mac:** Press `Cmd + Option + J`

The console will show any errors in your sketch.

## Assets

No external assets used. All visuals are generated with p5.js.

## References

N/A