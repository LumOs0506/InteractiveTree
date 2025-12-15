const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

// Particle system
class Particle {
    constructor(x, y, z, originalX, originalY, originalZ, color) {
        this.x = x;
        this.y = y;
        this.z = z;
        this.originalX = originalX;
        this.originalY = originalY;
        this.originalZ = originalZ;
        this.color = color;
        this.baseColor = color;
        this.alternateColor = this.getAlternateColor(color);
        this.size = 1.5 + Math.random() * 1.5;
        this.twinkle = Math.random() * Math.PI * 2;
        this.twinkleSpeed = 0.02 + Math.random() * 0.03;
        this.vx = 0;
        this.vy = 0;
        this.vz = 0;
    }

    getAlternateColor(color) {
        const colors = [
            'rgba(255, 220, 240, 0.8)',
            'rgba(220, 255, 250, 0.8)',
            'rgba(255, 250, 220, 0.8)',
            'rgba(240, 220, 255, 0.8)',
            'rgba(220, 245, 255, 0.8)'
        ];
        let newColor;
        do {
            newColor = colors[Math.floor(Math.random() * colors.length)];
        } while (newColor === color);
        return newColor;
    }

    update(targetX, targetY, targetZ, meltFactor) {
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const dz = targetZ - this.z;
        
        const easing = 0.05 * (1 - meltFactor * 0.5);
        this.vx += dx * easing;
        this.vy += dy * easing;
        this.vz += dz * easing;
        
        this.vx *= 0.85;
        this.vy *= 0.85;
        this.vz *= 0.85;
        
        this.x += this.vx;
        this.y += this.vy;
        this.z += this.vz;
    }

    draw(rotationY, colorAlternate) {
        // Apply rotation
        const cosY = Math.cos(rotationY);
        const sinY = Math.sin(rotationY);
        const rx = this.x * cosY - this.z * sinY;
        const rz = this.x * sinY + this.z * cosY;
        
        // Perspective projection
        const perspective = 800;
        const scale = perspective / (perspective + rz);
        const x2d = rx * scale + width / 2;
        const y2d = this.y * scale + height / 2;
        
        // Twinkle effect
        this.twinkle += this.twinkleSpeed;
        const twinkleFactor = (Math.sin(this.twinkle) + 1) * 0.5;
        
        // Size based on depth and twinkle
        const size = this.size * scale * (0.7 + twinkleFactor * 0.6);
        
        // Brightness based on depth and twinkle
        const depthBrightness = Math.max(0.3, Math.min(1, (rz + 300) / 600));
        const brightness = depthBrightness * (0.5 + twinkleFactor * 0.5);
        
        // Color alternation
        const currentColor = colorAlternate > 0.5 ? this.alternateColor : this.baseColor;
        
        ctx.save();
        ctx.globalAlpha = brightness;
        
        // Outer glow
        const gradient = ctx.createRadialGradient(x2d, y2d, 0, x2d, y2d, size * 3);
        gradient.addColorStop(0, currentColor);
        gradient.addColorStop(0.5, currentColor.replace(/[\d.]+\)$/, '0.3)'));
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x2d, y2d, size * 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Core bright star
        ctx.fillStyle = 'rgba(255, 255, 255, ' + (brightness * 0.9) + ')';
        ctx.shadowBlur = 20 * scale * twinkleFactor;
        ctx.shadowColor = currentColor;
        ctx.beginPath();
        ctx.arc(x2d, y2d, size * 0.5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}

// Generate tree shape particles
const particles = [];
const christmasColors = [
    'rgba(255, 200, 220, 0.8)',
    'rgba(200, 255, 240, 0.8)',
    'rgba(255, 255, 200, 0.8)',
    'rgba(230, 200, 255, 0.8)',
    'rgba(200, 240, 255, 0.8)',
    'rgba(255, 235, 200, 0.8)'
];

function createTreeParticles() {
    const numLayers = 30;
    const particlesPerLayer = 45;
    
    // Tree with layered branches
    for (let i = 0; i < numLayers; i++) {
        const y = (i / numLayers) * 550 - 275;
        const baseRadius = (i / numLayers) * 180;
        
        // Create wavy, irregular layers like tree branches
        const layerIntensity = Math.sin(i * 0.8) * 0.5 + 0.5; // Some layers fuller than others
        const numParticles = Math.floor(particlesPerLayer * (0.5 + layerIntensity * 0.5));
        
        for (let j = 0; j < numParticles; j++) {
            const angle = (j / numParticles) * Math.PI * 2 + Math.random() * 0.3;
            
            // Create irregular, organic radius with branches extending outward
            const branchWave = Math.sin(angle * 3 + i * 0.5) * 0.3; // Creates 3 main branches
            const noise = Math.random() * 0.4; // Random variation
            const radiusMultiplier = 0.7 + branchWave + noise;
            
            const r = baseRadius * radiusMultiplier;
            const x = Math.cos(angle) * r;
            const z = Math.sin(angle) * r;
            
            const color = christmasColors[Math.floor(Math.random() * christmasColors.length)];
            particles.push(new Particle(x, y, z, x, y, z, color));
        }
        
        // Add extra particles at branch tips for some layers
        if (i % 3 === 0 && i > 2) {
            const branchCount = 4;
            for (let b = 0; b < branchCount; b++) {
                const branchAngle = (b / branchCount) * Math.PI * 2 + i * 0.3;
                const branchRadius = baseRadius * (1.1 + Math.random() * 0.3);
                
                // Multiple particles per branch tip
                for (let p = 0; p < 6; p++) {
                    const offsetAngle = branchAngle + (Math.random() - 0.5) * 0.4;
                    const offsetRadius = branchRadius + (Math.random() - 0.5) * 20;
                    const x = Math.cos(offsetAngle) * offsetRadius;
                    const z = Math.sin(offsetAngle) * offsetRadius;
                    const yOffset = (Math.random() - 0.5) * 12;
                    
                    const color = christmasColors[Math.floor(Math.random() * christmasColors.length)];
                    particles.push(new Particle(x, y + yOffset, z, x, y + yOffset, z, color));
                }
            }
        }
    }
    
    // Ribbon spiral
    const ribbonParticles = 120;
    for (let i = 0; i < ribbonParticles; i++) {
        const t = i / ribbonParticles;
        const y = t * 550 - 275;
        const angle = t * Math.PI * 8;
        const radius = t * 150 + 25;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        
        const color = 'rgba(255, 245, 200, 0.7)';
        particles.push(new Particle(x, y, z, x, y, z, color));
    }
    
    // Star on top
    const starParticles = 20;
    for (let i = 0; i < starParticles; i++) {
        const angle = (i / starParticles) * Math.PI * 2;
        const r = Math.random() * 18;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        const y = -295 - Math.random() * 25;
        
        const color = 'rgba(255, 255, 230, 0.9)';
        particles.push(new Particle(x, y, z, x, y, z, color));
    }
}

createTreeParticles();

// Interaction variables
let isDragging = false;
let startX = 0;
let startY = 0;
let currentRotation = 0;
let targetRotation = 0;
let meltFactor = 0;
let targetMeltFactor = 0;
let colorAlternate = 0;

// Mouse/Touch events
canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - startX;
    const deltaY = e.clientY - startY;
    
