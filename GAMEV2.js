
// puras constantes q aburrido 
const viewport = document.getElementById('viewport');
const world = document.getElementById('world');
const playerEl = document.getElementById('player');
const sword = document.getElementById('sword');
const lance = document.getElementById('lance');
const vidasTexto = document.getElementById('vidas');
const mensaje = document.getElementById('mensaje');
const worldWidth = 8000; // el tamaño del mundo(pagina xd)
const worldHeight = window.innerHeight;
const jumpSound = new Audio("jump.mp3");
jumpSound.preload = "auto";

const dashSound = new Audio("dash.mp3");
dashSound.preload = "auto";


window.addEventListener("load", () => {
  const bgMusic = new Audio("soundtrack.mp3");
  bgMusic.loop = true;
  bgMusic.volume = 0.5;
  bgMusic.preload = "auto";

  bgMusic.play()
    .then(() => console.log("si hay musica"))
    .catch(err => console.error("no hay musicia", err));
});


function generarFondos() {
  const imagenes = ["fondosakura2.png", "fondosakura1.png",
                   "fondosakura3.png"];
  const anchoImagen = 1000;  
  const anchoMundo = 8000;  // el ancho del world
  const cantidad = Math.ceil(anchoMundo / anchoImagen);

  for (let i = 0; i < cantidad; i++) {
    const img = document.createElement("img");
    img.src = imagenes[i % imagenes.length]; 
    img.style.position = "absolute";
    img.style.left = `${i * anchoImagen}px`;
    img.style.top = "0";
    img.style.height = "100%";
    img.style.width = `${anchoImagen}px`;
    img.style.objectFit = "cover";
    img.draggable = false;

    world.appendChild(img);
  }
}
generarFondos();


let keys = {};
window.addEventListener('keydown', (e)=>{ keys[e.key] = true; });
window.addEventListener('keyup', (e)=>{ keys[e.key] = false; });

// todas las variables del jugador xdnt 
const player = {
  x: 100,
  y: 30,
  w: parseInt(getComputedStyle(playerEl).width),
  h: parseInt(getComputedStyle(playerEl).height),
  vx: 0,
  vy: 0,
  speed: 6,
  maxSpeed: 10,
  jumpPower: 20,
  jumpsMax: 2,
  jumpsLeft: 2,
  onGround: false,
  facing: 'right',
  canBeHit: true,
  vidas: 5,
  attacking: false,

  // tiempo de ataque
  attackTimer: 0,
  attackDuration: 120,
  attackCooldown: 0,
  attackType: null,

  // temporizadores
  hurtTimer: 0,
  hurtDuration: 600,        // tiempo que dura la animación de recibir daño
  doubleJumpTimer: 0,
  doubleJumpDuration: 750,  // tiempo que dura la animación del doble salto

  // el mero dash
  dashing: false,
  dashTimer: 0,
  dashDuration: 160, 
  dashCooldown: 0,
  dashCooldownMax: 700,
  dashPower: 22,
  dashInvuln: 0
};

// caida 
const gravity = 0.9;
const friction = 0.85;

// pisos y enemigos 
let plataformas = []; 
let enemigos = [];  

// creamos mas plataformas 
function createPlatform(x, y, w){
  const d = document.createElement('div');
  d.className = 'plataforma';
  d.style.left = x + 'px';
  d.style.bottom = y + 'px';
  d.style.width = w + 'px';
  world.appendChild(d);
  plataformas.push({x, y, w, h:20, el:d});
}

// ponemos las plataformas 
(function seedPlatforms(){
  document.querySelectorAll('.plataforma').forEach((el)=>{
    const left = parseFloat(el.style.left) || 0;
    const bottom = parseFloat(el.style.bottom) || 0;
    const width = parseFloat(el.style.width) || 200;
    plataformas.push({x:left, y:bottom, w:width, h:20, el});
  });

  createPlatform(0,0,8000);

  // todas las plataformas
  createPlatform(500,120,180);
  createPlatform(800,220,220);
  createPlatform(1200,80,300);
  createPlatform(1600,320,240);
  createPlatform(2000,120,200);
  createPlatform(2400,260,300);
  createPlatform(2800,70,200);
  createPlatform(3200,200,300);
  createPlatform(3600,350,200);
  createPlatform(4100,80,400);
  createPlatform(4700,260,250);
  createPlatform(5200,120,300);
  createPlatform(5700,350,300);
  createPlatform(6300,180,350);
  createPlatform(6900,360,300);
  createPlatform(7400,80,700);
})();

