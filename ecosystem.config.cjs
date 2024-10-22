module.exports = {
  apps: [
    {
      name: "jodi_drilling_fe",
      script: "build/server.cjs",
      exec_mode: "cluster",
      instances: "1",
      cwd: "./",
      autorestart: true,
      watch: false,
      env: {
        VITE_NODE_ENV: "production",
      },
      out_file: "./logs/out.log",
      error_file: "./logs/error.log",
      env: {
        NODE_ENV: "production", // Assurez-vous que cette ligne est présente
      },
    },
  ],
};