import crypto from 'crypto';
import net from 'net';
import path from 'path';
import { spawn, type ChildProcess } from 'child_process';
import { fileURLToPath } from 'url';
import { GenericContainer, Network, Wait, type StartedNetwork, type StartedTestContainer } from 'testcontainers';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MCP_SERVER_DIR = path.resolve(__dirname, '../..');

let network: StartedNetwork;
let pgContainer: StartedTestContainer;
let minioContainer: StartedTestContainer;
let plankaContainer: StartedTestContainer;
let mcpProcess: ChildProcess;

// Minimal custom terms file — no [confirmations]:: section means no checkbox required.
// Content is deterministic so we can pre-compute the SHA-256.
const TERMS_CONTENT = '# Test Instance Terms\n\nThis is an automated test environment. No terms apply.\n';
export const TERMS_SIGNATURE = crypto.createHash('sha256').update(TERMS_CONTENT).digest('hex');

function findFreePort(): Promise<number> {
    return new Promise((resolve, reject) => {
        const server = net.createServer();
        server.listen(0, () => {
            const port = (server.address() as net.AddressInfo).port;
            server.close(() => resolve(port));
        });
        server.on('error', reject);
    });
}

async function waitForHttp(url: string, timeoutMs: number): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
        try {
            const res = await fetch(url);
            if (res.ok) return;
        } catch {
            // not ready yet
        }
        await new Promise((r) => setTimeout(r, 300));
    }
    throw new Error(`Timed out waiting for ${url}`);
}

export async function setup() {
    network = await new Network().start();

    // 1. PostgreSQL — trust auth, matches deploy config
    pgContainer = await new GenericContainer('postgres:16-alpine')
        .withNetwork(network)
        .withNetworkAliases('postgres')
        .withEnvironment({
            POSTGRES_DB: 'planka',
            POSTGRES_HOST_AUTH_METHOD: 'trust',
        })
        .withExposedPorts(5432)
        .withWaitStrategy(Wait.forLogMessage('database system is ready to accept connections'))
        .start();

    // Create a separate database for the MCP server's own metadata
    await pgContainer.exec(['psql', '-U', 'postgres', '-c', 'CREATE DATABASE charlieplan;']);

    // 2. MinIO
    minioContainer = await new GenericContainer('minio/minio:latest')
        .withNetwork(network)
        .withNetworkAliases('minio')
        .withCommand(['server', '/data', '--console-address', ':9001'])
        .withEnvironment({
            MINIO_ROOT_USER: 'minioadmin',
            MINIO_ROOT_PASSWORD: 'minioadmin',
        })
        .withExposedPorts(9000)
        .withWaitStrategy(Wait.forHttp('/minio/health/live', 9000))
        .start();

    // Create the planka bucket that Planka requires
    await minioContainer.exec(['mc', 'alias', 'set', 'local', 'http://localhost:9000', 'minioadmin', 'minioadmin']);
    await minioContainer.exec(['mc', 'mb', 'local/planka']);

    // 3. Planka — inject our known terms file so the SHA-256 is deterministic
    plankaContainer = await new GenericContainer('ghcr.io/plankanban/planka:2.0.1')
        .withNetwork(network)
        .withNetworkAliases('planka')
        .withEnvironment({
            BASE_URL: 'http://localhost:1337',
            DATABASE_URL: 'postgresql://postgres@postgres:5432/planka',
            SECRET_KEY: 'a'.repeat(128),
            DEFAULT_ADMIN_EMAIL: 'admin@test.local',
            DEFAULT_ADMIN_PASSWORD: 'testpassword',
            DEFAULT_ADMIN_NAME: 'Admin',
            DEFAULT_ADMIN_USERNAME: 'admin',
            S3_ENDPOINT: 'http://minio:9000',
            S3_REGION: 'us-east-1',
            S3_ACCESS_KEY_ID: 'minioadmin',
            S3_SECRET_ACCESS_KEY: 'minioadmin',
            S3_BUCKET: 'planka',
            S3_FORCE_PATH_STYLE: 'true',
        })
        .withCopyContentToContainer([
            { content: TERMS_CONTENT, target: '/app/terms/custom/en-US.md' },
        ])
        .withExposedPorts(1337)
        .withWaitStrategy(Wait.forHttp('/', 1337))
        .start();

    const pgPort = pgContainer.getMappedPort(5432);
    const plankaPort = plankaContainer.getMappedPort(1337);
    const mcpPort = await findFreePort();

    process.env.VITEST_PG_PORT = String(pgPort);
    process.env.VITEST_MINIO_PORT = String(minioContainer.getMappedPort(9000));
    process.env.VITEST_PLANKA_PORT = String(plankaPort);
    process.env.VITEST_TERMS_SIGNATURE = TERMS_SIGNATURE;
    process.env.VITEST_MCP_PORT = String(mcpPort);

    // 4. MCP server — start as a local subprocess pointing at test containers
    mcpProcess = spawn('pnpm', ['exec', 'tsx', 'src/index-sse.ts'], {
        cwd: MCP_SERVER_DIR,
        env: {
            ...process.env,
            DATABASE_URL: `postgresql://postgres@localhost:${pgPort}/charlieplan`,
            PLANKA_URL: `http://localhost:${plankaPort}`,
            PORT: String(mcpPort),
        },
        stdio: 'pipe',
    });

    mcpProcess.stderr?.on('data', (d) => process.stderr.write(d));

    await waitForHttp(`http://localhost:${mcpPort}/health`, 30_000);
}

export async function teardown() {
    mcpProcess?.kill();
    await plankaContainer?.stop();
    await minioContainer?.stop();
    await pgContainer?.stop();
    await network?.stop();
}
