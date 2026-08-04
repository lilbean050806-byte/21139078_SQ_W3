// ============================================================
// Week 3 Example 1 (Upgraded): Classes and Fighter Objects
// ============================================================
// This upgrade builds on the original blob-fighter example by
// adding the mechanics that turn "two blobs that can move" into
// an actual (tiny) fighting game:
//
//   - Attacking (punch), with cooldown and range
//   - Health, damage, and blocking that reduces damage
//   - Knockback and a short hit-stun when you get hit
//   - Health bars in the HUD
//   - Round win detection + a "Press R to restart" reset flow
//
// Everything from the original class structure is kept intact —
// we're extending Fighter, not rewriting it, so it should still
// feel familiar if you've read Example 1 before.
// ============================================================

// ------------------------------------------------------------
// THE FIGHTER CLASS
// ------------------------------------------------------------
class Fighter {
  constructor(x, y, colour, controls, facing) {
    // Position
    this.x = x;
    this.y = y;

    // Physics
    this.vx = 0;
    this.speed = 0.5;
    this.maxSpeed = 4;
    this.friction = 0.8;

    // Size
    this.r = 28; // blob radius

    // Appearance
    this.colour = colour;

    // Which way this fighter starts facing (1 = right, -1 = left)
    // Used so the punch reaches out in the right direction.
    this.facing = facing;

    // Controls: { left, right, block, attack }
    this.controls = controls;

    // Blob animation
    this.blobT = random(100);

    // ------------------------------
    // NEW: Combat state
    // ------------------------------
    this.maxHealth = 100;
    this.health = this.maxHealth;

    this.isBlocking = false;

    // Attack timing
    this.attackCooldown = 0;     // frames until we can attack again
    this.attackCooldownMax = 28; // ~half a second at 60fps
    this.attackActiveTimer = 0;  // counts down while the hit-box is "live"
    this.attackActiveFrames = 8; // how many frames the punch can connect
    this.attackRange = 60;       // reach of the punch, from fighter centre
    this.attackDamage = 10;

    // Hit-stun: while > 0, this fighter can't move or attack —
    // it's what makes getting hit actually feel like getting hit.
    this.hitStun = 0;
    this.hitStunMax = 14;

    // Track who this fighter is punching, so we don't hit the
    // same enemy twice with a single swing.
    this.hasHitThisSwing = false;
  }

  // ----------------------------------------------------------
  // update()
  // "enemy" is the other fighter — passed in so this fighter can
  // check attack range and figure out which way to face them.
  // ----------------------------------------------------------
  update(enemy) {
    // Face whichever side the enemy is on. This is cosmetic-ish
    // but also decides which direction a punch reaches toward.
    this.facing = enemy.x >= this.x ? 1 : -1;

    if (this.hitStun > 0) {
      // While stunned, skip input entirely — you can't act.
      this.hitStun--;
    } else {
      this.handleInput();
    }

    this.applyPhysics();
    this.updateAttackTimers();
    this.checkAttackHit(enemy);
  }

  // ----------------------------------------------------------
  // handleInput()
  // ----------------------------------------------------------
  handleInput() {
    if (keyIsDown(this.controls.left)) {
      this.vx -= this.speed;
    }
    if (keyIsDown(this.controls.right)) {
      this.vx += this.speed;
    }

    this.vx = constrain(this.vx, -this.maxSpeed, this.maxSpeed);

    if (!keyIsDown(this.controls.left) && !keyIsDown(this.controls.right)) {
      this.vx *= this.friction;
    }

    // Can't block and attack in the same instant — blocking wins,
    // since a defensive choice shouldn't accidentally throw a punch.
    this.isBlocking = keyIsDown(this.controls.block);

    if (!this.isBlocking && keyIsDown(this.controls.attack)) {
      this.tryAttack();
    }
  }

  // ----------------------------------------------------------
  // tryAttack()
  // Starts a punch if the cooldown has finished.
  // ----------------------------------------------------------
  tryAttack() {
    if (this.attackCooldown <= 0) {
      this.attackActiveTimer = this.attackActiveFrames;
      this.attackCooldown = this.attackCooldownMax;
      this.hasHitThisSwing = false;
    }
  }

