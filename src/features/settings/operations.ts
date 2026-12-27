// Track complete operations, including queued writes and the final Zustand update.
const pending = new Set<Promise<unknown>>();
let resetting = false;

export function track<T>(run: () => Promise<T>): Promise<T> {
    if (resetting) return Promise.reject(new Error('Restablecimiento en curso.'));
    const task = run().finally(() => pending.delete(task));
    pending.add(task);
    return task;
}

export async function exclusiveReset(run: () => Promise<void>) {
    if (resetting) throw new Error('Restablecimiento en curso.');
    resetting = true;
    try {
        await Promise.allSettled([...pending]);
        await run();
    } finally {
        resetting = false;
    }
}
