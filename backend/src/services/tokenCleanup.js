import prisma from "../config/prisma.js";

export async function purgeExpiredRevokedTokens(){
    const result = await prisma.revokedToken.deleteMany({
        where: {
            expiresAt: { lt: new Date() },
        },
    });
    return result.count;
}

export function startRevokedTokenCleanup({ intervalMs = 6 * 60 * 60 * 1000 } = {}) {
    let isRunning = false;

    async function cleanup() {
        if (isRunning)
            return;

        isRunning = true;

        try {
            const count = await purgeExpiredRevokedTokens();
            console.log(`[tokenCleanup] Removed ${count} expired tokens`);
        } catch (err) {
            console.error("[tokenCleanup] Cleanup failed:", err.message);
        } finally {
            isRunning = false;
        }
    }

    cleanup();

    const timer = setInterval(cleanup, intervalMs);
    timer.unref();

    return timer;
}