// ASKDJAKSD frabrica de enemigos
function spawnEnemy(x, y, opts = {}){
  const base = {
    x, y,
    w: opts.size === 'big' ? 140 : 80,
    h: opts.size === 'big' ? 150 : 90,
    vida: opts.vida || 3,
    velocidad: opts.velocidad || 1.5,
    dano: opts.dano || 1,
    dir: opts.dir || -1,
    size: opts.size || 'normal',
    color: opts.color || 'blue',
    element: null,
    vx: 0,
    vy: 0,
    aiTimer: 0,
    lastDir: opts.dir || -1 // para animaciones
  };
  const el = document.createElement('div');
  el.classList.add('enemy');
  const img = document.createElement("img");
  // sprite de enemigovichs
  img.src = base.dir === 1 ? "enemigoQuietoDerecha.gif" : "enemigoQuietoIzquierda.gif";
  img.style.width = "100%";
  img.style.height = "100%";
  img.style.objectFit = "contain";
  img.style.background = "none";
  img.draggable = false;
  el.appendChild(img);
  if (base.size === 'big') el.classList.add('big');
  if (opts.color === 'red') el.classList.add('rojo');
  el.style.left = base.x + 'px';
  el.style.bottom = base.y + 'px';
  world.appendChild(el);
  base.element = el;
  enemigos.push(base);
  return base;
}


// spawneamos enemigos en las cordenadas x(lugar) e y(altura)
(function seedEnemies(){
  spawnEnemy(600, 0, {});
  spawnEnemy(950, 350, {});
  spawnEnemy(1000, 0, {vida:5, velocidad:2, dano:2, color:'red'});
  spawnEnemy(450,200, {dir:1});
  spawnEnemy(1800,120, {});
  spawnEnemy(2600,260, {});
  spawnEnemy(3400,200, {});
  spawnEnemy(5200,120, {size:'big', vida:8, velocidad:1.2, dano:3});
})();

//colisiones
function rectFrom(obj){
  return {
    left: obj.x,
    right: obj.x + (obj.w || 80),
    bottom: obj.y,
    top: obj.y + (obj.h || 90)
  };
}

function aabbIntersect(a, b){
  return !(a.left > b.right || a.right < b.left || a.top < b.bottom || a.bottom > b.top);
}

//el juego se repite y se repite y se repite y se repite y se repite y se repite y se repite y se repite y se repite y se repite y se repite
let lastTime = performance.now();
let running = true;

function gameLoop(now){
  if (!running) return;
  const dt = Math.min((now - lastTime) / 16.666, 4);
  lastTime = now;

  handleInput();
  physicsStep(dt);
  enemiesStep(dt);
  cameraStep();
  updateDOM();
  requestAnimationFrame(gameLoop);
  updateBackground(camera);
  
}

window.addEventListener("load", () => {
  const bgMusic = new Audio("musica.mp3");
  bgMusic.loop = true;
  bgMusic.volume = 0.5;

  const playMusic = () => {
    bgMusic.play().catch(() => {});
    window.removeEventListener("click", playMusic);
    window.removeEventListener("touchstart", playMusic);
  };


  bgMusic.play().catch(() => {});

  window.addEventListener("click", playMusic);
  window.addEventListener("touchstart", playMusic);
});


