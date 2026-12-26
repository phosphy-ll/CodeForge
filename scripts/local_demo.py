"""Windows demo launcher. All state, logs and credentials stay outside the checkout."""
import asyncio
import json
import os
from pathlib import Path
import secrets
import shutil
import socket
import subprocess
import sys
import time
from datetime import date, datetime, timezone
from filecmp import cmp
from urllib.error import URLError
from urllib.request import ProxyHandler, build_opener

ROOT = Path(__file__).resolve().parents[1]
HOME = Path(os.environ["LOCALAPPDATA"]) / "CodeForgeDemo"
DATA = HOME / "pgdata"
WEB = HOME / "web"
DB = "codeforge_demo"
HOST = "127.0.0.1"
PORT = 55431
HTTP = build_opener(ProxyHandler({}))
WINDOWS_ENV = ("SystemRoot", "ComSpec", "PATH", "PATHEXT", "USERPROFILE", "APPDATA",
               "LOCALAPPDATA", "ProgramFiles", "ProgramFiles(x86)", "TEMP", "TMP",
               "HOMEDRIVE", "HOMEPATH", "OS", "NUMBER_OF_PROCESSORS")


def environment():
    # Never inherit a developer's DATABASE_URL, service keys or proxy settings.
    env = {key: os.environ[key] for key in WINDOWS_ENV if key in os.environ}
    keys = HOME / "credentials.json"
    if not keys.exists():
        keys.write_text(json.dumps({name: secrets.token_hex(24) for name in
                                    ("pg", "login", "access", "refresh", "email", "reset", "cron", "webhook")}))
    values = json.loads(keys.read_text())
    env.update(
        PYTHONPATH=str(ROOT), ENVIRONMENT="dev", DEBUG="false",
        DATABASE_URL=f"postgresql+asyncpg://{DB}:{values['pg']}@{HOST}:{PORT}/{DB}",
        PGPASSWORD=values["pg"], ACCESS_TOKEN_SECRET_KEY=values["access"],
        REFRESH_TOKEN_SECRET_KEY=values["refresh"], EMAIL_TOKEN_SECRET_KEY=values["email"],
        RESET_TOKEN_SECRET_KEY=values["reset"], CRON_SECRET=values["cron"],
        POLAR_WEBHOOK_SECRET=values["webhook"], OPENAI_API_KEY="sk-local-demo",
        EMAIL_FROM="noreply@example.com", SMTP_HOST=HOST, SMTP_PORT="1", SMTP_USER="demo",
        SMTP_PASSWORD=secrets.token_hex(16),
        POLAR_ACCESS_TOKEN="local-demo", FRONTEND_URL=f"http://{HOST}:3100",
        NEXT_PUBLIC_CODEFORGE_DEMO="1", NEXT_PUBLIC_API_URL="/api/v1", NEXT_TELEMETRY_DISABLED="1",
    )
    for tier in ("STARTER", "PLUS", "ULTRA", "BETA"):
        env[f"POLAR_{tier}_PRODUCT_ID"] = "local-" + tier.lower()
    return env, values["login"]


