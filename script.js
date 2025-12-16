const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let width = canvas.width = window.innerWidth;
let height = canvas.height = window.innerHeight;

// Particle system
let particleDensity = 1.0;
let brightnessMultiplier = 1.0;

class Particle {
    constructor(x, y, z, originalX, originalY, originalZ, color, type = 'star') {
        this.x = x;
        this.y = y;
        this.z = z;
        this.originalX = originalX;
        this.originalY = originalY;
        this.originalZ = originalZ;
        this.color = color;
        this.baseColor = color;
        this.alternateColor = this.getAlternateColor(color, type);
        this.type = type;
        this.size = type === 'star' ? (1.8 + Math.random() * 1.2) : (1.2 + Math.random() * 0.8);
        this.twinkle = Math.random() * Math.PI * 2;
        this.twinkleSpeed = 0.02 + Math.random() * 0.03;
        this.vx = 0;
        this.vy = 0;
        this.vz = 0;
    }

    getAlternateColor(color, type) {
        if (type === 'star') {
            // Alternate between gold and silver
            const allStarColors = [...goldColors, ...silverColors];
            let newColor;
            do {
                newColor = allStarColors[Math.floor(Math.random() * allStarColors.length)];
            } while (newColor === color);
            return newColor;
        } else {
            // Accent colors alternate among themselves
            let newColor;
            do {
                newColor = accentColors[Math.floor(Math.random() * accentColors.length)];
            } while (newColor === color);
            return newColor;
        }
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
        const size = this.size * scale * (0.8 + twinkleFactor * 0.4);
        
        // Brightness based on depth and twinkle
        const depthBrightness = Math.max(0.4, Math.min(1, (rz + 400) / 700));
        const brightness = depthBrightness * (0.7 + twinkleFactor * 0.3) * brightnessMultiplier;
        
        // Color alternation
        const currentColor = colorAlternate > 0.5 ? this.alternateColor : this.baseColor;
        
        ctx.save();
        ctx.globalAlpha = brightness;
        
        if (this.type === 'star') {
            // Draw glittering star shape
            this.drawStar(x2d, y2d, size, currentColor, twinkleFactor);
        } else {
            // Draw crisp dot for accent colors
            ctx.fillStyle = currentColor;
            ctx.beginPath();
            ctx.arc(x2d, y2d, size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    drawStar(x, y, size, color, twinkle) {
        const spikes = 4;
        const outerRadius = size * 1.5;
        const innerRadius = size * 0.5;
        
        ctx.fillStyle = color;
        ctx.beginPath();
        
        for (let i = 0; i < spikes * 2; i++) {
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const angle = (i * Math.PI) / spikes;
            const px = x + Math.cos(angle) * radius;
            const py = y + Math.sin(angle) * radius;
            
            if (i === 0) {
                ctx.moveTo(px, py);
            } else {
                ctx.lineTo(px, py);
            }
        }
        
        ctx.closePath();
        ctx.fill();
        
        // Add bright center for glitter effect
        ctx.fillStyle = 'rgba(255, 255, 255, ' + (twinkle * 0.8) + ')';
        ctx.beginPath();
        ctx.arc(x, y, size * 0.3, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Generate tree shape particles
const particles = [];
const goldColors = [
    'rgba(255, 230, 50, 1)',
    'rgba(255, 240, 130, 1)',
    'rgba(255, 215, 0, 1)',
    'rgba(255, 250, 180, 1)'
];
const silverColors = [
    'rgba(230, 230, 230, 1)',
    'rgba(245, 245, 245, 1)',
    'rgba(200, 200, 200, 1)',
    'rgba(255, 255, 255, 1)'
];
const accentColors = [
    'rgba(255, 0, 0, 0.6)',
    'rgba(0, 200, 0, 0.6)',
    'rgba(255, 255, 0, 0.6)'
];

function createTreeParticles() {
    const numLayers = 45;
    const particlesPerLayer = 65;
    
    // Tree with layered branches
    for (let i = 0; i < numLayers; i++) {
        const y = (i / numLayers) * 550 - 275;
        const baseRadius = (i / numLayers) * 180;
        
        // Create wavy, irregular layers like tree branches
        const layerIntensity = Math.sin(i * 0.8) * 0.5 + 0.5; // Some layers fuller than others
        // Add significantly more particles to bottom layers
        const bottomBoost = Math.pow(i / numLayers, 1.5) * 1.2; // Exponential increase towards bottom
        const numParticles = Math.floor(particlesPerLayer * (0.5 + layerIntensity * 0.5 + bottomBoost));
        
        // Random layer variations - some layers stick out more
        const layerPuff = (Math.random() - 0.3) * 0.4; // Some layers extend further
        const layerDensity = 0.7 + Math.random() * 0.6; // Random density per layer
        
        for (let j = 0; j < numParticles * layerDensity * particleDensity; j++) {
            const angle = (j / numParticles) * Math.PI * 2 + Math.random() * 0.5; // More angle randomness
            
            // Create irregular, organic radius with branches extending outward
            const branchWave = Math.sin(angle * 3 + i * 0.5) * 0.4; // Creates 3 main branches
            const noise = Math.random() * 0.6; // Increased random variation
            
            // Push more particles to outer edge (70-100% of radius instead of 60-120%)
            const edgeBias = 0.7 + Math.random() * 0.3; // Concentrate on outer edge
            const radiusMultiplier = edgeBias + branchWave * 0.3 + layerPuff;
            
            const r = baseRadius * radiusMultiplier;
            
            // Add vertical randomness to create overlapping leaf layers
            const yJitter = (Math.random() - 0.5) * 25;
            
            const x = Math.cos(angle) * r;
            const z = Math.sin(angle) * r;
            
            // 5% accent color dots, 25% gold, 70% silver stars
            const isAccent = Math.random() < 0.05;
            let color, type;
            if (isAccent) {
                color = accentColors[Math.floor(Math.random() * accentColors.length)];
                type = 'dot';
            } else {
                // 70% silver, 25% gold (plus 5% accents = 100%)
                const colorSet = Math.random() < 0.74 ? silverColors : goldColors;
                color = colorSet[Math.floor(Math.random() * colorSet.length)];
                type = 'star';
            }
            particles.push(new Particle(x, y + yJitter, z, x, y + yJitter, z, color, type));
        }
        
        // Add extra clusters for irregular, bushy appearance on outer edges
        if (Math.random() < 0.7) { // 70% of layers get extra clusters
            const numClusters = Math.floor(Math.random() * 5) + 3;
            for (let c = 0; c < numClusters; c++) {
                const clusterAngle = Math.random() * Math.PI * 2;
                // Place clusters at outer edge
                const clusterRadius = baseRadius * (1.0 + Math.random() * 0.3);
                const clusterSize = Math.floor(Math.random() * 10) + 4;
                
                for (let p = 0; p < clusterSize; p++) {
                    const offsetAngle = clusterAngle + (Math.random() - 0.5) * 0.5;
                    const offsetRadius = clusterRadius + (Math.random() - 0.5) * 25;
                    const x = Math.cos(offsetAngle) * offsetRadius;
                    const z = Math.sin(offsetAngle) * offsetRadius;
                    const yOffset = (Math.random() - 0.5) * 18;
                    
                    const isAccent = Math.random() < 0.05;
                    let color, type;
                    if (isAccent) {
                        color = accentColors[Math.floor(Math.random() * accentColors.length)];
                        type = 'dot';
                    } else {
                        const colorSet = Math.random() < 0.74 ? silverColors : goldColors;
                        color = colorSet[Math.floor(Math.random() * colorSet.length)];
                        type = 'star';
                    }
                    particles.push(new Particle(x, y + yOffset, z, x, y + yOffset, z, color, type));
                }
            }
        }
    }
    
    // Floating ribbon drifting around the tree
    const ribbonParticles = 200;
    const ribbonWidth = 3; // Number of parallel strands
    
    for (let i = 0; i < ribbonParticles; i++) {
        const t = i / ribbonParticles;
        const y = t * 500 - 250;
        const angle = t * Math.PI * 6 + Math.sin(t * Math.PI * 3) * 0.5; // Wavy spiral
        
        // Ribbon floats at a moderate distance from the tree (1.25-1.45x the tree radius)
        const treeRadius = (t) * 180;
        const ribbonDistance = treeRadius * (1.25 + Math.sin(t * Math.PI * 4) * 0.1) + 25;
        
        // Create multiple strands for ribbon thickness
        for (let w = 0; w < ribbonWidth; w++) {
            const widthOffset = (w - ribbonWidth / 2) * 8; // Spread strands
            const widthAngle = widthOffset / ribbonDistance;
            
            const x = Math.cos(angle + widthAngle) * ribbonDistance;
            const z = Math.sin(angle + widthAngle) * ribbonDistance;
            
            // Alternate between red and gold for ribbon
            const color = i % 2 === 0 ? 'rgba(220, 20, 60, 0.9)' : 'rgba(255, 215, 0, 0.9)';
            particles.push(new Particle(x, y, z, x, y, z, color, 'dot'));
        }
    }
    
    // Star on top - create a recognizable 5-pointed star shape (straight up)
    const starPoints = 5;
    const starOuterRadius = 35;
    const starInnerRadius = 15;
    const starY = -295;
    const particlesPerPoint = 8;
    
    // Create outer points of the star - rotated so one point faces forward (Z-axis)
    for (let point = 0; point < starPoints; point++) {
        const pointAngle = (point / starPoints) * Math.PI * 2 + Math.PI / 2; // Rotated 90° to make star upright
        
        // Outer point tip
        for (let i = 0; i < particlesPerPoint; i++) {
            const t = i / particlesPerPoint;
            const radius = starOuterRadius * (0.7 + t * 0.3);
            const angleSpread = (Math.random() - 0.5) * 0.15;
            
            const x = Math.cos(pointAngle + angleSpread) * radius;
            const z = Math.sin(pointAngle + angleSpread) * radius;
            const y = starY + (Math.random() - 0.5) * 8;
            
            const color = 'rgba(255, 255, 100, 1)';
            particles.push(new Particle(x, y, z, x, y, z, color, 'star'));
        }
        
        // Connect to inner vertices
        const nextPoint = (point + 1) % starPoints;
        const innerAngle = (point / starPoints) * Math.PI * 2 + Math.PI / 2 + Math.PI / starPoints;
        
        for (let i = 0; i < particlesPerPoint / 2; i++) {
            const t = i / (particlesPerPoint / 2);
            const radius = starOuterRadius - t * (starOuterRadius - starInnerRadius);
            
            const x = Math.cos(pointAngle + (innerAngle - pointAngle) * t) * radius;
            const z = Math.sin(pointAngle + (innerAngle - pointAngle) * t) * radius;
            const y = starY + (Math.random() - 0.5) * 6;
            
            const color = 'rgba(255, 245, 150, 1)';
            particles.push(new Particle(x, y, z, x, y, z, color, 'star'));
        }
    }
    
    // Add center glow
    for (let i = 0; i < 15; i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = Math.random() * 10;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        const y = starY + (Math.random() - 0.5) * 5;
        
        const color = 'rgba(255, 255, 255, 1)';
        particles.push(new Particle(x, y, z, x, y, z, color, 'star'));
    }
}

createTreeParticles();

// Log total particle count and update display
console.log('Total particles:', particles.length);
const particleCountEl = document.getElementById('particleCount');
if (particleCountEl) {
    particleCountEl.textContent = `Particles: ${particles.length}`;
}

// Particle density slider
const densitySlider = document.getElementById('densitySlider');
const densityValue = document.getElementById('densityValue');

if (densitySlider && densityValue) {
    densitySlider.addEventListener('input', (e) => {
        particleDensity = parseFloat(e.target.value);
        densityValue.textContent = Math.round(particleDensity * 100) + '%';
        
        // Regenerate particles with new density
        particles.length = 0;
        createTreeParticles();
        
        // Update particle count
        if (particleCountEl) {
            particleCountEl.textContent = `Particles: ${particles.length}`;
        }
        console.log('Regenerated with', particles.length, 'particles');
    });
}

// Brightness slider
const brightnessSlider = document.getElementById('brightnessSlider');
const brightnessValue = document.getElementById('brightnessValue');

if (brightnessSlider && brightnessValue) {
    brightnessSlider.addEventListener('input', (e) => {
        brightnessMultiplier = parseFloat(e.target.value);
        brightnessValue.textContent = Math.round(brightnessMultiplier * 100) + '%';
    });
}

// Log total particle count
console.log('Total particles:', particles.length);

// Interaction variables
let isDragging = false;
let startX = 0;
let startY = 0;
let currentRotation = 0;
let targetRotation = 0;
let meltFactor = 1; // Start in galaxy state
let targetMeltFactor = 1; // Start in galaxy state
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
            // Enhanced galaxy/melted state
            const baseAngle = index * 0.08 + currentRotation * 2;
            const spiralArms = 3; // Number of spiral arms
            const armIndex = index % spiralArms;
            const armAngle = (armIndex / spiralArms) * Math.PI * 2;
            
            // Create multiple spiral arms
            const spiralTightness = index * 0.015;
            const angle = baseAngle + armAngle + spiralTightness;
            
            // Varying radius for depth and dimension
            const baseRadius = 150 + (index % 200);
            const radiusVariation = Math.sin(index * 0.3) * 80;
            const radius = baseRadius + radiusVariation;
            
            // Vertical distribution for 3D galaxy effect
            const verticalSpread = Math.sin(index * 0.2 + baseAngle * 0.3) * 120;
            const galaxyThickness = Math.cos(spiralTightness * 2) * 40;
            
            // Smooth transition between tree and galaxy
            const galaxyX = Math.cos(angle) * radius;
            const galaxyY = verticalSpread + galaxyThickness;
            const galaxyZ = Math.sin(angle) * radius;
            
            targetX = galaxyX * meltFactor + particle.originalX * (1 - meltFactor);
            targetY = galaxyY * meltFactor + particle.originalY * (1 - meltFactor);
            targetZ = galaxyZ * meltFactor + particle.originalZ * (1 - meltFactor);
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
