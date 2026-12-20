const INSECURE_PLACEHOLDERS = new Set([
  'supersecretjwtkey_123456789_mern_blog',
  'your_jwt_secret_key_here',
  'your_super_secret_jwt_key',
  'admin03042002',
]);

const isWeakOrPlaceholder = (value) => {
  if (!value || typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return trimmed.startsWith('CHANGE_ME_') || INSECURE_PLACEHOLDERS.has(trimmed);
};

/**
 * Returns the validated JWT signing secret from environment variables.
 * Throws if missing, placeholder, or shorter than 32 characters.
 */
export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET?.trim();
  if (isWeakOrPlaceholder(secret) || secret.length < 32) {
    throw new Error(
      'Invalid or weak JWT_SECRET. Set a random secret of at least 32 characters in the environment.'
    );
  }
  return secret;
};

/**
 * Returns initial administrator credentials from environment if explicitly configured
 * with a non-default password; otherwise returns null so startup skips seeding.
 */
export const getAdminConfig = () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!email || isWeakOrPlaceholder(password) || password.length < 10) {
    return null;
  }
  return { email, password };
};