def prepare_db(env):
    pg = Path(os.environ["ProgramFiles"]) / "PostgreSQL"
    version = DATA / "PG_VERSION"
    bins = sorted(pg.glob("*/bin/pg_ctl.exe"), reverse=True)
    if version.is_file():
        bins = [path for path in bins if path.parents[1].name == version.read_text().strip()]
    if not bins:
        raise SystemExit("Install PostgreSQL for Windows first.")
    folder = bins[0].parent

    def run(tool, *args, **options):
        return subprocess.run([folder / (tool + ".exe"), *args], cwd=HOME, env=env, **options)

    if not DATA.exists():
        password = HOME / "init-password"
        password.write_text(env["PGPASSWORD"])
        try:
            run("initdb", "-D", DATA, "-U", DB, "--locale=C", "--encoding=UTF8",
                "--auth=scram-sha-256", f"--pwfile={password}", check=True)
        finally:
            password.unlink(missing_ok=True)
    if run("pg_ctl", "-D", DATA, "status", stdout=subprocess.DEVNULL).returncode:
        run("pg_ctl", "-D", DATA, "-l", HOME / "postgres.log", "-o", f"-h {HOST} -p {PORT}",
            "-w", "start", check=True)
    options = ["-h", HOST, "-p", str(PORT), "-U", DB, "-w"]
    result = run("psql", *options, "-X", "-d", "postgres", "-Atc",
                 "SELECT current_setting('data_directory'), EXISTS(SELECT 1 FROM pg_database "
                 "WHERE datname='codeforge_demo')", check=True, stdout=subprocess.PIPE, text=True)
    directory, exists = result.stdout.strip().split("|")
    if Path(directory).resolve() != DATA.resolve():
        raise SystemExit("Unexpected database cluster. Refusing to migrate.")
    if exists == "f":
        run("createdb", *options, DB, check=True)
    subprocess.run([sys.executable, "-m", "alembic", "-c", ROOT / "alembic.ini", "upgrade", "head"],
                   cwd=HOME, env=env, check=True)


async def seed(password):
    from sqlalchemy import select
    from app.core.security import hash_password, verify_password
    from app.db.session import AsyncSessionLocal, engine
    from app.models import DailyPlan, DailyPlanTask, Goal, Milestone, Task, TaskSubmission, User

    async with AsyncSessionLocal.begin() as db:
        user = await db.scalar(select(User).where(User.username == "LibraryDemo"))
        if user is None:
            user = User(email=f"demo-{secrets.token_hex(5)}@example.com", username="LibraryDemo",
                        hashed_password=hash_password(password),
                        is_email_verified=True, timezone="UTC")
            db.add(user)
            await db.flush()
            goal = Goal(user_id=user.id, title="Build a Python library API", language="python",
                        goal_type="build_project", declared_level="beginner", effective_level="beginner",
                        learning_style="project_based", accountability_mode="normal", target_months=3)
            db.add(goal)
            await db.flush()
            milestone = Milestone(goal_id=goal.id, title="Library API foundations", order=1,
                                  status="in_progress")
            db.add(milestone)
            await db.flush()
            tasks = [
                Task(milestone_id=milestone.id, title=title, description=description, task_type=kind,
                     verification_type=proof, status=status, skill_tag="REST", reward_points=20,
                     estimated_minutes=25, difficulty=2)
                for title, description, kind, proof, status in [
                    ("Review REST conventions", "Explain how GET differs from POST.",
                     "learning", "text", "verified"),
                    ("Model the book catalog", "Define a Python book model with a title and ISBN.",
                     "coding", "code", "available"),
                    ("Design a library endpoint", "Build a GET endpoint returning the catalog.",
                     "build", "mixed", "available"),
                ]
            ]
            db.add_all(tasks)
            await db.flush()
            db.add(TaskSubmission(user_id=user.id, task_id=tasks[0].id, attempt_number=1,
                                  status="verified", score=94, earned_points=20, reviewer_type="ai",
                                  content_text="GET reads the catalog. POST adds a new book.",
                                  feedback="Demo review: clear distinction between reading and creating.",
                                  reviewed_at=datetime.now(timezone.utc)))
        else:
            if not verify_password(password, user.hashed_password):
                raise SystemExit("Demo account and local credentials differ.")
            goal = await db.scalar(select(Goal).where(Goal.user_id == user.id, Goal.status == "active"))
            if not goal:
                return user.email
            tasks = (await db.scalars(select(Task).join(Milestone).where(Milestone.goal_id == goal.id)
                                      .order_by(Task.id).limit(3))).all()
        today = await db.scalar(select(DailyPlan).where(DailyPlan.user_id == user.id,
                                                        DailyPlan.plan_date == date.today()))
        if not today:
            plan = DailyPlan(user_id=user.id, goal_id=goal.id, plan_date=date.today(), source="demo")
            db.add(plan)
            await db.flush()
            db.add_all([DailyPlanTask(daily_plan_id=plan.id, task_id=task.id, order=index)
                        for index, task in enumerate(tasks, 1)])
        email = user.email
    await engine.dispose()
    return email


