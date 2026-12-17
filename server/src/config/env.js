const dotenv = require('dotenv');
const fs = require('node:fs');
const path = require('node:path');
const { z } = require('zod');

const rootEnvPath = path.resolve(__dirname, '../../.env');
const sourceEnvPath = path.resolve(__dirname, '../.env');
dotenv.config({ path: fs.existsSync(rootEnvPath) ? rootEnvPath : sourceEnvPath });

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().trim().url('MONGODB_URI must be a valid URL'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map(({ path, message }) => `${path.join('.')}: ${message}`)
    .join('; ');
  throw new Error(`Invalid environment configuration: ${details}`);
}

module.exports = Object.freeze(parsed.data);
