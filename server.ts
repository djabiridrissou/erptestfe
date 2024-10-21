import express from "express";
import path from "path";
import dotenv from "dotenv";
dotenv.config();

const app = express();
<<<<<<< HEAD
const port = 8892;
=======

<<<<<<< HEAD
const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 8890;
>>>>>>> d3fe86141f2f08649ce3f0e55913cfbb2c5fd07d
=======
const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 8070;
>>>>>>> ae61c62a478b5953562e971321554e49a073dadd

// Serve static files from the "build" directory
app.use(express.static(path.join(__dirname, "../build")));

// Handle all routes and send back the index.html from the "build" directory
app.get("*", (req, res) => {
});

// Start the server
app.listen(port, "0.0.0.0", () => {
  console.log(`Server is listening on port ${port}`);
});

//