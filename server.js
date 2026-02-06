const express = require("express");
const fs = require("fs/promises");
const path = require("path");

const app = express();
const PORT = 3000;

function shouldFail(req) {
  return String(req.query.fail).toLowerCase() === "true";
}

//  Step 3: callback-based "API call" 
function simulateApiCallCallback(fail, callback) {
  setTimeout(() => {
    if (fail) return callback(new Error("Simulated API error (callback)"));

    const data = { id: 1, name: "Karen" }; 
    callback(null, data);
  }, 1000);
}

//  Step 4: Promise-based "API call" 
function simulateApiCallPromise(fail) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (fail) return reject(new Error("Simulated API error (promise)"));

      const data = { id: 1, name: "Karen" }; 
      resolve(data);
    }, 1000);
  });
}

//  Step 6: simulateDelay(ms) helper 
function simulateDelay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 7) /callback
app.get("/callback", (req, res, next) => {
  const fail = shouldFail(req);

  simulateApiCallCallback(fail, (err, data) => {
    if (err) return next(err);
    res.json({ method: "callback", data });
  });
});

// 7) /promise
app.get("/promise", (req, res, next) => {
  const fail = shouldFail(req);

  simulateApiCallPromise(fail)
    .then((data) => res.json({ method: "promise", data }))
    .catch((err) => next(err));
});

// 7) /async
app.get("/async", async (req, res, next) => {
  const fail = shouldFail(req);

  try {
    const data = await simulateApiCallPromise(fail);
    res.json({ method: "async/await", data });
  } catch (err) {
    next(err);
  }
});

// 5) /file (fs.promises)
app.get("/file", async (req, res, next) => {
  const fail = shouldFail(req);

  try {
    if (fail) throw new Error("Simulated file read error");

    const filePath = path.join(__dirname, "data.txt");
    const contents = await fs.readFile(filePath, "utf8");

    res.json({ method: "fs.promises", file: "data.txt", contents });
  } catch (err) {
    next(err);
  }
});

// 6) /chain (login -> fetch -> render)
app.get("/chain", async (req, res, next) => {
  const fail = shouldFail(req);

  try {
    const steps = [];

    // Step A: login
    await simulateDelay(300);
    if (fail) throw new Error("Simulated chain error during login");
    steps.push("Login complete");

    // Step B: fetch
    await simulateDelay(400);
    await simulateApiCallPromise(false); // keep false so this part always works
    steps.push("Fetched user data");

    // Step C: render
    await simulateDelay(300);
    steps.push("Rendered UI");

    res.json({ steps });
  } catch (err) {
    next(err);
  }
});

// ERROR HANDLER
app.use((err, req, res, next) => {
  res.status(500).json({
    error: err.message,
  });
});

// START SERVER
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});