//puro imput (mover saltar pegar etc)
function handleInput(){
  if (keys['ArrowRight']){
    player.vx = Math.min(player.vx + 0.6, player.maxSpeed);
    player.facing = 'right';
  } else if (keys['ArrowLeft']){
    player.vx = Math.max(player.vx - 0.6, -player.maxSpeed);
    player.facing = 'left';
  } else {

    //friccion xd
    player.vx *= friction;
    if (Math.abs(player.vx) < 0.1) player.vx = 0;
  }

  // salto
    if ((keys[' '] || keys['Spacebar'] || keys['Space']) && !keys._jumpHeld){
    keys._jumpHeld = true;
    const s = jumpSound.cloneNode();
    s.play();

    if (player.jumpsLeft > 0){
      player.vy = player.jumpPower;
      player.jumpsLeft -= 1;
      player.onGround = false;

      if (player.jumpsLeft === 0){
        // es el segundo salto: activar animación de doble salto
        player.doubleJumpTimer = player.doubleJumpDuration;
        setPlayerState('doublejump');
      } else {
        // primer salto normal
        setPlayerState('jump');
      }
    }
  }


  if (!(keys[' '] || keys['Spacebar'] || keys['Space'])) keys._jumpHeld = false;

  // ataque con la f o F (por si activo las mayusculas sin querer asasdk
  if ((keys['x'] || keys['X']) && player.attackCooldown <= 0){
    doSwordAttack();
  }
  //la lanza ni la uso, me olvido q existe xdd
  if ((keys['g'] || keys['G']) && player.attackCooldown <= 0){
    doLanceAttack();
  }

  // DASSSHHOOVICH CON SHIFTTTTT HEEELLL YEAAAAH
  if ((keys['z'] || keys['Z'] || keys['ShiftRight']) && player.dashCooldown <= 0 && !player.dashing){
    startDash();
  }
}

//pura fisica aburrida
function physicsStep(dt){
  const msStep = dt * 16.666;
    if (player.attackCooldown > 0) player.attackCooldown -= msStep;
    if (player.attackTimer > 0) player.attackTimer -= msStep;
    if (player.dashTimer > 0) player.dashTimer -= msStep;
    if (player.dashCooldown > 0) player.dashCooldown -= msStep;
    if (player.dashInvuln > 0) player.dashInvuln -= msStep;
    if (player.hurtTimer > 0) player.hurtTimer -= msStep;
    if (player.doubleJumpTimer > 0) player.doubleJumpTimer -= msStep;


  // gravedad
  player.vy -= gravity * dt;

  // direccion del dashovichhh
  if (player.dashing){
    const dir = player.facing === 'right' ? 1 : -1;
    player.vx = dir * player.dashPower;
    player.dashInvuln = Math.max(0, player.dashInvuln);
  } else {
    if (Math.abs(player.vx) > player.maxSpeed) player.vx = Math.sign(player.vx) * player.maxSpeed;
  }
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // limite del mundo
  if (player.x < 0) { player.x = 0; player.vx = 0; }
  if (player.x > worldWidth - player.w) { player.x = worldWidth - player.w; player.vx = 0; }

  // el piso xd
  if (player.y <= 0){
    player.y = 0;
    player.vy = 0;
    player.onGround = true;
    player.jumpsLeft = player.jumpsMax;
    // para chocarnos si hacemos dash a la pared xdd
  } else {
    player.onGround = false;
  }

  // pared de plataformas
  plataformas.forEach(p => {
    const platTop = p.y + p.h;
    // usamos la ubi nuestra para las paredes (poner un limite)
    const playerLeft = player.x + player.w * 0.05;
    const playerRight = player.x + player.w * 0.95;
    const overlapX = playerRight > p.x && playerLeft < p.x + p.w;
    const nextY = player.y + player.vy * dt;
    if (player.vy <= 0 && overlapX && player.y >= platTop - 1 && nextY <= platTop + 1){
      player.y = platTop;
      player.vy = 0;
      player.onGround = true;
      player.jumpsLeft = player.jumpsMax;
    }
  });

  // animaciones
  if (player.attackTimer > 0) {
    setPlayerState('attack');
  } else if (player.hurtTimer > 0) {
    setPlayerState('hurt');
  } else if (player.doubleJumpTimer > 0) {
    setPlayerState('doublejump');
  } else if (!player.onGround) {
    if (player.vy > 1) setPlayerState('jump');
    else setPlayerState('fall');
  } else {
    if (Math.abs(player.vx) > 0.6) setPlayerState('walk');
    else setPlayerState('idle');
  }


  // fin del dash
  if (player.dashTimer <= 0 && player.dashing){
    player.dashing = false;
    player.dashInvuln = 0;
    player.dashCooldown = player.dashCooldownMax;
  }
  if (player.attackCooldown < 0) player.attackCooldown = 0;
  if (player.dashCooldown < 0) player.dashCooldown = 0;
}

