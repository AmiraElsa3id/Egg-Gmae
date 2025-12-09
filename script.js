const canvas = document.getElementById("gameCanvas");

class Egg {
    static imgSrc = "./images/egg.png";
    static brokenImgSrc = "./images/Uovo_sorridente.png";
    
    constructor() {
        this.x = Math.random() * (window.innerWidth - 50);
        this.y = -50;
        this.width = Math.random() * 30 + 40;
        this.height = this.width * 1.2;
        this.speed = Math.random() * 3 + 4;
        this.isBroken = false;
        this.isCollected = false; 
        
        this.ele = document.createElement("img");
        this.ele.src = Egg.imgSrc;
        this.ele.style.position = "absolute";
        this.ele.style.left = this.x + "px";
        this.ele.style.top = this.y + "px";
        this.ele.style.width = this.width + "px";
        this.ele.style.height = this.height + "px";
        this.ele.style.zIndex = "10";
        this.egg=this.#creatEgg();
        canvas.appendChild(this.ele);
    }
    #creatEgg(){
         this.ele = document.createElement("img");
        this.ele.src = Egg.imgSrc;
        this.ele.style.position = "absolute";
        this.ele.style.left = this.x + "px";
        this.ele.style.top = this.y + "px";
        this.ele.style.width = this.width + "px";
        this.ele.style.height = this.height + "px";
        this.ele.style.zIndex = "10";
        return this.ele;
    }
    
    update() {
        if (!this.isBroken && !this.isCollected) {
            this.y += this.speed;
            this.ele.style.top = this.y + "px";
        }
    }
    
    isOffScreen() {
        const groundLevel = window.innerHeight - 150;
        return this.y >= groundLevel;
    }
    
   
    checkCollision(basket) {
        return (
            this.x + this.width > basket.x &&
            this.x < basket.x + basket.width &&
            this.y + this.height > basket.y &&
            this.y < basket.y + basket.height
        );
    }
    
    breakEgg() {
        if (this.isBroken) return;
        
        this.isBroken = true;
        this.ele.src = Egg.brokenImgSrc;
        this.speed = 0;
    }
    
    remove() {
        if (this.ele && this.ele.parentNode) {
            this.ele.parentNode.removeChild(this.ele);
        }
    }
}

class Basket {
    constructor() {
        this.width = 120;
        this.height = 100;
        this.x = (window.innerWidth / 2) - (this.width / 2);
        this.y = window.innerHeight - 150;
        this.basketSrc = "images/basket.png";
        this.speed = 25;
        this.basket=this.#creatBasket();
       
        canvas.appendChild(this.basket);
    }
    #creatBasket(){
         this.ele = document.createElement("img");
        this.ele.src = this.basketSrc;
        this.ele.style.position = "absolute";
        this.ele.style.left = this.x + "px";
        this.ele.style.top = this.y + "px";
        this.ele.style.width = this.width + "px";
        this.ele.style.height = this.height + "px";
        this.ele.style.zIndex = "100";
        return this.ele;
    }
    
    moveLeft() {
        this.x = Math.max(0, this.x - this.speed);
        this.ele.style.left = this.x + "px";
    }
    
    moveRight() {
        this.x = Math.min(window.innerWidth - this.width, this.x + this.speed);
        this.ele.style.left = this.x + "px";
    }
}

class Game {
    static score = 0;
    
    constructor() {
        this.basket = new Basket();
        this.eggs = [];
        this.isRunning = false;
        this.spawnInterval = null;
        this.updateInterval = null;
        this.eggsToRemove = new Set();
        
        this.setupControls();
        this.setupButtons();
    }
    
    setupControls() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                this.basket.moveLeft();
            } else if (e.key === 'ArrowRight') {
                this.basket.moveRight();
            }
        });
    }
    
    setupButtons() {
        const startBtn = document.getElementById('startBtn');
        const stopBtn = document.getElementById('stopBtn');
        
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                this.startGame();
            });
        }
        
        if (stopBtn) {
            stopBtn.addEventListener('click', () => {
                this.endGame();
            });
        }
    }
    
    startGame() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        Game.score = 0;
        this.eggsToRemove.clear();
        this.updateScoreDisplay();
        
        this.eggs.forEach(egg => egg.remove());
        this.eggs = [];
        
        this.spawnInterval = setInterval(() => {
            if (this.isRunning) {
                this.eggs.push(new Egg());
            }
        }, 1500);
        
        this.updateInterval = setInterval(() => {
            this.update();
        }, 1000 / 60);
    }
    
    update() {
        if (!this.isRunning) return;
        
        for (let i = this.eggs.length - 1; i >= 0; i--) {
            const egg = this.eggs[i];
            
            if (this.eggsToRemove.has(egg)) {
                continue;
            }
            
            egg.update();
            
            if (!egg.isBroken && !egg.isCollected && egg.checkCollision(this.basket)) {
                egg.isCollected = true; 
                Game.score += 10;
                this.updateScoreDisplay();
                egg.remove();
                this.eggs.splice(i, 1);
                continue;
            }
            
            if (!egg.isBroken && !egg.isCollected && egg.isOffScreen()) {
                egg.breakEgg();
                this.eggsToRemove.add(egg);
                
                setTimeout(() => {
                    egg.remove();
                    const currentIndex = this.eggs.indexOf(egg);
                    if (currentIndex > -1) {
                        this.eggs.splice(currentIndex, 1);
                    }
                    this.eggsToRemove.delete(egg);
                }, 1000);
            }
        }
    }
    
    updateScoreDisplay() {
        const scoreElement = document.getElementById('score');
        if (scoreElement) {
            scoreElement.textContent = 'Score: ' + Game.score;
        }
    }
    
    endGame() {
        this.isRunning = false;
        clearInterval(this.spawnInterval);
        clearInterval(this.updateInterval);
        
        this.eggs.forEach(egg => egg.remove());
        this.eggs = [];
        this.eggsToRemove.clear();
    }
}

const game = new Game();