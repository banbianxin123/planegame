// 游戏主逻辑
document.addEventListener('DOMContentLoaded', () => {
    // 获取元素
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    const startScreen = document.getElementById('start-screen');
    const startBtn = document.getElementById('start-btn');
    const gameOverScreen = document.getElementById('game-over');
    const reviveModal = document.getElementById('revive-modal');
    const reviveBtn = document.getElementById('revive-btn');
    const giveUpBtn = document.getElementById('give-up-btn');
    const leftBtn = document.getElementById('left-btn');
    const rightBtn = document.getElementById('right-btn');

    // 设置画布尺寸（手机比例）
    function resizeCanvas() {
        const container = document.querySelector('.game-container');
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // 游戏变量
    let gameRunning = false;
    let gameLoop;
    let score = 0;
    let enemySpawnRate = 60;

    // 玩家飞机
    const player = {
        x: canvas.width / 2,
        y: canvas.height - 80,
        width: 50,
        height: 60,
        speed: 8,
        isAlive: true
    };

    // 敌人数组
    let enemies = [];
    const enemySpeed = 3;
    const enemyWidth = 40;
    const enemyHeight = 40;
    let enemySpawnTimer = 0;

    // 初始化玩家飞机
    function initPlayer() {
        player.x = canvas.width / 2;
        player.y = canvas.height - 80;
        player.isAlive = true;
    }

    // 生成敌人
    function spawnEnemy() {
        const x = Math.random() * (canvas.width - enemyWidth);
        enemies.push({
            x: x,
            y: -enemyHeight,
            width: enemyWidth,
            height: enemyHeight
        });
    }

    // 绘制玩家
    function drawPlayer() {
        if (!player.isAlive) return;
        
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(
            player.x - player.width / 2,
            player.y - player.height / 2,
            player.width,
            player.height
        );
        
        // 绘制飞机细节
        ctx.fillStyle = '#00cc00';
        ctx.fillRect(
            player.x - player.width / 4,
            player.y - player.height / 2 - 10,
            player.width / 2,
            10
        );
    }

    // 绘制敌人
    function drawEnemies() {
        enemies.forEach(enemy => {
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
            
            // 敌人细节
            ctx.fillStyle = '#cc0000';
            ctx.fillRect(enemy.x + 5, enemy.y + 5, enemy.width - 10, enemy.height - 10);
        });
    }

    // 更新敌人位置
    function updateEnemies() {
        for (let i = enemies.length - 1; i >= 0; i--) {
            enemies[i].y += enemySpeed;
            
            // 移除超出屏幕的敌人
            if (enemies[i].y > canvas.height) {
                enemies.splice(i, 1);
                score += 10; // 避开敌人加分
            }
        }
        
        // 生成新敌人
        enemySpawnTimer++;
        if (enemySpawnTimer >= enemySpawnRate) {
            spawnEnemy();
            enemySpawnTimer = 0;
            // 逐渐提高难度（限制最小速率）
            if (enemySpawnRate > 20) {
                enemySpawnRate--;
            }
        }
    }

    // 检测碰撞
    function checkCollisions() {
        if (!player.isAlive) return;
        
        for (let i = 0; i < enemies.length; i++) {
            const enemy = enemies[i];
            const playerLeft = player.x - player.width / 2;
            const playerRight = player.x + player.width / 2;
            const playerTop = player.y - player.height / 2;
            const playerBottom = player.y + player.height / 2;
            
            // 精确碰撞检测
            if (
                playerRight > enemy.x &&
                playerLeft < enemy.x + enemy.width &&
                playerBottom > enemy.y &&
                playerTop < enemy.y + enemy.height
            ) {
                // 碰撞发生，玩家死亡
                player.isAlive = false;
                showReviveModal();
                return true;
            }
        }
        return false;
    }

    // 绘制分数
    function drawScore() {
        ctx.fillStyle = '#fff';
        ctx.font = '24px Arial';
        ctx.fillText(`分数: ${score}`, 20, 40);
    }

    // 游戏主循环
    function gameUpdate() {
        if (!gameRunning) return;
        
        // 清空画布
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制星空背景
        drawStars();
        
        // 更新和绘制游戏元素
        if (player.isAlive) {
            updateEnemies();
            checkCollisions();
        }
        
        drawPlayer();
        drawEnemies();
        drawScore();
        
        gameLoop = requestAnimationFrame(gameUpdate);
    }

    // 绘制星空背景
    function drawStars() {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 随机绘制星星
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            const size = Math.random() * 2;
            
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // 显示复活弹窗
    function showReviveModal() {
        cancelAnimationFrame(gameLoop);
        reviveModal.classList.remove('hidden');
    }

    // 隐藏复活弹窗
    function hideReviveModal() {
        reviveModal.classList.add('hidden');
    }

    // 开始游戏
    function startGame() {
        startScreen.classList.add('hidden');
        gameOverScreen.classList.add('hidden');
        hideReviveModal();
        
        // 重置游戏状态
        score = 0;
        enemies = [];
        enemySpawnTimer = 0;
        enemySpawnRate = 60;
        initPlayer();
        
        gameRunning = true;
        gameUpdate();
    }

    // 结束游戏（修复：立即显示游戏结束）
    function endGame() {
        gameRunning = false;
        cancelAnimationFrame(gameLoop);
        hideReviveModal(); // 先隐藏复活弹窗
        gameOverScreen.classList.remove('hidden'); // 再显示游戏结束
    }

    // 复活玩家
    function revivePlayer() {
        hideReviveModal();
        initPlayer();
        gameUpdate();
    }

    // 事件监听
    startBtn.addEventListener('click', startGame);
    reviveBtn.addEventListener('click', revivePlayer);
    giveUpBtn.addEventListener('click', endGame); // 直接调用endGame

    // 左右移动控制
    let isLeftPressed = false;
    let isRightPressed = false;

    // 移动逻辑
    function handleMovement() {
        if (!player.isAlive || !gameRunning) return;
        
        if (isLeftPressed) {
            player.x = Math.max(player.width / 2, player.x - player.speed);
        }
        if (isRightPressed) {
            player.x = Math.min(canvas.width - player.width / 2, player.x + player.speed);
        }
    }

    // 启动移动定时器
    setInterval(handleMovement, 30);

    // 按钮事件
    leftBtn.addEventListener('mousedown', () => {
        isLeftPressed = true;
    });
    leftBtn.addEventListener('mouseup', () => {
        isLeftPressed = false;
    });
    leftBtn.addEventListener('mouseleave', () => {
        isLeftPressed = false;
    });

    rightBtn.addEventListener('mousedown', () => {
        isRightPressed = true;
    });
    rightBtn.addEventListener('mouseup', () => {
        isRightPressed = false;
    });
    rightBtn.addEventListener('mouseleave', () => {
        isRightPressed = false;
    });

    // 触摸支持
    leftBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        isLeftPressed = true;
    });
    leftBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        isLeftPressed = false;
    });

    rightBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        isRightPressed = true;
    });
    rightBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        isRightPressed = false;
    });
});