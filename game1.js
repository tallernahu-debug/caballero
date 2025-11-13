let player = document.getElementById("player");
let sword = document.getElementById("sword");
let slash = document.getElementById("slash");
let enemy = document.getElementById("enemy");
let lance = document.getElementById("lance");
let x = 100;
let y = 0;
let inAir = false;
let gravity = 2; 

   
    function loop(){
        document.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") x += 10;
        if (e.key === "ArrowLeft") x -= 10;
        if (e.key === " " && !inAir) jump();
        if (e.key === "f") attacksword(); // espada
        if (e.key === "d") attacklance(); //lanza  
        });
    
        updatePlayer();
        colisión();
    }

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

function colisión(){
    const playerRect = player.getBoundingClientRect();
    const enemyRect = enemy.getBoundingClientRect();

    if(
        playerRect.right > enemyRect.left &&
        playerRect.left < enemyRect.right &&
        playerRect.bottom > enemyRect.top &&
        playerRect.top < enemyRect.bottom
    ){
        player.style.background = "none";
    }

}


loop()























startgame();

