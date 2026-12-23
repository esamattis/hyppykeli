interface MapWindParticle {
    x: number;
    y: number;
    anchorX: number;
    anchorY: number;
    slot: number;
    age: number;
    lifetime: number;
}

/** Wrap a coordinate to the range 0 (inclusive) to size (exclusive). */
function wrap(value: number, size: number) {
    return ((value % size) + size) % size;
}

/** Wind-aligned spawn slots keep particles apart without distance checks. */
export class WindParticleField {
    particles: MapWindParticle[] = [];
    availableSlots: number[] = [];
    width = 0;
    height = 0;
    columns = 1;
    rows = 1;
    offsetX = 0;
    offsetY = 0;

    constructor(private random: () => number = Math.random) {}

    resize(width: number, height: number) {
        const initialized = this.width > 0 && this.height > 0;
        this.width = width;
        this.height = height;

        const count = Math.floor(
            Math.min(160, Math.ceil((width * height) / 5000)) * 0.75,
        );
        if (width <= 0 || height <= 0 || count === 0) {
            this.particles = [];
            this.availableSlots = [];
            return;
        }

        this.createSlots(count);
        this.offsetX %= width;
        this.offsetY %= height;
        this.particles = this.particles.slice(0, count);
        for (const particle of this.particles) {
            this.place(particle);
        }

        while (this.particles.length < count) {
            this.addParticle(count, initialized);
        }

        this.update(0, 0, 0);
    }

    /** Spare slots let each new lifetime start in a different random place. */
    createSlots(count: number) {
        this.columns = Math.max(
            1,
            Math.ceil(Math.sqrt((count * 2 * this.width) / this.height)),
        );

        this.rows = Math.max(1, Math.ceil((count * 2) / this.columns));

        this.availableSlots = Array.from(
            { length: this.columns * this.rows },
            (_, index) => index,
        );
    }

    addParticle(count: number, initialized: boolean) {
        const lifetime = this.nextLifetime();

        // Start with a full, staggered field. Later additions appear
        // independently rather than all fading in on the same frame.
        const age = initialized
            ? -this.random() * 0.6
            : ((this.particles.length + this.random()) / count) * lifetime;

        const particle = {
            x: 0,
            y: 0,
            anchorX: 0,
            anchorY: 0,
            slot: -1,
            lifetime,
            age,
        };

        this.place(particle);
        this.particles.push(particle);
    }

    nextLifetime() {
        return 5 + this.random() * 3;
    }

    place(particle: MapWindParticle) {
        const index = Math.floor(this.random() * this.availableSlots.length);
        const slot = this.availableSlots[index];
        if (slot === undefined) {
            throw new Error("No free wind particle slot");
        }

        particle.slot = slot;
        this.availableSlots[index] = this.availableSlots.at(-1) ?? 0;
        this.availableSlots.pop();

        // Jitter stays in the middle of each cell, retaining a gap between
        // neighbouring slots, including neighbours across the wrapped edges.
        particle.anchorX =
            ((particle.slot % this.columns) + 0.3 + this.random() * 0.4) *
            (this.width / this.columns);

        particle.anchorY =
            (Math.floor(particle.slot / this.columns) +
                0.3 +
                this.random() * 0.4) *
            (this.height / this.rows);
    }

    update(elapsed: number, travelX: number, travelY: number) {
        if (this.width <= 0 || this.height <= 0) {
            return;
        }

        // Translate all slots together, preserving spacing at any wind speed.
        this.offsetX = wrap(this.offsetX + travelX, this.width);
        this.offsetY = wrap(this.offsetY + travelY, this.height);

        for (const particle of this.particles) {
            particle.age += elapsed;
            if (particle.age >= particle.lifetime) {
                this.availableSlots.push(particle.slot);
                this.place(particle);
                particle.lifetime = this.nextLifetime();
                particle.age = -(0.05 + this.random() * 0.35);
            }

            particle.x = (particle.anchorX + this.offsetX) % this.width;
            particle.y = (particle.anchorY + this.offsetY) % this.height;
        }
    }
}