// IA enemiga
function enemiesStep(dt){
  spawnBasedOnProgress();

  const pRect = { 
    left: player.x, 
    right: player.x + player.w, 
    bottom: player.y, 
    top: player.y + player.h 
  };

  const updateRange = 1200;
  const viewportLeft = player.x - 400;
  const viewportRight = player.x + 800;

  enemigos.forEach((e) => {
    if (!e.element) return;

    const distToPlayer = Math.abs(e.x - player.x);
    const isNearPlayer = distToPlayer < updateRange;

    if (!isNearPlayer) {
      if (e.x < viewportLeft - 200 || e.x > viewportRight + 200) {
        return;
      }
      
      e.element.style.left = e.x + 'px';
      e.element.style.bottom = e.y + 'px';
      
      updateEnemySprite(e);
      return;
    }

    // gravedad
    e.vy -= gravity * dt;
    e.y += e.vy * dt;

    // plataforma de enemigos
    const centerX = e.x + e.w / 2;
    const platformUnder = plataformas.find(
      p => centerX >= p.x && centerX <= p.x + p.w && Math.abs(e.y - p.y) < 12
    );
    if (platformUnder) {
      e.y = platformUnder.y;
      e.vy = 0;
    } else if (e.y < 0) {
      e.y = 0;
      e.vy = 0;
    }

    const dist = Math.abs(player.x - e.x);
    const sameHeight = Math.abs(player.y - e.y) < 120;

    if (dist < 360 && sameHeight) {
      // persecucion
      e.dir = player.x > e.x ? 1 : -1;
      e.vx = e.velocidad * 1.6 * e.dir; 
      e.x += e.vx * dt;
    } else {
      // patrullaje
      const plat = plataformas.find(p =>
        e.x + e.w / 2 >= p.x && e.x + e.w / 2 <= p.x + p.w
      );
      if (plat) {
        const leftEdge = plat.x;
        const rightEdge = plat.x + plat.w;
        const nextCenter = e.x + e.velocidad * e.dir * dt + e.w / 2;
        if (nextCenter < leftEdge + 8) e.dir = 1;
        else if (nextCenter > rightEdge - 8) e.dir = -1;
      } else {
        if (Math.random() < 0.01) e.dir *= -1;
      }
      e.vx = e.velocidad * e.dir;
      e.x += e.vx * dt;
    }

    // limites del mundo
    if (e.x < 0) { e.x = 0; e.dir = 1; e.vx = e.velocidad; }
    if (e.x > worldWidth - e.w) { e.x = worldWidth - e.w; e.dir = -1; e.vx = -e.velocidad; }

    // chequear colisiones/animaciones
    e.element.style.left = e.x + 'px';
    e.element.style.bottom = e.y + 'px';

    // Colisión con jugador
    if (dist < 200) {
      const eRect = { left: e.x, right: e.x + e.w, bottom: e.y, top: e.y + e.h };
      if (aabbIntersect(eRect, pRect)) {
        if (player.dashInvuln <= 0) hurtPlayer(e.dano || 1);
      }
    }

  
    updateEnemySprite(e);
  });

  // limpiar muertos
  enemigos = enemigos.filter(e => e.element);
}



function updateEnemySprite(e) {
  if (!e.element) return;
  const img = e.element.querySelector("img");
  if (!img) return;


  if (e.hurtTimer && e.hurtTimer > 0) {
    img.src = e.dir === 1 ? "enemigoGolpeDerecha.png" : "enemigoGolpeIzquierda.png";
    return;
  }

    if (Math.abs(e.vx) > 0.2) {
    const target = e.dir === 1 ? "caminarderecha.gif" : "caminarizquierda.gif";
    if (!img.src.endsWith(target)) img.src = target;
  } else {
    
    const target = e.dir === 1 ? "enemigoQuietoDerecha.gif" : "enemigoQuietoIzquierda.gif";
    if (!img.src.endsWith(target)) img.src = target;
  }

  
  img.style.width = "100%";
  img.style.height = "100%";
  img.style.objectFit = "contain";
  img.style.background = "none";
  img.draggable = false;
}

