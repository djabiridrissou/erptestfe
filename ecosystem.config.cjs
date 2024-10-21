
module.exports = {
  apps: [
    {
      name: "jodi_prod_fe",
      script: "build/server.cjs",
      cwd: "./",
      autorestart: true,
      watch: false,
      env: {
        VITE_NODE_ENV: "production",
      },
      out_file: "./logs/out.log",
      error_file: "./logs/error.log",
    },
  ],
  deploy: {
    production: {
      user: "root",
      host: "159.223.135.127",
      ref: "origin/prod",
      repo: "git@github.com:Calculus-Solutions/jodi_fe.git",
      path: "/home/jodi/jodi_fe",
      "post-deploy":
        "npm install && pm2 reload ecosystem.config.cjs --env production",
      ssh_options: "ForwardAgent=yes",
    },
  },
};
