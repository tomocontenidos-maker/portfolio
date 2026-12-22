const fs = require("fs");

fs.rmSync("_site", { recursive: true, force: true });
