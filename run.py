import subprocess
import sys
import os
import time

def kill_node_processes():
    print("Cleaning up existing Node.js processes...")
    try:
        # Windows command to forcefully kill all node.exe processes
        # CREATE_NO_WINDOW prevents a brief cmd popup
        result = subprocess.run(
            ['taskkill', '/F', '/IM', 'node.exe'], 
            capture_output=True, 
            text=True,
            creationflags=subprocess.CREATE_NO_WINDOW
        )
        if result.returncode == 0 or "not found" in result.stderr.lower() or "no tasks" in result.stderr.lower():
            print("Cleared existing Node.js processes.")
        else:
            print(f"Info: {result.stderr.strip()}")
    except Exception as e:
        print(f"Could not check/kill Node processes: {e}")
    
    # Give the OS a moment to fully release the ports
    time.sleep(2)

def main():
    print("\nStarting Warehouse-for-you application...")
    
    # 1. Force kill any stuck node processes first
    kill_node_processes()
    
    base_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.join(base_dir, 'backend')
    frontend_dir = os.path.join(base_dir, 'frontend')
    
    processes = []

    try:
        print("Starting Backend (NestJS) on port 3002...")
        backend_process = subprocess.Popen(
            ['npm', 'run', 'start:dev'],
            cwd=backend_dir,
            shell=True
        )
        processes.append(backend_process)

        # Give backend a slight head start to initialize Prisma
        time.sleep(3)
        
        print("Starting Frontend (Next.js) on port 3000...")
        frontend_process = subprocess.Popen(
            ['npm', 'run', 'dev'],
            cwd=frontend_dir,
            shell=True
        )
        processes.append(frontend_process)

        print("\nBoth services are starting up.")
        print("   Frontend: http://localhost:3000")
        print("   Backend:  http://localhost:3002/api")
        print("   Press Ctrl+C to stop all services.\n")

        for p in processes:
            p.wait()

    except KeyboardInterrupt:
        print("\nShutting down services...")
        for p in processes:
            if p.poll() is None:
                p.terminate()
        
        # Clean up any remaining node processes on exit
        kill_node_processes()
        print("All services stopped cleanly.")
    except Exception as e:
        print(f"❌ An error occurred: {e}")
        for p in processes:
            if p.poll() is None:
                p.terminate()

if __name__ == "__main__":
    main()
