// Neural Network Canvas Background
const canvas = document.getElementById('neuralCanvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
let maxDistance = 150;
let mouse = {
    x: null,
    y: null,
    radius: 120
};

// Handle Resize
function initCanvasSize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

window.addEventListener('resize', () => {
    initCanvasSize();
    initParticles();
});

// Mouse Interaction
window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

window.addEventListener('mouseout', () => {
    mouse.x = undefined;
    mouse.y = undefined;
});

// Particle Class (Neuron Node)
class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2 + 1;
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 30) + 1;
        
        // Random velocity
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
    }

    draw() {
        // Theme aware coloring
        const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
        const color = isDark ? 'rgba(0, 243, 255, 0.8)' : 'rgba(14, 165, 233, 0.8)';
        
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
    }

    update() {
        // Auto drifting
        this.x += this.vx;
        this.y += this.vy;

        // Bounce off edges
        if (this.x > width || this.x < 0) this.vx *= -1;
        if (this.y > height || this.y < 0) this.vy *= -1;

        // Hover interaction
        if (mouse.x != null && mouse.y != null) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            // Push particles away slightly
            if (distance < mouse.radius) {
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const force = (mouse.radius - distance) / mouse.radius;
                const directionX = forceDirectionX * force * this.density;
                const directionY = forceDirectionY * force * this.density;
                
                this.x -= directionX * 0.2;
                this.y -= directionY * 0.2;
            }
        }
        
        // Try to return to base slowly if pushed too far
        // Note: Not implemented here to let particles free roam organically, 
        // which looks more like a wandering neural net

        this.draw();
    }
}

// Connect Neural Nodes
// Connect Neural Nodes
function connect() {
    let opacityValue = 1;
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    
    for (let a = 0; a < particles.length; a++) {
        for (let b = a; b < particles.length; b++) {
            let dx = particles[a].x - particles[b].x;
            let dy = particles[a].y - particles[b].y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            // Connect nearest nodes
            if (distance < maxDistance) {
                // Thicker lines closer, thinner lines further
                opacityValue = 1 - (distance / maxDistance);
                
                // Color mapping depending on theme
                if (isDark) {
                    // Dark theme: Purple/Cyan hue
                    ctx.strokeStyle = `rgba(138, 43, 226, ${opacityValue * 0.4})`;
                } else {
                    // Light theme: Indigo hue
                    ctx.strokeStyle = `rgba(99, 102, 241, ${opacityValue * 0.4})`;
                }
                
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particles[a].x, particles[a].y);
                ctx.lineTo(particles[b].x, particles[b].y);
                ctx.stroke();
            }
            
            // Highlight connections near mouse
            if (mouse.x != null && mouse.y != null) {
                let mdx = particles[a].x - mouse.x;
                let mdy = particles[a].y - mouse.y;
                let mouseDistance = Math.sqrt(mdx * mdx + mdy * mdy);
                
                if (mouseDistance < mouse.radius && distance < maxDistance) {
                    ctx.strokeStyle = isDark ? `rgba(0, 243, 255, ${opacityValue})` : `rgba(236, 72, 153, ${opacityValue})`;
                    ctx.beginPath();
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(particles[b].x, particles[b].y);
                    ctx.stroke();
                }
            }
        }
    }
}

// Initialize particles array
function initParticles() {
    particles = [];
    // Number of particles depends on screen size
    let numberOfParticles = (width * height) / 12000;
    
    // Cap maximum particles for performance
    numberOfParticles = Math.min(numberOfParticles, 150);
    
    for (let i = 0; i < numberOfParticles; i++) {
        particles.push(new Particle());
    }
}

// Animation Loop
function animate() {
    requestAnimationFrame(animate);
    
    // Clear canvas
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    
    // Update and draw all particles
    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
    }
    
    // Draw connections
    connect();
}

// Start
initCanvasSize();
initParticles();
animate();
