const { execSync } = require('child_process');

const port = process.env.PORT || 5000;

const freePort = () => {
  try {
    if (process.platform === 'win32') {
      const output = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
      const pids = new Set();

      output.split('\n').forEach((line) => {
        if (line.includes('LISTENING')) {
          const parts = line.trim().split(/\s+/);
          const pid = parts[parts.length - 1];
          if (pid && pid !== '0') {
            pids.add(pid);
          }
        }
      });

      pids.forEach((pid) => {
        try {
          execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
          console.log(`✅ Freed port ${port} (stopped PID ${pid})`);
        } catch {
          // Process may have already exited
        }
      });
    } else {
      execSync(`lsof -ti:${port} | xargs kill -9`, { stdio: 'ignore', shell: true });
      console.log(`✅ Freed port ${port}`);
    }
  } catch {
    // Port is already free
  }
};

freePort();
