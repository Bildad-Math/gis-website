module.exports = {
  apps: [
    {
      name: "gis-website",
      cwd: "/var/www/gis-website",
      script: "npm",
      args: "run start",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      autorestart: true,
      max_restarts: 10,
      exp_backoff_restart_delay: 200,
      time: true,
    },
  ],
};