// camara q nos sigue
let camera = 0; // Cachear posicion de camara
let viewportW = viewport.clientWidth;

function cameraStep(){
  const targetScreenX = viewportW * 0.35;
  let camX = player.x - targetScreenX;
  camX = Math.max(0, Math.min(camX, worldWidth - viewportW));
  
  
  if (Math.abs(camera - camX) > 0.5) {
    camera = camX;
    world.style.transform = `translateX(${-camX}px)`;
  }
}

function updateBackground(camera){
  const bg = document.querySelector(".bg-repeat");
  if (!bg) return;

  const speed = 0.3;              
  const offset = -(camera * speed);
  bg.style.backgroundPositionX = offset + "px";
}

//cambiar la interfaz 
function updateDOM(){
  playerEl.style.left = player.x + 'px';
  playerEl.style.bottom = player.y + 'px';

  // actualizar vidas
  vidasTexto.textContent = ' vidas : ' + player.vidas;

  // coldown de ataque
  if (player.attackTimer > 0){
    if (player.attackType === 'sword') {
      positionSword();
    } else if (player.attackType === 'lance'){
      positionLance();
    }
    // ver si le pegamos
    if (player.attackType) checkHitByWeapon(player.attackType);
  } else {
    // termina el ataque = escondo la espada xdd
    if (player.attackType){
      hideWeapon(sword);
      hideWeapon(lance);
      player.attackType = null;
      player.attacking = false;
    }
  }
}

//estado del frame (salto, quieto salto todo eso fua)
function setPlayerState(state){
  playerEl.classList.remove("idle","walk","jump","fall","attack","hurt", "doublejump");
  playerEl.classList.add(state);
  updatePlayerSprite(state);
}

// animaciones
function updatePlayerSprite(state){
  let img = playerEl.querySelector("img");
  let base;

  if(state === "idle"){
    img.src = player.facing === "right"
      ? "caballeroQuietoDerecha.gif" //pa la derecha
      : "caballeroQuietoIzquierda.gif"; //pa la izquierda
  }
  else if(state === "walk"){
    img.src = player.facing === "right"
      ? "caballeroCaminandoDerecha.gif"
      : "caballeroCaminandoIzquierda.gif";
  }
  else if(state === "jump"){
    // usamos el sprite quieto correspondiente a la direccion
    img.src = player.facing === "right"
      ? "caballeroSaltoDerecha.gif"
      : "caballeroSaltoIzquierda.gif";
  }
  else if(state === "fall"){
  img.src = player.facing === "right"
  ? "caballeroCaerDerecha.gif"
  : "caballeroCaerIzquierda.gif";
  }

  else if(state === "doublejump"){
  const base = player.facing === "right"
    ? "dobleSaltoDerecha.gif"
    : "dobleSaltoIzquierda.gif";
  replacePlayerImgWith(base);
}
else if(state === "hurt"){
  const base = player.facing === "right"
    ? "caballeroGolpeDerecha.gif"
    : "caballeroGolpeIzquierda.gif";
  replacePlayerImgWith(base);
}

}

function replacePlayerImgWith(src){
  const container = playerEl; 
  const oldImg = container.querySelector('img');

  const newImg = new Image();
  newImg.onload = () => {
    
    if (oldImg) {
      newImg.className = oldImg.className || '';
      newImg.style.cssText = oldImg.style.cssText || '';
      newImg.width  = oldImg.width  || newImg.width;
      newImg.height = oldImg.height || newImg.height;
    }
    if (oldImg && oldImg.parentNode) oldImg.parentNode.replaceChild(newImg, oldImg);
  };
  
  newImg.src = src;
  return newImg;
}



