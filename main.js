      const canvas = document.getElementById('gameCanvas');

// Make canvas fullscreen
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

// Initial resize
resizeCanvas();

// Add event listener for window resize
window.addEventListener('resize', resizeCanvas);
const ctx = canvas.getContext('2d');

const track = {
            get centerX() { return window.innerWidth / 2; },
            get centerY() { return window.innerHeight / 2; },
            get radius() { return Math.min(window.innerWidth, window.innerHeight) * 0.4; },
            get width() { return Math.min(window.innerWidth, window.innerHeight) * 0.1; }
        };

        // Function to get point on track at given angle
        function getTrackPoint(angle) {
            return {
                x: track.centerX + Math.cos(angle) * track.radius,
                y: track.centerY + Math.sin(angle) * track.radius
            };
        }

        // AI car class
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
                this.targetSpeed = 5 + Math.random() * 2; // Random speed variation
            }

            update() {
                // Update angle around track
                this.angle += this.speed * 0.001;
                if (this.angle > Math.PI * 2) this.angle -= Math.PI * 2;

                // Get target point slightly ahead
                const targetPoint = getTrackPoint(this.angle);
                
                // Calculate angle to target
                const dx = targetPoint.x - this.x;
                const dy = targetPoint.y - this.y;
                const targetAngle = Math.atan2(dy, dx);

                // Smoothly rotate towards target
                let angleDiff = targetAngle - this.rotation;
                if (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
                if (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
                this.rotation += angleDiff * 0.1;

                // Add some randomization to speed
                this.speed += (this.targetSpeed - this.speed) * 0.1;
                if (Math.random() < 0.01) {
                    this.targetSpeed = 5 + Math.random() * 2;
                }

                // Move car
                this.x += Math.cos(this.rotation) * this.speed;
                this.y += Math.sin(this.rotation) * this.speed;
            }

            draw(ctx) {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.rotation);
                ctx.fillStyle = this.color;
                ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
                // Add headlights
                ctx.fillStyle = 'yellow';
                ctx.fillRect(this.width/2 - 5, -this.height/2, 5, 5);
                ctx.fillRect(this.width/2 - 5, this.height/2 - 5, 5, 5);
                ctx.restore();
            }
        }

        // Create AI cars
        const aiCars = [
            new AICar(Math.PI / 3, 'blue'),    // First AI car starts at 60 degrees
            new AICar(4 * Math.PI / 3, 'green') // Second AI car starts at 240 degrees
        ];

        const car = {
            x: window.innerWidth / 2,
            y: window.innerHeight / 2 - track.radius, // Start at the top of the track
            width: 25,  // Half of previous width
            height: 40, // Half of previous height
            speed: 0,
            rotation: Math.PI, // Start facing down
            acceleration: 0.3,
            maxSpeed: 8,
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

        function isCarOnTrack(x, y) {
            const distanceFromCenter = Math.sqrt(
                Math.pow(x - track.centerX, 2) + 
                Math.pow(y - track.centerY, 2)
            );
            return Math.abs(distanceFromCenter - track.radius) < track.width / 2;
        }

        function update() {
            // Update player car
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
            
            // Calculate new position
            const newX = car.x + Math.sin(car.rotation) * car.speed;
            const newY = car.y - Math.cos(car.rotation) * car.speed;
            
            // Only update position if the new position is on the track
            if (isCarOnTrack(newX, newY)) {
                car.x = newX;
                car.y = newY;
            } else {
                // If car would go off track, stop it
                car.speed = 0;
            }

            // Update AI cars
            aiCars.forEach(aiCar => aiCar.update());
        }

        function draw() {
            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw track
            ctx.beginPath();
            ctx.arc(track.centerX, track.centerY, track.radius + track.width/2, 0, Math.PI * 2);
            ctx.fillStyle = '#333';
            ctx.fill();
            
            ctx.beginPath();
            ctx.arc(track.centerX, track.centerY, track.radius - track.width/2, 0, Math.PI * 2);
            ctx.fillStyle = '#2c2c2c';
            ctx.fill();
            
            // Draw track centerline
            ctx.beginPath();
            ctx.arc(track.centerX, track.centerY, track.radius, 0, Math.PI * 2);
            ctx.strokeStyle = 'white';
            ctx.setLineDash([5, 15]);
            ctx.stroke();
            ctx.setLineDash([]);
            
            // Draw car
            ctx.save();
            ctx.translate(car.x, car.y);
            ctx.rotate(car.rotation);
            ctx.fillStyle = 'red';
            ctx.fillRect(-car.width/2, -car.height/2, car.width, car.height);
            
            // Draw direction indicator
            ctx.fillStyle = 'yellow';
            ctx.fillRect(0, -car.height/2, 10, 5);
            
            ctx.restore();
            
            // Draw AI cars
            aiCars.forEach(aiCar => aiCar.draw(ctx));
            
            // Draw debug info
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