def prepare_web(env):
    source = ROOT / "codeforge-frontend"
    WEB.mkdir(exist_ok=True)

    def copy_changed(original, destination):
        if not Path(destination).is_file() or not cmp(original, destination, shallow=False):
            shutil.copy2(original, destination)

    for folder in ("src", "public"):
        shutil.copytree(source / folder, WEB / folder, dirs_exist_ok=True, copy_function=copy_changed)
    lock = "package-lock.json"
    install = not (WEB / "node_modules/next").exists() or not (WEB / lock).exists()
    if not install:
        install = (WEB / lock).read_bytes() != (source / lock).read_bytes()
    for name in ("package.json", lock, "tsconfig.json", "next.config.ts", "postcss.config.mjs",
                 "sentry.server.config.ts", "sentry.edge.config.ts"):
        copy_changed(source / name, WEB / name)
    if install:
        subprocess.run(["npm.cmd", "ci", "--prefer-offline", "--no-audit", "--no-fund"],
                       cwd=WEB, env=env, check=True)


def start(name, port, path, command, cwd, env):
    url = f"http://{HOST}:{port}{path}"
    pidfile = HOME / f"{name}.pid"
    with socket.socket() as sock:
        occupied = sock.connect_ex((HOST, port)) == 0
    if occupied:
        # A stale PID file must never authorize probing an unrelated local service.
        if not pidfile.exists():
            raise SystemExit(f"Port {port} occupied. Refusing to use another service.")
        pid = int(pidfile.read_text())
        query = (
            f"$listener = Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort {port} -State Listen -ErrorAction SilentlyContinue; "
            "if (!$listener) {Start-Sleep 3; "
            f"$listener = Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort {port} -State Listen}}; "
            "$owner = Get-CimInstance Win32_Process -Filter ('ProcessId=' + $listener.OwningProcess); "
            f"if ($owner.ProcessId -ne {pid} -and $owner.ParentProcessId -ne {pid}) {{exit 1}}"
        )
        subprocess.run(["powershell.exe", "-NoProfile", "-Command", query], env=env, check=True)
        process = None
    else:
        with (HOME / f"{name}.log").open("wb") as log:
            process = subprocess.Popen(command, env=env, cwd=cwd, stdin=subprocess.DEVNULL,
                                       stdout=log, stderr=subprocess.STDOUT,
                                       creationflags=subprocess.CREATE_NO_WINDOW | subprocess.CREATE_NEW_PROCESS_GROUP)
        pidfile.write_text(str(process.pid))
    for _ in range(150):
        if process and process.poll() is not None:
            break
        try:
            with HTTP.open(url, timeout=5) as response:
                if response.status == 200:
                    return
        except (URLError, TimeoutError):
            time.sleep(1)
    raise SystemExit(f"Check {HOME / (name + '.log')}")


def main():
    HOME.mkdir(exist_ok=True)
    env, password = environment()
    prepare_db(env)
    os.environ.clear()
    os.environ.update(env)
    os.chdir(HOME)
    sys.path.insert(0, str(ROOT))
    email = asyncio.run(seed(password))
    start("backend", 8100, "/", [sys.executable, "-m", "uvicorn", "app.main:app",
                                  "--host", HOST, "--port", "8100"], HOME, env)
    web_env = {key: value for key, value in env.items()
               if key in WINDOWS_ENV or key.startswith("NEXT_")}
    prepare_web(web_env)
    start("frontend", 3100, "/login", ["node", "node_modules/next/dist/bin/next", "dev",
                                       "--webpack", "--hostname", HOST, "--port", "3100"], WEB, web_env)
    print(f"http://{HOST}:3100/login\n{email}\n{password}")


if __name__ == "__main__":
    main()
