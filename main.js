      const canvas = document.getElementById('gameCanvas');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);
const ctx = canvas.getContext('2d');

        const track = {
            get centerX() { return window.innerWidth / 2; },
            get centerY() { return window.innerHeight / 2; },
            get radius() { return Math.min(window.innerWidth, window.innerHeight) * 0.4; },
            get width() { return Math.min(window.innerWidth, window.innerHeight) * 0.1; }
        };

        function getTrackPoint(angle) {
            return {
                x: track.centerX + Math.cos(angle) * track.radius,
                y: track.centerY + Math.sin(angle) * track.radius
            };
        }

        class AICar {
            constructor(startAngle, color) {
                const startPoint = getTrackPoint(startAngle);
                this.x = startPoint.x;
                this.y = startPoint.y;
                this.width = 25;
                this.height = 40;
                this.speed = 5;
                this.rotation = startAngle + Math.PI / 2;
                this.angle = startAngle;
                this.color = color;
                this.targetSpeed = 5 + Math.random() * 2;
            }

            update() {
                this.angle += this.speed * 0.001;
                if (this.angle > Math.PI * 2) this.angle -= Math.PI * 2;

                const targetPoint = getTrackPoint(this.angle);
                
                const dx = targetPoint.x - this.x;
                const dy = targetPoint.y - this.y;
                const targetAngle = Math.atan2(dy, dx);

                let angleDiff = targetAngle - this.rotation;
                if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
                if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
                this.rotation += angleDiff * 0.1;

                this.speed += (this.targetSpeed - this.speed) * 0.1;
                if (Math.random() < 0.01) {
                    this.targetSpeed = 5 + Math.random() * 2;
                }
                this.x += Math.cos(this.rotation) * this.speed;
                this.y += Math.sin(this.rotation) * this.speed;
            }

            draw(ctx) {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.rotation);
                ctx.fillStyle = this.color;
                ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
                ctx.fillStyle = 'yellow';
                ctx.fillRect(this.width/2 - 5, -this.height/2, 5, 5);
                ctx.fillRect(this.width/2 - 5, this.height/2 - 5, 5, 5);
                ctx.restore();
            }
        }

        const aiCars = [
            new AICar(Math.PI / 3, 'blue'),
            new AICar(4 * Math.PI / 3, 'green')
        ];

        const car = {
            x: window.innerWidth / 2,
            y: window.innerHeight / 2 - track.radius,
            width: 25,
            height: 40,
            speed: 0,
            rotation: Math.PI,
            acceleration: 0.3,
            maxSpeed: 8,
            friction: 0.98,
            color: '#ff0000'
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

        const colorPicker = document.getElementById('carColor');
        colorPicker.addEventListener('input', (e) => {
            car.color = e.target.value;
        });
        colorPicker.addEventListener('change', (e) => {
            car.color = e.target.value;
        });

        function isCarOnTrack(x, y) {
            const distanceFromCenter = Math.sqrt(
                Math.pow(x - track.centerX, 2) + 
                Math.pow(y - track.centerY, 2)
            );
            return Math.abs(distanceFromCenter - track.radius) < track.width / 2;
        }

        function update() {
            if (keys.ArrowUp) {
                car.speed += car.acceleration;
            }
            if (keys.ArrowDown) {
                car.speed -= car.acceleration;
            }
            
            car.speed = Math.max(Math.min(car.speed, car.maxSpeed), -car.maxSpeed/2);
            car.speed *= car.friction;
            
            if (keys.ArrowLeft) {
                car.rotation -= 0.05;
            }
            if (keys.ArrowRight) {
                car.rotation += 0.05;
            }
            
            const newX = car.x + Math.sin(car.rotation) * car.speed;
            const newY = car.y - Math.cos(car.rotation) * car.speed;
            
            if (isCarOnTrack(newX, newY)) {
                car.x = newX;
                car.y = newY;
            } else {
                car.speed = 0;
            }
            aiCars.forEach(aiCar => aiCar.update());
        }

        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            ctx.beginPath();
            ctx.arc(track.centerX, track.centerY, track.radius + track.width/2, 0, Math.PI * 2);
            ctx.fillStyle = '#333';
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(track.centerX, track.centerY, track.radius - track.width/2, 0, Math.PI * 2);
            ctx.fillStyle = '#2c2c2c';
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(track.centerX, track.centerY, track.radius, 0, Math.PI * 2);
            ctx.strokeStyle = 'white';
            ctx.setLineDash([5, 15]);
            ctx.stroke();
            ctx.setLineDash([]);
            
            ctx.save();
            ctx.translate(car.x, car.y);
            ctx.rotate(car.rotation);
            ctx.fillStyle = car.color;
            ctx.fillRect(-car.width/2, -car.height/2, car.width, car.height);
            
            ctx.fillStyle = 'yellow';
            ctx.fillRect(0, -car.height/2, 10, 5);
            
            ctx.restore();
            
            aiCars.forEach(aiCar => aiCar.draw(ctx));
            ctx.fillStyle = 'white';
            ctx.font = '14px Arial';
            ctx.fillText(`Your Speed: ${car.speed.toFixed(2)}`, 10, 20);
            ctx.fillText(`Rotation: ${(car.rotation * 180 / Math.PI).toFixed(2)}°`, 10, 40);
            ctx.fillText(`Position: (${car.x.toFixed(0)}, ${car.y.toFixed(0)})`, 10, 60);
        }

        function gameLoop() {
            update();
            draw();
            requestAnimationFrame(gameLoop);
        }

        gameLoop();