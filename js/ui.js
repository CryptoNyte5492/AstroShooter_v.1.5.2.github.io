export class UIManager {
    constructor() {
        this.speedValue = document.getElementById('speed-value');
        this.loadingScreen = document.getElementById('loading-screen');
    }

    updateSpeed(speedKMH) {
        this.speedValue.textContent = Math.round(speedKMH).toString();
    }

    hideLoadingScreen() {
        this.loadingScreen.classList.add('hidden');
        setTimeout(() => {
            this.loadingScreen.style.display = 'none';
        }, 500);
    }
}
