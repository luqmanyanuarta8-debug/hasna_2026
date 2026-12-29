const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const W = 800;
const H = 300;
const hdScale = 3;
canvas.width = W * hdScale;
canvas.height = H * hdScale;
ctx.scale(hdScale, hdScale);

const SHOW_HITBOX = false;

//Warna Laser
const LASER_COLOR = '#0cf1ff';
const LASER_TOP_OFFSET = 0;      
const LASER_BOTTOM_OFFSET = 64;  
const LASER_THICKNESS = 4;

// 1. Status Game
let gameSpeed = 5;
let score = 0;
let isGameOver = false;
let isStarted = false;
let showRules = false;
let spawnTimer = 0;
let bubbleTimer = 150;

const groundY = 255;

const DINO_SCALE = 2;
const BUILDING_SCALE = 5;

// 2. Data Dino
const dino = {
    x: 50,
    y: groundY - 60,
    width: 54,
    height: 60,
    normalHeight: 60,
    duckHeight: 48,
    vy: 0,
    gravity: 0.6,
    jumpPower: -13.5,
    isGrounded: true,
    isDucking: false 
};

// 3. Power UP
let shields = 0;
const maxShields = 3;

let score2xTimer = 0;
let thunderTimer = 0;

// 3.1. Tempat menyimpan daftar gedung yang muncul
let obstacles = [];
let bubbles = [];

// 3.2. Animasi Totem 
let totemActive = false;
let totemProgress = 0;
let totemShake = 0;
let totemParticles = [];

const kartu1 = new Image(); kartu1.src = 'kartu1.png';
const kartu2 = new Image(); kartu2.src = 'kartu2.png';
const kartu3 = new Image(); kartu3.src = 'kartu3.png';

const greetingCards = [
    {min: 0,    max: 5000, img: kartu1 },    
    {min: 5000, max: 10000, img: kartu2 },
    {min: 10000, max: Infinity, img: kartu3 },
]

// 3.3. Desain Desain
const bgImg = new Image();          bgImg.src = 'd.png';
const menuImg = new Image();        menuImg.src = 'haha.png';
const rulesImg = new Image();       rulesImg.src = 'menu1.png';
const dinoSheet = new Image();      dinoSheet.src = 'dino_sprites.png';
const buildingSheet = new Image();  buildingSheet.src = 'buildings.png';

let bgX = 0;
let animTimer = 0;

const SPRITE_DINO = {
    normal: {
        jump: { x: 8, y: 2, w: 27, h: 30 },
        run:  [ { x: 40, y: 2, w: 27, h: 30 }, { x: 72, y: 2, w: 27, h: 30 } ],
        dead: { x: 102, y: 2, w: 27, h: 30 },
        duck: [ { x: 7, y: 38, w: 49, h: 24 }, { x: 74, y: 38, w: 49, h: 24 } ]
    },
    score2xBright: {
        jump: { x: 6, y: 68, w: 27, h: 30 },
        run:  [ { x: 38, y: 68, w: 27, h: 30 }, { x: 70, y: 68, w: 27, h: 30 } ],
        dead: { x: 100, y: 68, w: 27, h: 30 },
        duck: [ { x: 5, y: 104, w: 49, h: 24 }, { x: 72, y: 104, w: 49, h: 24 } ]
    },
    score2xDark: {
        jump: { x: 4, y: 132, w: 27, h: 30 },
        run:  [ { x: 36, y: 132, w: 27, h: 30 }, { x: 68, y: 132, w: 27, h: 30 } ],
        dead: { x: 98, y: 132, w: 27, h: 30 },
        duck: [ { x: 3, y: 168, w: 49, h: 24 }, { x: 70, y: 168, w: 49, h: 24 } ]
    },
    thunder: [
        { x: 138, y: 65,  w: 62, h: 38 }, // penuh (detik 6 - 4)
        { x: 138, y: 107, w: 62, h: 38 }, // setengah (detik 4 - 2)
        { x: 138, y: 149, w: 62, h: 38 }  // hampir habis (detik 2 - 0)
    ]
};

