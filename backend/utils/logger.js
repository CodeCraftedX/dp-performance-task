const fs = require("fs");
const path = require("path");

const logsDir = path.join(__dirname, "..", "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const logFile = path.join(logsDir, "app.log");
const errorFile = path.join(logsDir, "error.log");

// logger implementation
const logger = {
  log: (level, message, meta = {}) => {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      ...meta,
    };

    const logString = JSON.stringify(logEntry) + "\n";

    // Console output for development
    if (process.env.NODE_ENV !== "production") {
      console.log(`[${timestamp}] ${level.toUpperCase()}: ${message}`, meta);
    }

    // Write to file
    fs.appendFileSync(logFile, logString);

    // Write errors to separate file
    if (level === "error") {
      fs.appendFileSync(errorFile, logString);
    }
  },

  info: (message, meta = {}) => {
    logger.log("info", message, meta);
  },

  warn: (message, meta = {}) => {
    logger.log("warn", message, meta);
  },

  error: (message, meta = {}) => {
    logger.log("error", message, meta);
  },

  debug: (message, meta = {}) => {
    if (process.env.NODE_ENV === "development") {
      logger.log("debug", message, meta);
    }
  },
};

module.exports = logger;
