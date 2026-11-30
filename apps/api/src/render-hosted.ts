export function isRenderHosted(): boolean {
  return (
    process.env.RENDER === 'true' ||
    Boolean(process.env.RENDER_SERVICE_ID) ||
    Boolean(process.env.RENDER_EXTERNAL_HOSTNAME?.includes('onrender.com'))
  );
}

export const RENDER_DEFAULT_ADMIN_KEY = 'change-me-local-admin-key';