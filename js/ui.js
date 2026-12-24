export class UIManager {
    constructor() {
        this.speedValue = document.getElementById('speed-value');
        this.speedFill = document.getElementById('speed-fill');
        this.gear = document.getElementById('gear');
        this.driftIndicator = document.getElementById('drift-indicator');
        this.vehicleName = document.getElementById('vehicle-name');
        this.vehicleCategory = document.getElementById('vehicle-category');
        this.loadingScreen = document.getElementById('loading-screen');
        this.garageMenu = document.getElementById('garage-menu');
        this.garageCards = document.getElementById('garage-cards');
        this.garageClose = document.getElementById('garage-close');
        this.minimap = document.getElementById('minimap');
        this.minimapContext = this.minimap.getContext('2d');
        this.toast = document.getElementById('toast');
        this.toastTimer = null;
        this.collisionTimer = null;
    }

    setupGarage(specs, onSelect, onClose) {
        this.garageCards.innerHTML = '';
        specs.forEach((spec, index) => {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'garage-card';
            card.dataset.index = index;
            card.style.setProperty('--car-color', `#${spec.color.toString(16).padStart(6, '0')}`);
            card.innerHTML = `
                <span class="car-swatch"></span>
                <span class="car-copy">
                    <span class="car-category">${spec.category}</span>
                    <strong>${spec.name}</strong>
                    <span class="car-stat"><span>Top speed</span><b>${Math.round(spec.maxSpeed * 3.6)} KM/H</b></span>
                    <span class="stat-track"><span style="width:${Math.min(100, spec.acceleration / 25 * 100)}%"></span></span>
                    <span class="car-stat"><span>Handling</span><b>${spec.handling.toFixed(2)}×</b></span>
                    <span class="stat-track"><span style="width:${Math.min(100, spec.handling / 1.25 * 100)}%"></span></span>
                </span>
            `;
            card.addEventListener('click', () => onSelect(index));
            this.garageCards.appendChild(card);
        });
        this.garageClose.addEventListener('click', onClose);
    }

    openGarage(selectedIndex) {
        this.garageMenu.classList.remove('hidden');
        this.garageMenu.setAttribute('aria-hidden', 'false');
        this.setGarageSelection(selectedIndex);
    }

    closeGarage() {
        this.garageMenu.classList.add('hidden');
        this.garageMenu.setAttribute('aria-hidden', 'true');
    }

    setGarageSelection(index) {
        const cards = this.garageCards.querySelectorAll('.garage-card');
        cards.forEach((card, cardIndex) => {
            const selected = cardIndex === index;
            card.classList.toggle('selected', selected);
            card.setAttribute('aria-pressed', selected ? 'true' : 'false');
        });
    }

    updateVehicle(spec) {
        this.vehicleName.textContent = spec.name;
        this.vehicleCategory.textContent = spec.category;
    }

    updateSpeed(speedKMH, maxSpeedKMH, gear, drifting) {
        this.speedValue.textContent = Math.round(speedKMH).toString();
        this.speedFill.style.width = `${Math.min(100, speedKMH / maxSpeedKMH * 100)}%`;
        this.gear.textContent = gear;
        this.driftIndicator.classList.toggle('active', drifting);
    }

    updateMinimap(world, car, traffic) {
        const context = this.minimapContext;
        const size = this.minimap.width;
        const center = size / 2;
        const scale = (size - 18) / world.worldSize;
        context.clearRect(0, 0, size, size);
        context.fillStyle = 'rgba(7, 18, 24, 0.92)';
        context.fillRect(0, 0, size, size);
        context.lineCap = 'round';
        for (let road of world.roads) {
            context.beginPath();
            context.moveTo(center + road.x1 * scale, center + road.z1 * scale);
            context.lineTo(center + road.x2 * scale, center + road.z2 * scale);
            context.strokeStyle = road.type === 'highway' ? '#d6a84f' : road.type === 'scenic' ? '#4f8a5b' : '#65727a';
            context.lineWidth = Math.max(1, road.width * scale);
            context.stroke();
        }
        for (let position of traffic.getPositions()) {
            context.beginPath();
            context.arc(center + position.x * scale, center + position.z * scale, 2, 0, Math.PI * 2);
            context.fillStyle = '#ffb020';
            context.fill();
        }
        const playerX = center + car.position.x * scale;
        const playerY = center + car.position.z * scale;
        const forwardX = Math.sin(car.heading);
        const forwardY = Math.cos(car.heading);
        const rightX = Math.cos(car.heading);
        const rightY = -Math.sin(car.heading);
        context.beginPath();
        context.moveTo(playerX + forwardX * 7, playerY + forwardY * 7);
        context.lineTo(playerX - forwardX * 4 - rightX * 4, playerY - forwardY * 4 - rightY * 4);
        context.lineTo(playerX - forwardX * 4 + rightX * 4, playerY - forwardY * 4 + rightY * 4);
        context.closePath();
        context.fillStyle = '#00ff88';
        context.fill();
        context.strokeStyle = 'rgba(255,255,255,0.35)';
        context.lineWidth = 1;
        context.strokeRect(0.5, 0.5, size - 1, size - 1);
    }

    showToast(message) {
        clearTimeout(this.toastTimer);
        this.toast.textContent = message;
        this.toast.classList.add('visible');
        this.toastTimer = setTimeout(() => this.toast.classList.remove('visible'), 1800);
    }

    flashCollision() {
        clearTimeout(this.collisionTimer);
        this.speedValue.parentElement.classList.add('collision');
        this.collisionTimer = setTimeout(() => this.speedValue.parentElement.classList.remove('collision'), 180);
    }

    hideLoadingScreen() {
        this.loadingScreen.classList.add('hidden');
        setTimeout(() => {
            this.loadingScreen.style.display = 'none';
        }, 500);
    }
}
