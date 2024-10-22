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
  deploy: {
    production: {
      user: "root",
      host: "159.223.135.127",
      ref: "origin/prod_drilling",
      repo: "git@github.com:Calculus-Solutions/jodi_fe.git",
      path: "/home/jodi_drilling/jodi_fe",
      "post-deploy":
        "npm install && pm2 reload ecosystem.config.cjs --env production",
      ssh_options: "ForwardAgent=yes",
    },
  },
};
