module.exports = {
  apps: [
    {
      name: "jodi_fe",
      script: "build/server.cjs",
      cwd: "./",
      instances: "max",
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: "production",
      },
      out_file: "./logs/out.log",
      error_file: "./logs/error.log",
    },
  ],
};