// combate (pegar y blabla bla), mas q nd direcciones de golpe
function doSwordAttack(){
  player.attacking = true;
  player.attackCooldown = 250;
  player.attackTimer = player.attackDuration;
  player.attackType = 'sword';

  // direcciones de golpe , arriba
  if (keys['ArrowUp'] || keys['w']) {
    player.swordDir = 'up';
  } 
  else if (keys['ArrowDown'] || keys['s']) {
    player.swordDir = 'down';
  }
  else {
    player.swordDir = player.facing === 'right' ? 'right' : 'left';
  }

  showWeapon('sword');
  positionSword();
}

//la lanza q me re olvide ajskdajsdkajd
function doLanceAttack(){
  player.attacking = true;
  player.attackCooldown = 420;
  player.attackTimer = player.attackDuration + 80;
  player.attackType = 'lance';
  showWeapon('lance');
  positionLance();
}

function showWeapon(name){
  if (name === 'sword'){
    sword.style.display = 'block';
    sword.style.width = '80px';
    sword.style.height = '80px';
  } else {
    lance.style.display = 'block';
    lance.style.width = '120px';
    lance.style.height = '16px';
  }
}

function hideWeapon(el){
  el.style.display = 'none';
}

// posicion de armas
function positionSword(){
  const size = 80;
  sword.style.width = size + "px";
  sword.style.height = size + "px";
  switch(player.swordDir){
    
    // ataque pa rriba
    case 'up':
      sword.style.left   = (player.x + player.w * 0.25) + "px";
      sword.style.bottom = (player.y + player.h - 4) + "px";
      sword.style.transform = "rotate(-90deg)";
      break;

    // ataque pa bajooo
    case 'down':
      sword.style.left   = (player.x + player.w * 0.25) + "px";
      sword.style.bottom = (player.y - 90) + "px";
      sword.style.transform = "rotate(90deg)";
      break;

    // ataque pa la derechaaa
    case 'right':
      sword.style.left   = (player.x + player.w - 10) + "px";
      sword.style.bottom = (player.y + 10) + "px";
      sword.style.transform = "rotate(0deg)";
      break;

    // dale re obvio xd
    case 'left':
      sword.style.left   = (player.x - size + 10) + "px";
      sword.style.bottom = (player.y + 10) + "px";
      sword.style.transform = "rotate(180deg)";
      break;
  }
}

//lanza
function positionLance(){
  const largo = 120;
  const ancho = 16;
  lance.style.width = largo + 'px';
  lance.style.height = ancho + 'px';
  if (player.facing === 'right'){
    lance.style.left = (player.x + 80) + 'px';
    lance.style.bottom = (player.y + 35) + 'px';
    lance.style.transform = 'rotate(0deg)';
  } else {
    lance.style.left = (player.x - 100) + 'px';
    lance.style.bottom = (player.y + 35) + 'px';
    lance.style.transform = 'rotate(180deg)';
  }
}
// Cachear las dimensiones del arma para evitar recalcular
let weaponRect = { left: 0, right: 0, bottom: 0, top: 0 };

const hitSound = new Audio("enemyHurt.mp3"); // poné tu ruta real
hitSound.preload = "auto";

function playHitSound(){
  const s = hitSound.cloneNode(); // permite golpes rápidos sin cortar sonido
  s.play();
}


