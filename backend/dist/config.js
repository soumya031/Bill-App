import 'dotenv/config';
const developmentJwtSecret = 'dev-secret-change-me';
const minimumProductionJwtSecretLength = 32;
export function loadConfig(env = process.env) {
    const nodeEnv = env.NODE_ENV ?? 'development';
    const jwtSecret = env.JWT_SECRET ?? developmentJwtSecret;
    if (nodeEnv === 'production' &&
        (jwtSecret === developmentJwtSecret ||
            jwtSecret.length < minimumProductionJwtSecretLength)) {
        throw new Error(`JWT_SECRET must be at least ${minimumProductionJwtSecretLength} characters in production`);
    }
    return {
        port: Number(env.PORT ?? 4000),
        jwtSecret,
        nodeEnv,
        admin: {
            email: env.ADMIN_EMAIL ?? 'admin@pricepilot.in',
            password: env.ADMIN_PASSWORD ?? '',
        },
        google: {
            clientId: env.GOOGLE_CLIENT_ID || '',
            clientSecret: env.GOOGLE_CLIENT_SECRET || '',
            androidClientId: env.GOOGLE_ANDROID_CLIENT_ID || '',
            iosClientId: env.GOOGLE_IOS_CLIENT_ID || '',
        },
        razorpay: {
            keyId: env.RAZORPAY_KEY_ID || '',
            keySecret: env.RAZORPAY_KEY_SECRET || '',
            webhookSecret: env.RAZORPAY_WEBHOOK_SECRET || '',
        },
        sandbox: {
            apiKey: env.SANDBOX_API_KEY?.trim() || '',
            apiSecret: env.SANDBOX_API_SECRET?.trim() || '',
            baseUrl: env.SANDBOX_BASE_URL?.trim() || 'https://api.sandbox.co.in',
        },
        twoFactor: {
            apiKey: env.TWOFACTOR_API_KEY?.trim() || '',
            baseUrl: env.TWOFACTOR_BASE_URL?.trim() || 'https://2factor.in/API/V1',
        },
    };
}
export const config = loadConfig();
export const ALLOWED_GOOGLE_CLIENT_IDS = [
    config.google.clientId,
    config.google.androidClientId,
    config.google.iosClientId,
].filter(Boolean);
