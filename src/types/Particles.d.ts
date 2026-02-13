export type Particle = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;     // Remaining frames (e.g., starts at 60)
    opacity: number;  // 1 to 0
    color: string;
}