  // ----------------------------------------------------------
  // updateAttackTimers()
  // Counts the attack cooldown and active-hitbox windows down
  // every frame, regardless of input.
  // ----------------------------------------------------------
  updateAttackTimers() {
    if (this.attackCooldown > 0) this.attackCooldown--;
    if (this.attackActiveTimer > 0) this.attackActiveTimer--;
  }

  // ----------------------------------------------------------
  // checkAttackHit(enemy)
  // While this fighter's punch is "active", checks whether the
  // enemy is within range and, if so, damages them once per swing.
  // ----------------------------------------------------------
  checkAttackHit(enemy) {
    if (this.attackActiveTimer <= 0 || this.hasHitThisSwing) return;

    let d = dist(this.x, this.y, enemy.x, enemy.y);
    let inRange = d < this.attackRange;

    // Only counts as a hit if the enemy is actually in front of us,
    // not behind — otherwise punches would connect through your back.
    let punchingTowardEnemy =
      (this.facing === 1 && enemy.x >= this.x) ||
      (this.facing === -1 && enemy.x <= this.x);

    if (inRange && punchingTowardEnemy) {
      enemy.takeHit(this.attackDamage, this.facing);
      this.hasHitThisSwing = true;
    }
  }

  // ----------------------------------------------------------
  // takeHit(damage, attackerFacing)
  // Called on the fighter who got punched.
  // Blocking cuts damage significantly and skips knockback.
  // ----------------------------------------------------------
  takeHit(damage, attackerFacing) {
    if (this.isBlocking) {
      damage = damage * 0.2; // blocked hits still chip a little
    } else {
      // Knockback: push away from the attacker's direction.
      this.vx += attackerFacing * 6;
      this.hitStun = this.hitStunMax;
    }

    this.health = max(0, this.health - damage);
  }

  // ----------------------------------------------------------
  // applyPhysics()
  // ----------------------------------------------------------
  applyPhysics() {
    this.x += this.vx;
    this.x = constrain(this.x, this.r, width - this.r);

    // Extra friction while stunned so knockback settles quickly
    // instead of sliding the fighter off across the whole arena.
    if (this.hitStun > 0) {
      this.vx *= 0.9;
    }
  }

  // ----------------------------------------------------------
  // draw()
  // ----------------------------------------------------------
  draw() {
    push();

    // Flash red briefly while stunned, so a hit reads clearly.
    let flashing = this.hitStun > 0 && frameCount % 6 < 3;

    // Shield ring when blocking
    if (this.isBlocking) {
      noFill();
      stroke(255, 255, 255, 160);
      strokeWeight(3);
      ellipse(this.x, this.y, (this.r + 16) * 2, (this.r + 16) * 2);
    }

    // Punch indicator — a quick arc in front of the fighter while
    // the attack hitbox is live, so the swing is visible on screen.
    if (this.attackActiveTimer > 0) {
      noStroke();
      fill(255, 255, 255, 120);
      let arcX = this.x + this.facing * (this.r + 20);
      ellipse(arcX, this.y, 26, 26);
    }

    // Blob body
    fill(flashing ? color(255, 60, 60) : this.colour);
    noStroke();

    beginShape();
    let numPoints = 48;
    for (let i = 0; i < numPoints; i++) {
      let angle = (TWO_PI / numPoints) * i;
      let noiseVal = noise(
        cos(angle) * 0.8 + this.blobT,
        sin(angle) * 0.8 + this.blobT,
      );
      let r = this.r + map(noiseVal, 0, 1, -7, 7);
      vertex(this.x + cos(angle) * r, this.y + sin(angle) * r);
    }
    endShape(CLOSE);

    // Eyes
    fill(10);
    ellipse(this.x - 9, this.y - 7, 8, 8);
    ellipse(this.x + 9, this.y - 7, 8, 8);

    pop();

    this.blobT += 0.015;
  }

  // ----------------------------------------------------------
  // isKO()
  // ----------------------------------------------------------
  isKO() {
    return this.health <= 0;
  }

  // ----------------------------------------------------------
  // reset(x)
  // Puts the fighter back to starting condition for a new round.
  // ----------------------------------------------------------
  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.health = this.maxHealth;
    this.hitStun = 0;
    this.attackCooldown = 0;
    this.attackActiveTimer = 0;
    this.isBlocking = false;
  }
}

