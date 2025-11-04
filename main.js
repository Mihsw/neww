      const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        
        const car = {
            x: 400,
            y: 300,
            width: 40,
            height: 60,
            speed: 0,
            rotation: 0,
            acceleration: 0.2,
            maxSpeed: 5,
            friction: 0.98
        };

        const keys = {
            ArrowUp: false,
            ArrowDown: false,
            ArrowLeft: false,
            ArrowRight: false
        };

        document.addEventListener('keydown', (e) => {
            if (keys.hasOwnProperty(e.key)) {
                keys[e.key] = true;
            }
        });

        document.addEventListener('keyup', (e) => {
            if (keys.hasOwnProperty(e.key)) {
                keys[e.key] = false;
            }
        });

        function update() {
            // Handle car movement
            if (keys.ArrowUp) {
                car.speed += car.acceleration;
            }
            if (keys.ArrowDown) {
                car.speed -= car.acceleration;
            }
            
            // Limit speed
            car.speed = Math.max(Math.min(car.speed, car.maxSpeed), -car.maxSpeed/2);
            
            // Apply friction
            car.speed *= car.friction;
            
            // Handle rotation
            if (keys.ArrowLeft) {
                car.rotation -= 0.05;
            }
            if (keys.ArrowRight) {
                car.rotation += 0.05;
            }
            
            // Update position
            car.x += Math.sin(car.rotation) * car.speed;
            car.y -= Math.cos(car.rotation) * car.speed;
            
            // Keep car on screen
            car.x = Math.max(0, Math.min(car.x, canvas.width));
            car.y = Math.max(0, Math.min(car.y, canvas.height));
        }

        function draw() {
            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw car
            ctx.save();
            ctx.translate(car.x, car.y);
            ctx.rotate(car.rotation);
            ctx.fillStyle = 'red';
            ctx.fillRect(-car.width/2, -car.height/2, car.width, car.height);
            ctx.restore();
        }

        function gameLoop() {
            update();
            draw();
            requestAnimationFrame(gameLoop);
        }

        gameLoop();