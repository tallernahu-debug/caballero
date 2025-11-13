const player = document.getElementById("player");
const sword = document.getElementById("sword");
const slash = document.getElementById("slash");
const enemy = document.getElementById("enemy");
const lance = document.getElementById("lance");
let vidas=3;


// nuestra posicion inicial
let x = 100;
let y = 0;
let inAir = false;
const gravity = 2;

// con esto nos movemos
document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") x += 10;
    if (e.key === "ArrowLeft") x -= 10;
    if (e.key === " " && !inAir) jump();
    if (e.key === "f") attacksword(); // espada
    if (e.key === "d") attacklance(); //lanza

    updatePlayer();
});

// Función para actualizar posición en pantalla
function updatePlayer() {
    player.style.left = x + "px";
    player.style.bottom = y + "px";
}

// con esto saltamos
function jump() {
    inAir = true;
    let force = 18;
    let jumpInterval = setInterval(() => {
        if (force > 0) {
            y += force;
            force -= gravity;
        } else {
            clearInterval(jumpInterval);
            fall();
        }
        updatePlayer();
    }, 30);
}

function fall() {
    let fallInterval = setInterval(() => {
        if (y > 0) {
            y -= gravity;
            updatePlayer();
        } else {
            y = 0;
            inAir = false;
            clearInterval(fallInterval);
        }
    }, 30);
}

function attacklance(){
     lance.style.display ="block";
    lance.style.left = (x + 60) + "px";
    lance.style.bottom = (y +30) + "px";

    setTimeout(() => {
        checkHit();
        lance.style.display="none";
    }, 100);
}


// ataque 1 (espada)
function attacksword() {
    // Mostrar espada frente al jugador
    sword.style.display = "block";
    sword.style.left = (x + 70) + "px";
    sword.style.bottom = (y + 0) + "px";
    slash.src="";
    slash.src="corte.gif";
    
    
    // Revisar si golpea después de 100ms
    setTimeout(() => {
        checkHit();
        sword.style.display = "none";
    }, 100);
}

// Chequear colisión con enemigo
function checkHit() {
    const swordRect = sword.getBoundingClientRect();
    const enemyRect = enemy.getBoundingClientRect();
    const lanceRect = lance.getBoundingClientRect();

    if (
        swordRect.right > enemyRect.left &&
        swordRect.left < enemyRect.right &&
        swordRect.bottom > enemyRect.top &&
        swordRect.top < enemyRect.bottom
    ) {
        enemy.style.display = "none";
    }
    if (
        lanceRect.right > enemyRect.left &&
        lanceRect.left < enemyRect.right &&
        lanceRect.bottom > enemyRect.top &&
        lanceRect.top < enemyRect.bottom
    ) {
        enemy.style.display = "none";
}
}