// ============================================================
// GLOBAL STATE
// ============================================================
let fighter1;
let fighter2;
let groundY;

// Round state: "fighting" | "roundOver"
let roundState = "fighting";
let winner = null; // "P1" | "P2" | null

// Key code reference:
// 65=A, 68=D, 71=G, 72=H (Player 1: move, block, attack)
// LEFT_ARROW=37, RIGHT_ARROW=39, 76=L, 75=K (Player 2)

function setup() {
  createCanvas(800, 450);
  groundY = height - 80;

  fighter1 = new Fighter(
    200,
    groundY - 28,
    color(0, 200, 180), // teal
    { left: 65, right: 68, block: 71, attack: 72 }, // A D G H
    1,
  );

  fighter2 = new Fighter(
    600,
    groundY - 28,
    color(255, 150, 30), // orange
    { left: LEFT_ARROW, right: RIGHT_ARROW, block: 76, attack: 75 }, // L K
    -1,
  );
}

function draw() {
  background(10);
  drawArena();

  if (roundState === "fighting") {
    fighter1.update(fighter2);
    fighter2.update(fighter1);

    if (fighter1.isKO() || fighter2.isKO()) {
      roundState = "roundOver";
      winner = fighter1.isKO() ? "P2" : "P1";
    }
  }

  fighter1.draw();
  fighter2.draw();

  drawHUD();

  if (roundState === "roundOver") {
    drawRoundOverOverlay();
  }
}

// ------------------------------------------------------------
// drawArena()
// ------------------------------------------------------------
function drawArena() {
  fill(40);
  noStroke();
  rect(0, groundY, width, height - groundY);

  stroke(80);
  strokeWeight(1);
  line(0, groundY, width, groundY);
}

// ------------------------------------------------------------
// drawHUD()
// Controls reminder + health bars for both fighters.
// ------------------------------------------------------------
function drawHUD() {
  // Controls reminder
  noStroke();
  fill(160);
  textSize(12);
  textAlign(LEFT);
  text("P1: A/D move   G block   H attack", 16, 24);
  textAlign(RIGHT);
  text("P2: Arrows move   L block   K attack", width - 16, 24);

  // Health bars
  drawHealthBar(16, 40, 220, fighter1, false);
  drawHealthBar(width - 16 - 220, 40, 220, fighter2, true);
}

// ------------------------------------------------------------
// drawHealthBar(x, y, w, fighter, rightAligned)
// Draws a background track + a coloured fill proportional to
// the fighter's remaining health.
// ------------------------------------------------------------
function drawHealthBar(x, y, w, fighter, rightAligned) {
  let h = 14;
  let pct = fighter.health / fighter.maxHealth;

  noStroke();
  fill(50);
  rect(x, y, w, h, 4);

  fill(pct > 0.3 ? color(60, 220, 100) : color(230, 60, 60));
  let fillW = w * pct;
  if (rightAligned) {
    rect(x + w - fillW, y, fillW, h, 4);
  } else {
    rect(x, y, fillW, h, 4);
  }

  stroke(200);
  noFill();
  strokeWeight(1);
  rect(x, y, w, h, 4);
}

// ------------------------------------------------------------
// drawRoundOverOverlay()
// ------------------------------------------------------------
function drawRoundOverOverlay() {
  noStroke();
  fill(0, 0, 0, 150);
  rect(0, 0, width, height);

  fill(255);
  textAlign(CENTER, CENTER);
  textSize(36);
  text(`${winner} WINS!`, width / 2, height / 2 - 20);

  textSize(16);
  fill(220);
  text("Press R to play again", width / 2, height / 2 + 20);
}

// ------------------------------------------------------------
// keyPressed()
// Handles the round restart, outside the normal per-frame
// keyIsDown() movement/attack checks.
// ------------------------------------------------------------
function keyPressed() {
  if (roundState === "roundOver" && (key === "r" || key === "R")) {
    fighter1.reset(200, groundY - 28);
    fighter2.reset(600, groundY - 28);
    roundState = "fighting";
    winner = null;
  }
}