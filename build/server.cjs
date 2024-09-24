"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const path_1 = __importDefault(require("path"));
const app = (0, express_1.default)();
const port = 8090;
// Serve static files from the "build" directory
app.use(express_1.default.static(path_1.default.join(__dirname, "../build")));
// Handle all routes and send back the index.html from the "build" directory
app.get("*", (req, res) => {
    res.sendFile(path_1.default.join(__dirname, "../build", "index.html"));
});
// Start the server
app.listen(port, "0.0.0.0", () => {
    console.log(`Server is listening on port ${port}`);
});