const SPRITE_ICON = {
    shieldUI:      { x: 136, y: 4,  w: 25, h: 30 },
    score2xBubble: { x: 170, y: 4,  w: 25, h: 24 },
    shieldBubble:  { x: 135, y: 38, w: 25, h: 25 },
    thunderBubble: { x: 170, y: 39, w: 25, h: 24 }  
};

const SPRITE_BUILDING = [
    { x: 63, y: 45, w: 7,  h: 16, gameW: 7 * BUILDING_SCALE,  gameH: 16 * BUILDING_SCALE }, // 35 x 80
    { x: 74, y: 44, w: 9,  h: 17, gameW: 9 * BUILDING_SCALE,  gameH: 17 * BUILDING_SCALE }, // 45 x 85
    { x: 46, y: 46, w: 13, h: 15, gameW: 13 * BUILDING_SCALE, gameH: 15 * BUILDING_SCALE }  // 65 x 75
];

// 3.4. Audio
function makeAudio(src, loop = false, volume = 0.7) {
    const a = new Audio(src);
    a.loop = loop;
    a.volume = volume;
    return a;
}

const sfx = {
    bgmMenu:  makeAudio('0. menu.mp3', true, 0.4),
    bgm1:    makeAudio('1. papazola_100.mp3', true, 0.4),    // 0 - 1000
    bgm2:    makeAudio('2. papazola_1000.mp3', true, 0.4),    // 1001 - 5000
    bgm3:    makeAudio('3. papazola_infinity.mp3', true, 0.4),    // 5001 - infinity
    jump:    makeAudio('4. lompat.mp3', false, 0.3),  // lompat
    powerup: makeAudio('5. dapet_power_up.mp3', false, 0.8), // dapet bubble
    laser:   makeAudio('6. laser_thunder.mp3', true, 0.6),    // laser thunder
    hancur:  makeAudio('7. bangunan_explosion.mp3', false, 0.7),  // bangunan hancur
    totem:   makeAudio('8. totem.mp3', false, 0.9)    // totem / kartu muncul
};

let currentBgm = null;

function playSfx(audio) {
    audio.currentTime = 0;
    audio.play().catch(() => {});
}

function stopAudio(audio) {
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
}

function updateBgm() {
    const s = Math.floor(score);
    let target = sfx.bgm1;
    if (s >= 5000) target = sfx.bgm3;
    else if (s >= 1000) target = sfx.bgm2;

    if (target !== currentBgm) {
        stopAudio(currentBgm);
        currentBgm = target;
        currentBgm.play().catch(() => {});
    }
}

function playMenuBgm() {
    if (!showRules || isStarted || !sfx.bgmMenu.paused) return;
    sfx.bgmMenu.play().then(() => {
        if (isStarted || !showRules) {
            stopAudio(sfx.bgmMenu);
        } else {
            currentBgm = sfx.bgmMenu;
        }
    }).catch(() => {});
}

// 4. Kontrol Keyboard & Sentuh (HP)
function handleAction() {
    if (!isStarted && !showRules) {
        showRules = true;
        playMenuBgm(); // mulai musik menu pas masuk aturan power-up
    } else if (showRules) {
        showRules = false;
        isStarted = true;
        resetGame();
    } else if (isGameOver) {
        resetGame();
    } else if (dino.isGrounded && !dino.isDucking) {
        dino.vy = dino.jumpPower;
        dino.isGrounded = false;
        playSfx(sfx.jump);
    }
}

function startDuck() {
    if (isStarted && thunderTimer <= 0 && dino.isGrounded && !isGameOver) {
        dino.isDucking = true;
        dino.height = dino.duckHeight;
        dino.y = groundY - dino.height;
    }
}

function endDuck() {
    if (dino.isDucking) {
        dino.isDucking = false;
        dino.height = dino.normalHeight;
        dino.y = groundY - dino.height;
    }
}

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (e.repeat && (!isStarted || isGameOver)) return;
        handleAction();
    }
    if (e.code === 'ArrowDown') {
        startDuck();
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown') {
        endDuck();
    }
});

// Kontrol Sentuh Layar (tanpa tombol & tanpa CSS)
document.body.style.touchAction = 'none';
canvas.style.touchAction = 'none';

let menuTap = false;
let duckTouchId = null;

