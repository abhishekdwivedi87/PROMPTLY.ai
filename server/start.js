import { spawn, execFileSync } from "child_process";
import net from "net";

const port = Number(process.env.PORT || 5000);

const isPortFree = async (targetPort) => {
  return await new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => {
      server.close(() => resolve(true));
    });
    server.listen(targetPort, "127.0.0.1");
  });
};

const killProcessOnPort = (targetPort) => {
  if (process.platform === "win32") {
    try {
      execFileSync("powershell", [
        "-NoProfile",
        "-Command",
        `Get-NetTCPConnection -LocalPort ${targetPort} -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | ForEach-Object { if ($_ -and $_ -ne 0) { Stop-Process -Id $_ -Force } }`,
      ], { stdio: "ignore" });
    } catch {
      // Ignore and continue; the next check will tell us whether the port is free.
    }
  }
};

const main = async () => {
  if (!(await isPortFree(port))) {
    console.log(`Port ${port} is already in use. Clearing the existing process and restarting...`);
    killProcessOnPort(port);
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }

  if (!(await isPortFree(port))) {
    console.error(`Port ${port} is still busy. Please stop the other server instance and try again.`);
    process.exit(1);
  }

  const child = spawn(process.execPath, ["index.js"], {
    stdio: "inherit",
    env: { ...process.env, PORT: String(port) },
  });

  child.on("exit", (code) => {
    process.exit(code ?? 0);
  });
};

main();
