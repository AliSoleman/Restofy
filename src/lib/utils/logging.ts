/* eslint-disable @typescript-eslint/no-explicit-any */
export class Logger {
    static logPaymentEvent(event: string, data: any) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            event,
            ...data,
            environment: process.env.NODE_ENV
        };

        console.log(JSON.stringify(logEntry));
    }

    static error(message: string, error: any) {
        this.logPaymentEvent('error', {
            message,
            error: error instanceof Error ? error.message : 'Unknown error',
            stack: error instanceof Error ? error.stack : undefined
        });
    }
}