window.addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (!isStarted || isGameOver) {
        menuTap = true; // diproses pas jari lepas biar audio aman di browser HP
        return;
    }
    for (const t of e.changedTouches) {
        if (t.clientX < window.innerWidth / 2) {
            duckTouchId = t.identifier;
            startDuck();
        } else {
            handleAction();
        }
    }
}, { passive: false });

window.addEventListener('touchend', (e) => {
    if (menuTap) {
        menuTap = false;
        if (!isStarted || isGameOver) {
            handleAction();
            return;
        }
    }
    for (const t of e.changedTouches) {
        if (t.identifier === duckTouchId) {
            duckTouchId = null;
            endDuck();
        }
    }
});

window.addEventListener('touchcancel', (e) => {
    menuTap = false;
    for (const t of e.changedTouches) {
        if (t.identifier === duckTouchId) {
            duckTouchId = null;
            endDuck();
        }
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown' && dino.isDucking){
        dino.isDucking = false;
        dino.height = dino.normalHeight;
        dino.y = groundY - dino.height;
    }
});

// Fungsi membuat gedung baru secara acak
function spawnObstacle() {
    const kind = Math.floor(Math.random() * SPRITE_BUILDING.length);
    const data = SPRITE_BUILDING[kind];

    obstacles.push({
        x: W,
        y: groundY - data.gameH,
        width: data.gameW,
        height: data.gameH,
        kind: kind
    });
}

// Fungsi Munculin Bubble 
function spawnBubbles() {
    const types = ['score2x', 'thunder'];
    if (shields < maxShields) {
        types.push('shield');
    }

    const type = types[Math.floor(Math.random() * types.length)];
    const yPos = groundY - (Math.floor(Math.random() * 60) + 55);

    bubbles.push({
        x: W,
        y: yPos,
        width: 28,
        height: 28,
        type: type
    });
}
// Fungsi cek tabrakan (AABB Collision)
function isColliding(a, b, pad = 0) {
    return (
        a.x + pad < b.x + b.width - pad &&
        a.x + a.width - pad > b.x + pad &&
        a.y + pad < b.y + b.height - pad &&
        a.y + a.height - pad > b.y + pad
    );
}

// Fungsi ulang game
function resetGame() {
    obstacles = [];
    bubbles = [];
    score = 0;
    gameSpeed = 5;
    isGameOver = false;
    spawnTimer = 0;
    bubbleTimer = 150;
    shields = 0;
    score2xTimer = 0;
    thunderTimer = 0;
    dino.isGrounded = true;
    dino.isDucking = false;
    dino.height = dino.normalHeight;
    dino.y = groundY - dino.height;
    dino.vy = 0;
    totemActive = false;
    totemProgress = 0;
    totemShake = 0;
    totemParticles = [];
    bgX = 0;
    animTimer = 0;
    stopAudio(sfx.bgmMenu);
    stopAudio(sfx.totem);
    stopAudio(sfx.laser);
    stopAudio(currentBgm);
    currentBgm = null;
    updateBgm(); // langsung putar bgm1 pas tekan Spasi
}

