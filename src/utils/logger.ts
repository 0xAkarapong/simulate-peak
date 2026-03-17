export const logger = {
  info: (message: string, context?: any) => {
    console.log(`[${new Date().toISOString()}] 📨 [EVENT]      ${message}`, context ?? "");
  },
  challenge: (message: string) => {
    console.log(`[${new Date().toISOString()}] 🤝 [CHALLENGE]  ${message}`);
  },
  handler: (message: string, context?: any) => {
    console.log(`[${new Date().toISOString()}] ✅ [HANDLER]    ${message}`, context ?? "");
  },
  warn: (message: string, context?: any) => {
    console.log(`[${new Date().toISOString()}] ⚠️  [WARN]       ${message}`, context ?? "");
  },
  error: (message: string, context?: any) => {
    console.error(`[${new Date().toISOString()}] ❌ [ERROR]      ${message}`, context ?? "");
  },
  simulate: (message: string, context?: any) => {
    console.log(`[${new Date().toISOString()}] 🧪 [SIMULATE]   ${message}`, context ?? "");
  },
};