function checkHitByWeapon(type){
  if (type === 'sword' && sword.style.display !== 'block') return;
  if (type === 'lance' && lance.style.display !== 'block') return;

  let rect;
  if (type === 'sword') {
    const size = 80;
    switch(player.swordDir){
      case 'up':
        rect = {
          left: player.x + player.w * 0.25,
          right: player.x + player.w * 0.25 + size,
          bottom: player.y + player.h - 4,
          top: player.y + player.h - 4 + size
        };
        break;
      case 'down':
        rect = {
          left: player.x + player.w * 0.25,
          right: player.x + player.w * 0.25 + size,
          bottom: player.y - 90,
          top: player.y - 90 + size
        };
        break;
      case 'right':
        rect = {
          left: player.x + player.w - 10,
          right: player.x + player.w - 10 + size,
          bottom: player.y + 10,
          top: player.y + 10 + size
        };
        break;
      case 'left':
        rect = {
          left: player.x - size + 10,
          right: player.x - size + 10 + size,
          bottom: player.y + 10,
          top: player.y + 10 + size
        };
        break;
    }
  } else {
    // lanza
    const largo = 120;
    const ancho = 16;
    if (player.facing === 'right'){
      rect = {
        left: player.x + 80,
        right: player.x + 80 + largo,
        bottom: player.y + 35,
        top: player.y + 35 + ancho
      };
    } else {
      rect = {
        left: player.x - 100,
        right: player.x - 100 + largo,
        bottom: player.y + 35,
        top: player.y + 35 + ancho
      };
    }
  }

  const checkRange = 300;
  enemigos.forEach((enemigo)=>{
    if (!enemigo.element) return;
    
    if (Math.abs(enemigo.x - player.x) > checkRange) return;
    
    const er = { 
      left: enemigo.x, 
      right: enemigo.x + enemigo.w, 
      bottom: enemigo.y, 
      top: enemigo.y + enemigo.h 
    };
    
    if (!(rect.left > er.right || rect.right < er.left || rect.top < er.bottom || rect.bottom > er.top)){
      playHitSound();
      // hacerle daño a los cabrones

      enemigo.vida -= (type === 'sword' ? 1 : 2);
      enemigo.element.style.filter = 'brightness(0.4)';
      setTimeout(()=> { if(enemigo.element) enemigo.element.style.filter = ''; }, 180);
      // empujarlos un poquito al pegarles
      enemigo.x += (player.facing === 'right' ? 40 : -22);
      
      if (enemigo.vida <= 0){
        if (enemigo.element) enemigo.element.remove();
        enemigo.element = null;
      }
    }
  });
}

// cuando me pegan
function hurtPlayer(daño){
  if (player.dashInvuln > 0) return;
  if (!player.canBeHit) return;
  player.canBeHit = false;

  player.vidas -= daño;
  if (player.vidas < 0) player.vidas = 0;

  // activar timer de efecto de golpe y estado
  player.hurtTimer = player.hurtDuration;
  setPlayerState('hurt');

  // permitir recibir daño otra vez cuando termine el pequeño periodo
  setTimeout(()=> {
    player.canBeHit = true;
  }, player.hurtDuration);

  if (player.vidas <= 0){
    gameOver();
  }
}


//programamos el dashovichhh
function startDash(){
  // pequeña invulnerabilidad
  player.dashing = true;
  player.dashTimer = player.dashDuration;
  player.dashInvuln = player.dashDuration; 
  player.dashCooldown = player.dashCooldownMax; 
  // boost del dash
  const dir = player.facing === 'right' ? 1 : -1;
  player.vx = dir * player.dashPower;
  
  player.vy *= 0.4;
  const s = dashSound.cloneNode();
  s.play();

}

// spawn dinamico de enemigos dependiendo la distancia
let lastSpawnX = 0;
function spawnBasedOnProgress(){
  const progress = player.x;
  if (progress - lastSpawnX > 800 && Math.random() < 0.75){
    const spawnX = Math.min(progress + 1000 + Math.random()*400, worldWidth - 200);
    const spawnY = 0;
    if (progress > 5000 || Math.random() < 0.25){
      spawnEnemy(spawnX, spawnY, {size:'big', vida:6 + Math.floor(progress/2000), velocidad:1 + Math.random(), dano:2 + Math.floor(progress/4000)});
    } else {
      spawnEnemy(spawnX, spawnY, {vida:3, velocidad:1 + Math.random()*0.8});
    }
    lastSpawnX = progress;
  }
}

// perder xd
function gameOver(){
  running = false;
  mensaje.style.display = 'block';
  keys = {};
}

// loopeamos el juego (q inicie dah)
requestAnimationFrame(gameLoop);


window.addEventListener('resize', ()=> {
  });

// boton para reiniciar al perder (letra r)
window.addEventListener('keydown', (e) => {
  if (e.key === 'r' && !running){
    window.location.reload();
  }
});

const bg = document.getElementById("background");
const bgTiles = Array.from(bg.querySelectorAll(".bg-tile"));

  bg.style.transform = `translateX(${-cameraX}px)`;

  bgTiles.forEach(tile => {
    const rect = tile.getBoundingClientRect();

    if (rect.right < 0) {
      bg.appendChild(tile); 
    }
  });




