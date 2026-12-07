export class BoundedCache<T> {
    private entries = new Map<string, { value: T; expires: number }>();
    constructor(private capacity = 30, private lifetime = 300_000, private now = Date.now) {}
    get(key: string): T | undefined {
        const entry = this.entries.get(key);
        if (!entry) return undefined;
        this.entries.delete(key);
        if (entry.expires <= this.now()) return undefined;
        this.entries.set(key, entry);
        return entry.value;
    }
    set(key: string, value: T) {
        this.entries.delete(key);
        this.entries.set(key, { value, expires: this.now() + this.lifetime });
        while (this.entries.size > this.capacity) this.entries.delete(this.entries.keys().next().value!);
    }
}