// 5. Fungsi Update (Logika)
function update() {
    if (isGameOver) return;

    animTimer++;

    if (!isStarted) {
    return;
    }

    bgX -= gameSpeed * 0.5;
    if (bgX <= -W) bgX += W;

    if (score2xTimer > 0) score2xTimer--;

    
    if (score2xTimer > 0) score2xTimer--;
    if (thunderTimer > 0) {
        thunderTimer--;
        if (thunderTimer === 0) stopAudio(sfx.laser);
        if (dino.isDucking) {
            dino.isDucking = false;
            dino.height = dino.normalHeight;
            dino.y = groundY - dino.height;
        }
    }

    const multiplier = score2xTimer > 0 ? 2 : 1;
    score += 0.3 * multiplier;
    updateBgm();

    // Gravitasi Dino
    dino.vy += dino.gravity;
    dino.y += dino.vy;
    if (dino.y + dino.height >= groundY) {
        dino.y = groundY - dino.height;
        dino.vy = 0;
        dino.isGrounded = true;
    }

    // Skor & Kecepatan makin naik pelan-pelan
    gameSpeed += 0.0002;

     // Munculkan gedung tiap beberapa saat
    spawnTimer--;
    if (spawnTimer <= 0) {
        spawnObstacle();
        spawnTimer = Math.floor(Math.random() * 150) + 200; // jeda acak
    }

    bubbleTimer--;
    if (bubbleTimer <= 0) {
        spawnBubbles();
        bubbleTimer = Math.floor(Math.random() * 200) + 180;
    }

    for (let i = bubbles.length - 1; i >= 0; i--) {
        let b = bubbles[i];
        b.x -= gameSpeed;

        if (isColliding(dino, b)) {
            playSfx(sfx.powerup);
            if (b.type === 'shield') shields = maxShields;
            if (b.type === 'score2x') score2xTimer = 600;
            if (b.type === 'thunder') {
             thunderTimer = 360;
            playSfx(sfx.laser);
        }
            bubbles.splice(i, 1);
            continue;
            
        }

        if (b.x + b.width < 0) bubbles.splice(i, 1);
    }

    const laserActive = thunderTimer > 0;
    const laserTopY = Math.min(dino.y, groundY -100);
    const laserBox = {
        x: dino.x + dino.width,
        y: laserTopY,
        width: W - (dino.x + dino.width),
        height: groundY - laserTopY
    };

    // Gerakkan semua gedung ke kiri
    for (let i = obstacles.length - 1; i >= 0; i--) {
        let obs = obstacles[i];
        obs.x -= gameSpeed;

        if (laserActive && isColliding(laserBox, obs)) {
            obstacles.splice(i, 1);
            playSfx(sfx.hancur);
            continue;
        }
        // Cek apakah Dino nabrak gedung
        if (isColliding(dino, obs)) {
            if (thunderTimer > 0) {
                obstacles.splice(i, 1);
                playSfx(sfx.hancur);
                continue;
            }else if(shields > 0) {
                shields--;
                obstacles.splice(i, 1);
                playSfx(sfx.hancur);
                continue;
            } else {
                isGameOver = true;
                startTotemAnimation();
                break;
            }
        }

        // Hapus gedung yang sudah lewat layar kiri biar nggak berat
        if (obs.x + obs.width < 0) {
            obstacles.splice(i, 1);
        }
    }
}


