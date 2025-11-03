const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logDir = path.join(__dirname, '../logs');
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  getCallerInfo() {
    const stack = new Error().stack;
    const stackLines = stack.split('\n');
    
    // Skip the first 3 lines (Error, getCallerInfo, log method)
    if (stackLines.length > 3) {
      const callerLine = stackLines[3];
      const match = callerLine.match(/\((.+):(\d+):(\d+)\)/) || callerLine.match(/at (.+):(\d+):(\d+)/);
      
      if (match) {
        const filePath = match[1];
        const lineNumber = match[2];
        const fileName = path.basename(filePath);
        const functionName = this.extractFunctionName(callerLine);
        return {
          file: fileName,
          fullPath: filePath,
          line: lineNumber,
          function: functionName || 'anonymous'
        };
      }
    }
    
    return {
      file: 'unknown',
      fullPath: 'unknown',
      line: '0',
      function: 'unknown'
    };
  }

  extractFunctionName(stackLine) {
    const match = stackLine.match(/at\s+(?:(\w+)\s+\()|(\w+)\s*\(/);
    return match ? (match[1] || match[2]) : null;
  }

  formatMessage(level, message, module, file, functionName, line) {
    const datetime = new Date().toISOString().replace('T', ' ').substring(0, 23);
    return `${datetime}|${level}|${module}|${file}|${functionName}|${line}|${message}\n`;
  }

  writeToFile(level, message, module, file, functionName, line) {
    const logMessage = this.formatMessage(level, message, module, file, functionName, line);
    const logFile = path.join(this.logDir, `app-${new Date().toISOString().split('T')[0]}.log`);
    
    fs.appendFile(logFile, logMessage, (err) => {
      if (err) {
        console.error('Error writing to log file:', err);
      }
    });
    
    // Also output to console
    console.log(logMessage.trim());
  }

  log(level, message, module = '', file = '', functionName = '', line = '') {
    const caller = this.getCallerInfo();
    const finalModule = module || path.basename(caller.fullPath, path.extname(caller.fullPath));
    const finalFile = file || caller.file;
    const finalFunction = functionName || caller.function;
    const finalLine = line || caller.line;

    this.writeToFile(level, message, finalModule, finalFile, finalFunction, finalLine);
  }

  info(message, module = '', file = '', functionName = '', line = '') {
    this.log('INFO', message, module, file, functionName, line);
  }

  error(message, module = '', file = '', functionName = '', line = '') {
    this.log('ERROR', message, module, file, functionName, line);
  }

  warn(message, module = '', file = '', functionName = '', line = '') {
    this.log('WARN', message, module, file, functionName, line);
  }

  debug(message, module = '', file = '', functionName = '', line = '') {
    this.log('DEBUG', message, module, file, functionName, line);
  }
}

module.exports = new Logger();

