const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'http://localhost:5000',
      changeOrigin: true,
      secure: false,
      logLevel: 'debug',
      onError: (err, req, res) => {
        console.error('Proxy error:', err);
        res.status(500).json({ 
          error: 'Proxy error', 
          message: 'Cannot connect to backend server. Please ensure Flask is running on port 5000.',
          details: err.message 
        });
      },
      onProxyReq: (proxyReq, req, res) => {
        console.log('Proxying request:', req.method, req.url);
      },
      onProxyRes: (proxyRes, req, res) => {
        // Ensure JSON content type
        if (proxyRes.headers['content-type'] && !proxyRes.headers['content-type'].includes('application/json')) {
          proxyRes.headers['content-type'] = 'application/json';
        }
      }
    })
  );
};