    // Horizontal drag - rotation
    targetRotation = currentRotation + (deltaX * 0.01);
    
    // Vertical drag - melt/reform
    if (deltaY < -50) {
        targetMeltFactor = Math.min(1, (Math.abs(deltaY) - 50) / 200);
    } else if (deltaY > 50) {
        targetMeltFactor = Math.max(0, targetMeltFactor - 0.05);
    }
    
    // Color alternation on rotation
    colorAlternate = (Math.abs(deltaX) % 100) / 100;
});

canvas.addEventListener('mouseup', () => {
    if (isDragging) {
        currentRotation = targetRotation;
    }
    isDragging = false;
});

canvas.addEventListener('mouseleave', () => {
    isDragging = false;
});

// Touch events
canvas.addEventListener('touchstart', (e) => {
    isDragging = true;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    e.preventDefault();
});

canvas.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    
    const deltaX = e.touches[0].clientX - startX;
    const deltaY = e.touches[0].clientY - startY;
    
    targetRotation = currentRotation + (deltaX * 0.01);
    
    if (deltaY < -50) {
        targetMeltFactor = Math.min(1, (Math.abs(deltaY) - 50) / 200);
    } else if (deltaY > 50) {
        targetMeltFactor = Math.max(0, targetMeltFactor - 0.05);
    }
    
    colorAlternate = (Math.abs(deltaX) % 100) / 100;
    e.preventDefault();
});

canvas.addEventListener('touchend', () => {
    if (isDragging) {
        currentRotation = targetRotation;
    }
    isDragging = false;
});

// Window resize
window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
});

// Animation loop
function animate() {
    ctx.clearRect(0, 0, width, height);
    
    // Smooth transitions
    currentRotation += (targetRotation - currentRotation) * 0.1;
    meltFactor += (targetMeltFactor - meltFactor) * 0.05;
    
    // Update and draw particles
    particles.forEach((particle, index) => {
        let targetX, targetY, targetZ;
        
        if (meltFactor > 0) {
            // Galaxy/melted state
            const angle = index * 0.1 + currentRotation;
            const radius = 200 + Math.sin(index * 0.5) * 100;
            const spiralFactor = index * 0.02;
            
            targetX = Math.cos(angle + spiralFactor) * radius * meltFactor + particle.originalX * (1 - meltFactor);
            targetY = Math.sin(spiralFactor) * 100 * meltFactor + particle.originalY * (1 - meltFactor);
            targetZ = Math.sin(angle + spiralFactor) * radius * meltFactor + particle.originalZ * (1 - meltFactor);
        } else {
            // Tree state
            targetX = particle.originalX;
            targetY = particle.originalY;
            targetZ = particle.originalZ;
        }
        
        particle.update(targetX, targetY, targetZ, meltFactor);
        particle.draw(currentRotation, colorAlternate);
    });
    
    requestAnimationFrame(animate);
}

animate();