// 6. Fungsi Draw (Menggambar)
function draw() {
    ctx.clearRect(0, 0, W, H);

    ctx.imageSmoothingEnabled =false;

    // 1. Bacground 
    if (bgImg.complete && bgImg.naturalWidth > 0) {
        ctx.drawImage(bgImg, bgX, 0, W, H);
        ctx.drawImage(bgImg, bgX + W, 0, W, H);
    }
    
   if (!isStarted) {
        ctx.save();
        ctx.imageSmoothingEnabled = true;

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';

        if (showRules) {
            // Halaman Penjelasan Power-Up
            if (rulesImg.complete && rulesImg.naturalWidth > 0) {
                ctx.drawImage(rulesImg, 0, 0, W, H);
            }

            ctx.globalAlpha = 0.6 + 0.4 * Math.sin(animTimer * 0.025);
            ctx.font = 'bold 18px "Courier New", monospace';
            ctx.lineWidth = 3;
            ctx.fillStyle = '#ffffff';
            ctx.fillText('Tekan Space untuk Mulai', W / 2, H - 20);
        } else {
            // Halaman Menu Utama
            if (menuImg.complete && menuImg.naturalWidth > 0) {
                ctx.drawImage(menuImg, 0, 0, W, H);
            }

            ctx.globalAlpha = 0.6 + 0.4 * Math.sin(animTimer * 0.025);
            ctx.font = 'bold 28px "Courier New", monospace';
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#000000';
            ctx.strokeText('Klik Space For Play', W / 2, H / 2 + 38);
            ctx.fillStyle = '#00ff33';
            ctx.fillText('Klik Space For Play', W / 2, H / 2 + 38);
        }

        ctx.restore();
        return;
    }

    // 2. Bubble Power Up
    bubbles.forEach((b) => {
        let icon = SPRITE_ICON.shieldBubble;
        if (b.type == 'score2x') icon = SPRITE_ICON.score2xBubble;
        if (b.type == 'thunder') icon = SPRITE_ICON.thunderBubble;
        
        if (dinoSheet.complete && dinoSheet.naturalWidth > 0) {
            const drawW = b.width;
            const drawH =  b.width * (icon.h / icon.w);
            const drawY = b.y + (b.height - drawH) / 2;
            ctx.drawImage(
                dinoSheet,
                icon.x, icon.y, icon.w, icon.h,
                b.x, drawY, drawW, drawH 
            );
        } else {
            ctx.fillStyle = b.type === 'shield' ? '#3498db' : b.type === 'score2x' ? '#2ecc71' : '#00d2d3';
            ctx.fillRect(b.x, b.y, b.width, b.height);
        }
    });
    
    // 3. Pilih Frame Dino
    let frame = null;
    if (isGameOver) {
        const set = score2xTimer > 0 ? SPRITE_DINO.score2xBright : SPRITE_DINO.normal;
        frame = set.dead;
    } else if (thunderTimer > 0){
        let idx = 0;
        if (thunderTimer <= 120) {
            idx = 2;
        }else if (thunderTimer <= 240) {
            idx = 1;
        }
        frame = SPRITE_DINO.thunder[idx];
    }else {
        // SKOR 2X mau habis
        let set = SPRITE_DINO.normal;
        if (score2xTimer > 0) {
            const isBlinkingDark = score2xTimer < 120 && Math.floor(animTimer / 6) % 2 === 0;
            set = isBlinkingDark ? SPRITE_DINO.score2xDark : SPRITE_DINO.score2xBright;
        }

        if (dino.isDucking) {
            frame = set.duck[Math.floor(animTimer / 7) % 2];
        } else if (!dino.isGrounded) {
            frame = set.jump;
        } else {
            frame = set.run[Math.floor(animTimer / 7) % 2];
        }
    }

    const drawW = frame ? frame.w * DINO_SCALE : dino.width;
    const drawH = frame ? frame.h * DINO_SCALE : dino.height;
    const drawY = dino.y + dino.height - drawH;

    if (thunderTimer > 0 && !isGameOver) {
        const laserStartX = dino.x + drawW - 4;
        const topY = drawY + LASER_TOP_OFFSET;
        const beamH = LASER_BOTTOM_OFFSET - LASER_TOP_OFFSET;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(laserStartX, topY, W - laserStartX, beamH);
        ctx.fillStyle = LASER_COLOR;
        ctx.fillRect(laserStartX, topY, W - laserStartX, LASER_THICKNESS);
        ctx.fillRect(laserStartX, topY + beamH - LASER_THICKNESS, W - laserStartX, LASER_THICKNESS);
    }
    // Dino Nunduk
    if (dinoSheet.complete && dinoSheet.naturalWidth > 0 && frame) {
        ctx.drawImage(
            dinoSheet,
            frame.x, frame.y, frame.w, frame.h,
            dino.x, drawY, drawW, drawH    
        );
    }

    // 5. Gambar semua Gedung
    obstacles.forEach((obs) => {
        const b = SPRITE_BUILDING[obs.kind];
        if (buildingSheet.complete && buildingSheet.naturalWidth > 0 && b) {
            ctx.drawImage(
                buildingSheet,
                b.x, b.y, b.w, b.h,
                obs.x, obs.y, obs.width, obs.height  
            );
        } else {
            ctx.fillStyle = '#c0392b'
            ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        }
    });

    // Hitbox
    if (SHOW_HITBOX) {
        ctx.strokeStyle = 'lime';
        ctx.lineWidth = 2;
        ctx.strokeRect(dino.x + 8, dino.y + 8, dino.width - 16, dino.height - 16);

        ctx.strokeStyle = 'red';
        obstacles.forEach((obs) => {
            ctx.strokeRect(obs.x + 8, obs.y + 8, obs.width - 16, obs.height - 16);
        });
    }

    // UI SHIELD
    for (let i = 0; i < shields; i++) {
        const s = SPRITE_ICON.shieldUI;
        if (dinoSheet.complete && dinoSheet.naturalWidth > 0) {
            ctx.drawImage(dinoSheet, s.x, s.y, s.w, s.h, 18 + i * 30, 14, 24, 26);
        } else {
        ctx.fillStyle = '#3498db';
        ctx.fillRect(20 + i * 28, 18, 20, 22);
    }
}

ctx.imageSmoothingEnabled = true;

    // 7. UI POWER UP
    let statusY = 62;
    ctx.font = 'bold 14px monospace';
    if (score2xTimer > 0) {
        ctx.fillStyle = '#27ae60';
        ctx.fillText(`2x SKOR: ${(score2xTimer / 60).toFixed(1)}s`, 20, statusY);
        statusY += 20;
    }
    if (thunderTimer > 0) {
        ctx.fillStyle = '#00a8a8';
        ctx.fillText(`THUNDER : ${(thunderTimer / 60).toFixed(1)}s`, 20, statusY);
        statusY += 20;
    }

    // Tampilkan Skor
    ctx.fillStyle = score2xTimer > 0 ? '#27ae60' : '#222';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`Jarak: ${Math.floor(score)}`, W - 150, 35);

    // Tulisan Game Over
    if (isGameOver) {
        updateAndDrawTotem();
}
}

