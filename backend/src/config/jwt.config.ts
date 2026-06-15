export default () => ({
  jwt: {
    secret: process.env.JWT_SECRET || 'replace-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
})
