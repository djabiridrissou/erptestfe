/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      boxShadow: {
        custom: "0px 2px 20px rgba(1, 41, 112, 0.1)",
        input: "0px 0px 10px rgba(1, 41, 112, 0.3)",
      },


      
    },
  },
  plugins: [],
};