// Fungsi Kartu
function getGreetingCard(distance) {
    return greetingCards.find(c => distance >= c.min && distance < c.max) || greetingCards[0];
}

function startTotemAnimation() {
    stopAudio(currentBgm);
    currentBgm = null;
    stopAudio(sfx.laser);
    playSfx(sfx.totem);
    totemActive = true;
    totemProgress = 0;
    totemShake = 18;
    totemParticles = [];

    for (let i = 0; i < 45; i++){
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 2;
        totemParticles.push({
            x: W / 2,
            y: H / 2,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1,
            size: Math.random() * 6 + 3,
            color: Math.random() > 0.4 ? '#ffe066' : '#51cf66',
            life: 1
        });
    }
}

function updateAndDrawTotem() {
    if (!totemActive) return;

    const hasShake = totemShake > 0;
    if (hasShake) {
        const sx = (Math.random() - 0.5) * totemShake;
        const sy = (Math.random() - 0.5) * totemShake;
        ctx.save();
        ctx.translate(sx,sy);
        totemShake *= 0.9;
        if (totemShake < 0.1) totemShake = 0;
    }

    ctx.fillStyle ='rgba(0, 0, 0, 0.55)';
    ctx.fillRect(-20, -20, W + 40, H + 40);

    totemParticles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.015;
        if (p.life > 0) {
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, p.size, p.size);
        }
    });
    ctx.globalAlpha = 1;

    if (totemProgress < 1) {
        totemProgress += 0.035;
        if (totemProgress > 1) totemProgress = 1;
    }
    const ease = 1 - Math.pow(1 - totemProgress, 3);   
    const cardY = H + 120 - (H / 2 + 120) * ease;
    const scale = 0.2 + 0.8 * ease;
    const angle = (1 - ease) * Math.PI * 2;

    const card = getGreetingCard(Math.floor(score));

    ctx.save();
    ctx.translate(W / 2, cardY);
    ctx.rotate(angle);
    ctx.scale(scale, scale);

    const w = 355;
    const h = 200;

    if (card.img.complete && card.img.naturalWidth > 0) {
        ctx.drawImage(card.img, -w / 2, -h /2, w, h);
    } else {
        ctx.fillStyle = '#fff9db';
        ctx.strokeStyle = '#f59f00';
        ctx.lineWidth = 5;
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.strokeRect(-w / 2, -h / 2, w, h);
    }

    // Posisi titik tengah kotak SKOR di kartu (kiri bawah)
    const scoreX = -79;
    const scoreY = 41;
    const maxScoreWidth = 130; // batas lebar biar angka ribuan nggak keluar kotak

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle'; // wajib biar y=41 tepat di tengah huruf

    // Efek bayangan tipis supaya teks putih tetap jelas di atas rumput/tanah
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 42px "Blanka", monospace';
    ctx.fillText(`${Math.floor(score)}`, scoreX, scoreY, maxScoreWidth);
    ctx.restore();

    if (totemProgress >= 1) {
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px "Courier New", monospace';
        ctx.fillText('[ Tekan Space untuk main lagi ]', 0, h / 2 + 22);
    }
    ctx.restore();
    if (hasShake) ctx.restore();
}

// 7. Game Loop 
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

gameLoop();
