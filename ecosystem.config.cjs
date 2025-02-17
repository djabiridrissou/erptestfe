module.exports = {
  apps: [
    {
      name: "jodi_construction_fe_testing",
      script: "build/server.cjs",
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
