import type { DocChapter } from './docsData';

export const DOC_CHAPTERS_EN: DocChapter[] = [
  {
    id: 'overview',
    category: 'Démarrage',
    title: 'Overview',
    subtitle:
      'Asynchronous C++20 server framework for M2M, built on Linux io_uring and coroutines with zero mutexes on the critical path.',
    sourceFile: 'README.md',
    readTime: '3 min',
    blocks: [
      { type: 'h2', id: 'pourquoi-servd', text: 'Why servd?' },
      {
        type: 'p',
        text: 'servd is a C++20 framework built for low-latency M2M (Machine-to-Machine), IoT, and distributed servers. It builds directly on io_uring (Linux >= 5.1) and C++20 coroutines to deliver maximum throughput with a clean, linear programming model.',
      },
      { type: 'h2', id: 'fonctionnalites-cles', text: 'Key Capabilities' },
      {
        type: 'table',
        headers: ['Capability', 'Implementation'],
        rows: [
          ['Binary protocol', 'Compact 16-byte header, raw payload via std::span with zero copy or parsing'],
          ['Unified transports', 'TCP (binary or text), UDP, and Unix sockets on a single io_uring event loop'],
          ['O(1) routing', 'Direct indexing by command_id in a fixed 65,536-entry array'],
          ['End-to-end encryption', 'Ephemeral X25519 key exchange + AES-256-GCM powered by Botan 3'],
          ['Auth & Sessions', 'Injectable IAuthenticator and ISessionStore strategies'],
          ['Server messaging', 'Mid-request push (push_event), targeted broadcast, and periodic tasks'],
          ['Modern concurrency', 'when_all(), co_start(), and optional ThreadPool via IORING_OP_NOP'],
          ['LAN discovery', 'Automatic UDP broadcast discovery and server response (13-byte packet)'],
        ],
      },
      { type: 'h2', id: 'prerequis-systeme', text: 'System Requirements' },
      {
        type: 'table',
        headers: ['Component', 'Version / Detail'],
        rows: [
          ['OS', 'Linux >= 5.1 (required for io_uring)'],
          ['Compiler', 'GCC >= 11 or Clang >= 14 (full C++20 coroutine support)'],
          ['Dependencies', 'liburing-dev, libbotan-3-dev (Botan >= 3.0), CMake >= 3.16'],
          ['Runtime privileges', 'CAP_NET_ADMIN or root for UDP broadcast discovery'],
        ],
      },
    ],
  },
  {
    id: 'getting-started',
    category: 'Démarrage',
    title: 'Quick Start',
    subtitle: 'Build servd and launch your first asynchronous TCP/UDP server in under five minutes.',
    sourceFile: 'getting-started.md',
    readTime: '4 min',
    blocks: [
      { type: 'h2', id: 'installation-deps', text: '1. Install Dependencies' },
      {
        type: 'code',
        language: 'bash',
        filename: 'Debian / Ubuntu',
        code: `sudo apt update
sudo apt install cmake g++ libbotan-3-dev liburing-dev`,
      },
      { type: 'h2', id: 'compilation', text: '2. Build the Project' },
      {
        type: 'code',
        language: 'bash',
        filename: 'shell',
        code: `git clone <url> servd
cd servd
cmake -B build && cmake --build build`,
      },
      {
        type: 'p',
        text: 'Building produces two targets: the sample executable build/servd and the static library build/libservd_core.a ready to link.',
      },
      { type: 'h2', id: 'premier-serveur', text: '3. First Server (app/main.cpp)' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'app/main.cpp',
        code: `#include <servd/Server.hpp>
#include <Logger/Logger.hpp>

using namespace servd;

constexpr uint16_t CMD_PING = 0x01;

int main() {
    Server app;

    app.enable_tcp(8080)
       .add_command(CMD_PING, [](Context& ctx) -> Task<ResponseFrame> {
            LOG(INFO, "PING received on transport %d", (int)ctx.current_transport());
            auto span = ctx.payload();
            std::vector<std::byte> echo(span.begin(), span.end());
            co_return ResponseFrame{ 0, std::move(echo) };
       });

    app.init();
    app.run();
}`,
      },
      { type: 'h2', id: 'execution-test', text: '4. Run & Test' },
      {
        type: 'code',
        language: 'bash',
        filename: 'shell',
        code: `cmake -B build && cmake --build build
sudo ./build/servd

# In a second terminal:
python3 examples/client_test.py`,
      },
      {
        type: 'p',
        text: 'The client_test.py script sends CMD_PING (0x01), verifies the response, triggers CMD_LOGIN (0x02), and stays connected to print server push notifications.',
      },
    ],
  },
  {
    id: 'integration',
    category: 'Démarrage',
    title: 'CMake Integration',
    subtitle: 'Link servd::servd_core into your C++20 project using CPM.cmake, find_package, or add_subdirectory.',
    sourceFile: 'integration.md',
    readTime: '3 min',
    blocks: [
      { type: 'h2', id: 'methode-cmake', text: 'Choose an Integration Method' },
      { type: 'widget', kind: 'cmake-selector' },
      { type: 'h2', id: 'headers-publics', text: 'Available Public Headers' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'include/servd/',
        code: `#include <servd/Server.hpp>        // Main Server class
#include <servd/Protocol.hpp>      // FrameHeader, enums, discovery packets
#include <servd/Context.hpp>       // Request context and property bag
#include <servd/Task.hpp>          // Task<T>, when_all(), co_start() coroutines
#include <servd/ThreadPool.hpp>    // Worker thread pool for blocking calls
#include <servd/interfaces/*.hpp>  // IAuthenticator, ISessionStore, IConnection, Session
#include <servd/auth/*.hpp>        // DefaultAuthenticator
#include <servd/store/*.hpp>       // InMemorySessionStore
#include <servd/crypto/*.hpp>      // AesGcm, X25519, Rng (Botan 3)
#include <Logger/Logger.hpp>       // ANSI / file logger`,
      },
      { type: 'h2', id: 'structure-minimale', text: 'Minimal Project Layout' },
      {
        type: 'code',
        language: 'cmake',
        filename: 'CMakeLists.txt',
        code: `cmake_minimum_required(VERSION 3.16)
project(my_app CXX)
set(CMAKE_CXX_STANDARD 20)

find_package(servd REQUIRED)
add_executable(my_app src/main.cpp)
target_link_libraries(my_app PRIVATE servd::servd_core)`,
      },
    ],
  },
  {
    id: 'commands',
    category: 'Guides',
    title: 'Commands & Routing',
    subtitle: 'Define O(1)-routed coroutine handlers, chain transport constraints, and use Context.',
    sourceFile: 'guide/commands.md',
    readTime: '5 min',
    blocks: [
      { type: 'h2', id: 'enregistrer-commande', text: 'Register a Command' },
      {
        type: 'p',
        text: 'Each incoming frame is routed to its handler in O(1) constant time via its command_id (uint16_t). Every handler is a coroutine returning Task<ResponseFrame>.',
      },
      {
        type: 'code',
        language: 'cpp',
        filename: 'handler.cpp',
        code: `Server app;

app.add_command(0x01, [](Context& ctx) -> Task<ResponseFrame> {
    // ctx.header()            -> const FrameHeader&
    // ctx.payload()           -> std::span<const std::byte>
    // ctx.session()           -> Session&
    // ctx.current_transport() -> TransportType (TCP / UDP / UNIX)
    co_return ResponseFrame{ 0, /* payload */ };
});`,
      },
      { type: 'h2', id: 'contraintes-endpoint', text: 'Fluent Endpoint Constraints' },
      {
        type: 'p',
        text: 'add_command() returns a reference to the created Endpoint so you can chain authentication or transport restrictions.',
      },
      {
        type: 'code',
        language: 'cpp',
        filename: 'constraints.cpp',
        code: `app.add_command(CMD_SECRET, handler)
    .require_auth()   // Rejects if IAuthenticator::authenticate(ctx) returns false
    .tcp_only();      // Restricts to TCP transport (.udp_only() also available)`,
      },
      { type: 'h2', id: 'utiliser-context', text: 'Using Context & Property Bag' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'context.cpp',
        code: `// Read header and zero-copy payload
const FrameHeader& hdr = ctx.header();
uint16_t cmd = hdr.command_id;
uint64_t sid = hdr.session_id;
bytes data = ctx.payload();

// Property bag (std::any) to pass data between authenticator and handler
ctx.set<std::string>("role", "admin");
const std::string* role = ctx.get_if<std::string>("role"); // nullptr if absent
auto exact_role = ctx.get<std::string>("role");            // throws bad_any_cast if absent

// Push an unsolicited event to the current client
co_await ctx.push_event(CMD_ALERT, alert_bytes);`,
      },
      { type: 'h2', id: 'noms-mode-texte', text: 'Text Aliases for Debug Mode' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'text_names.cpp',
        code: `app.add_command_name("PING", CMD_PING);
app.add_command_name("LOGIN", CMD_LOGIN);`,
      },
      {
        type: 'p',
        text: 'In text mode, clients can send "PING 0\\npayload\\n" instead of the numeric command identifier.',
      },
    ],
  },
  {
    id: 'authentication',
    category: 'Guides',
    title: 'Authentication',
    subtitle: 'Inject custom authentication logic using the Strategy pattern and the IAuthenticator interface.',
    sourceFile: 'guide/authentication.md',
    readTime: '4 min',
    blocks: [
      { type: 'h2', id: 'default-auth', text: 'Default Behavior' },
      {
        type: 'p',
        text: 'When no custom authenticator is provided, servd uses DefaultAuthenticator, which checks session.is_authenticated() == true on routes marked with .require_auth(). Routes without .require_auth() are public.',
      },
      {
        type: 'code',
        language: 'cpp',
        filename: 'auth_route.cpp',
        code: `app.add_command(CMD_ADMIN, admin_handler)
   .require_auth();`,
      },
      { type: 'h2', id: 'custom-auth', text: 'Implementing a Custom IAuthenticator' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'MyAuth.hpp',
        code: `#include <servd/interfaces/IAuthenticator.hpp>

class MyAuth : public servd::IAuthenticator {
public:
    Task<bool> authenticate(servd::Context& ctx) override {
        auto payload = ctx.payload();
        std::string token(reinterpret_cast<const char*>(payload.data()), payload.size());

        if (token == "secret") {
            ctx.session().set_authenticated(true, "admin");
            ctx.set<std::string>("role", "admin"); // passed to handler via Context
            co_return true;
        }
        co_return false;
    }
};

// Inject in main()
app.set_authenticator(std::make_shared<MyAuth>());`,
      },
      { type: 'h2', id: 'flux-auth', text: 'Typical Execution Flow' },
      {
        type: 'list',
        items: [
          '1. The client sends CMD_LOGIN with credentials; the handler calls ctx.session().set_authenticated(true, "alice").',
          '2. The client calls a route protected with .require_auth().',
          '3. The framework awaits authenticator_->authenticate(ctx) before running the handler.',
          '4. If authenticate() returns false, the command is rejected and dropped; if true, values stored via ctx.set<T>() are readable inside the handler.',
        ],
      },
    ],
  },
  {
    id: 'encryption',
    category: 'Guides',
    title: 'X25519 + AES-GCM Encryption',
    subtitle: 'Transparent per-session end-to-end encryption powered by Botan 3, with zero OpenSSL dependency.',
    sourceFile: 'guide/encryption.md',
    readTime: '5 min',
    blocks: [
      { type: 'h2', id: 'principe-crypto', text: 'Transparent Operation' },
      {
        type: 'p',
        text: 'servd includes optional per-session authenticated encryption combining ephemeral X25519 key exchange and AES-256-GCM (Botan 3). Once a client completes the handshake, encrypted frames are automatically decrypted, dispatched to the inner handler, and their responses are re-encrypted before sending.',
      },
      { type: 'h2', id: 'commandes-reservees', text: 'Reserved Commands' },
      {
        type: 'table',
        headers: ['Hex ID', 'Constant', 'Role'],
        rows: [
          ['0x00F0', 'CMD_KEY_EXCHANGE', 'X25519 public key exchange (32 bytes)'],
          ['0x00F1', 'CMD_ENCRYPTED_MESSAGE', 'Encrypted frame [12B IV][16B Tag][Ciphertext]'],
          ['0x00F0–0x00FF', 'Reserved range', 'Do not use for application commands'],
        ],
      },
      { type: 'h2', id: 'handshake-etapes', text: 'Handshake Steps' },
      {
        type: 'list',
        items: [
          '1. The client generates an ephemeral X25519 keypair and sends CMD_KEY_EXCHANGE (0x00F0) with its raw 32-byte public key.',
          '2. The server generates its X25519 keypair, computes the shared secret, stores the AES-256 key on the session (session.set_aes_key()), and returns its 32-byte public key.',
          '3. The client derives the identical AES-256 key locally (no secret key ever crosses the wire).',
          '4. Subsequent messages are wrapped in CMD_ENCRYPTED_MESSAGE (0x00F1) with a 12-byte random nonce from getrandom and a 16-byte GCM authentication tag.',
        ],
      },
      { type: 'h2', id: 'client-python-crypto', text: 'Client Implementation (Python)' },
      {
        type: 'code',
        language: 'python',
        filename: 'examples/test_encryption.py',
        code: `from cryptography.hazmat.primitives.asymmetric import x25519
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
import os, struct, hashlib

# 1. X25519 Handshake
client_priv = x25519.X25519PrivateKey.generate()
client_pub = client_priv.public_key().public_bytes_raw()
# Send CMD_KEY_EXCHANGE (0x00F0) with client_pub (32 bytes)
# Receive server_pub_bytes (32 bytes)

server_pub = x25519.X25519PublicKey.from_public_bytes(server_pub_bytes)
shared = client_priv.exchange(server_pub)
aes_key = hashlib.sha256(shared).digest()[:32]
aesgcm = AESGCM(aes_key)

# 2. Send an encrypted application command
def send_encrypted(sock, inner_cmd, inner_payload, session_id):
    plaintext = struct.pack('<H', inner_cmd) + inner_payload
    nonce = os.urandom(12)
    ciphertext = aesgcm.encrypt(nonce, plaintext, None)
    body = nonce + ciphertext
    frame = struct.pack('<HHIQ', 0x00F1, 0, len(body), session_id)
    sock.sendall(frame + body)`,
      },
      {
        type: 'callout',
        title: 'Integrity & Forward Secrecy',
        text: 'The GCM tag is automatically verified by Botan 3: any tampered or replayed frame closes the connection immediately. Because ephemeral X25519 keys are never written to disk, forward secrecy is guaranteed.',
      },
    ],
  },
  {
    id: 'messaging',
    category: 'Guides',
    title: 'Messaging, Push & Timers',
    subtitle: 'Send unsolicited notifications, broadcast to filtered groups, and schedule periodic tasks.',
    sourceFile: 'guide/messaging.md',
    readTime: '3 min',
    blocks: [
      { type: 'h2', id: 'push-handler', text: 'Push from a Handler' },
      {
        type: 'p',
        text: 'Inside any handler, ctx.push_event() sends an asynchronous unsolicited frame to the current session client—even before the final co_return.',
      },
      {
        type: 'code',
        language: 'cpp',
        filename: 'push.cpp',
        code: `co_await ctx.push_event(CMD_NOTIF, notification_bytes);`,
      },
      { type: 'h2', id: 'broadcast-server', text: 'Targeted Send & Broadcast from Server' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'broadcast.cpp',
        code: `// To a specific session
co_await app.send_to(session_id, CMD_MSG, payload);

// To all active sessions
co_await app.broadcast(CMD_ALERT, payload);

// To sessions matching a predicate
co_await app.broadcast_if(CMD_ALERT, payload,
    [](const Session& s) { return s.is_authenticated(); }
);`,
      },
      { type: 'h2', id: 'taches-periodiques', text: 'Periodic Timers via io_uring' },
      {
        type: 'p',
        text: 'Periodic tasks run on IORING_OP_TIMEOUT inside the same event loop without spawning any extra thread.',
      },
      {
        type: 'code',
        language: 'cpp',
        filename: 'periodic.cpp',
        code: `app.add_periodic_task(std::chrono::seconds(10), [](Server& srv) -> Task<void> {
    co_await srv.broadcast(CMD_HEARTBEAT, encode("ping"));
});`,
      },
    ],
  },
  {
    id: 'sessions',
    category: 'Guides',
    title: 'Sessions & Persistence',
    subtitle: 'Automatic lifecycle keyed by session_id (uint64_t) and injectable storage via ISessionStore.',
    sourceFile: 'guide/sessions.md',
    readTime: '3 min',
    blocks: [
      { type: 'h2', id: 'api-session', text: 'Session Object API' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'session_api.cpp',
        code: `Session& session = ctx.session();

session.id();                               // uint64_t sent in FrameHeader
session.is_authenticated();                 // bool
session.set_authenticated(true, "alice");   // marks session as authenticated
session.user_identifier();                  // const std::string& -> "alice"

// Cryptographic state (after CMD_KEY_EXCHANGE handshake)
session.has_aes_key();                      // bool
session.set_aes_key(key);                   // stores 32-byte AES-256 key
session.aes_key();                          // const std::array<uint8_t, 32>&`,
      },
      { type: 'h2', id: 'session-store', text: 'Injectable Storage (ISessionStore)' },
      {
        type: 'p',
        text: 'By default, sessions live in memory via InMemorySessionStore. To persist sessions in Redis, SQLite, or on disk, implement ISessionStore:',
      },
      {
        type: 'code',
        language: 'cpp',
        filename: 'MyStore.hpp',
        code: `#include <servd/interfaces/ISessionStore.hpp>

class MyStore : public servd::ISessionStore {
public:
    Task<Session> get_or_create(uint64_t session_id) override;
    Task<void> save(const Session& session) override;
};

app.set_session_store(std::make_shared<MyStore>());`,
      },
      {
        type: 'p',
        text: 'The engine automatically calls get_or_create(session_id) before executing a handler and save(session) right afterward, preserving state across TCP reconnects and stateless UDP exchanges.',
      },
    ],
  },
  {
    id: 'discovery',
    category: 'Guides',
    title: 'LAN Discovery',
    subtitle: 'Let M2M clients automatically locate the server on the local network via UDP broadcast.',
    sourceFile: 'guide/discovery.md',
    readTime: '3 min',
    blocks: [
      { type: 'h2', id: 'config-discovery', text: 'Server-Side Setup' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'discovery.cpp',
        code: `app.enable_discovery({
    .broadcast_port = 42069,
    .magic_number = 0xCAFEBABE,       // network identifier to filter your servers
    .respond_to_clients = true,
    .active_announce_if_idle = false  // or std::chrono::seconds(30)
});`,
      },
      { type: 'h2', id: 'client-discovery', text: 'Client Probe (Python)' },
      {
        type: 'code',
        language: 'python',
        filename: 'discover.py',
        code: `import socket, struct

sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)

# CLIENT_LOOKING_FOR_SERVER request (action = 0x01)
packet = struct.pack('<IBii', 0xCAFEBABE, 0x01, -1, -1)
sock.sendto(packet, ('<broadcast>', 42069))

sock.settimeout(3)
data, addr = sock.recvfrom(1024)
magic, action, tcp_port, udp_port = struct.unpack('<IBii', data)
print(f"Server detected at {addr[0]} -> TCP:{tcp_port} UDP:{udp_port}")`,
      },
      {
        type: 'callout',
        title: 'Required Network Permissions',
        text: 'Sending and receiving UDP broadcast packets requires Linux CAP_NET_ADMIN capability or root privileges. Discovery operates strictly on the local LAN segment.',
      },
    ],
  },
  {
    id: 'configuration',
    category: 'Guides',
    title: 'Configuration, Transports & Logs',
    subtitle: 'Expose multiple simultaneous transports, load a .conf file, and configure the ANSI Logger.',
    sourceFile: 'guide/configuration.md',
    readTime: '3 min',
    blocks: [
      { type: 'h2', id: 'transports-simultanes', text: 'Simultaneous Transports' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'transports.cpp',
        code: `Server app;
app.enable_tcp(8080, ProtocolMode::BINARY);          // Binary TCP (recommended)
app.enable_tcp(8081, ProtocolMode::TEXT);            // Text TCP (netcat debug, ~10x slower)
app.enable_udp(8082);                                // UDP (always binary)
app.enable_unix_socket("/tmp/servd.sock", ProtocolMode::BINARY);
app.set_max_clients(100);                            // Immediately closes excess clients`,
      },
      { type: 'h2', id: 'fichier-conf', text: 'Configuration File (.conf)' },
      {
        type: 'code',
        language: 'ini',
        filename: 'config/servd.conf',
        code: `tcp=8080
udp=8081
unix=/tmp/servd.sock
max_clients=100
log_level=INFO
log_file=/var/log/servd.log`,
      },
      {
        type: 'code',
        language: 'cpp',
        filename: 'load_conf.cpp',
        code: `app.load_config("config/servd.conf");`,
      },
      { type: 'h2', id: 'journalisation', text: 'Logging' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'logging.cpp',
        code: `#include <Logger/Logger.hpp>

Logger::setLevel(LogLevel::DEBUG);   // DEBUG, INFO, WARN, ERROR
Logger::setLogFile("/var/log/servd.log");

LOG(INFO, "Server started on port %d", port);
LOGS(ERROR, "Critical error: " << message);`,
      },
      {
        type: 'p',
        text: 'TTY terminal output gets automatic ANSI colorization, while log files remain clean plain text.',
      },
    ],
  },
  {
    id: 'protocol',
    category: 'Référence',
    title: 'Wire Protocol',
    subtitle: 'Exact layout of the 16-byte binary header, text debug mode, and UDP discovery packets.',
    sourceFile: 'protocol.md',
    readTime: '4 min',
    blocks: [
      { type: 'h2', id: 'mode-binaire', text: 'Binary Mode (Recommended)' },
      {
        type: 'p',
        text: 'Every frame starts with a fixed 16-byte little-endian FrameHeader, immediately followed by payload_length raw bytes. No serialization format is enforced (C structs, FlatBuffers, CBOR, Protobuf, or JSON all work out of the box).',
      },
      {
        type: 'table',
        headers: ['Offset', 'Size', 'C++ Type', 'Field', 'Description'],
        rows: [
          ['0', '2 B', 'uint16_t', 'command_id', 'Route identifier (O(1) lookup)'],
          ['2', '2 B', 'uint16_t', 'flags', 'Metadata / response flags'],
          ['4', '4 B', 'uint32_t', 'payload_length', 'Payload size in bytes'],
          ['8', '8 B', 'uint64_t', 'session_id', 'Persistent session identifier'],
        ],
      },
      { type: 'h2', id: 'inspecteur-trame', text: 'Interactive FrameHeader Builder' },
      { type: 'widget', kind: 'protocol-builder' },
      { type: 'h2', id: 'mode-texte', text: 'Text Mode (TCP / Unix Debugging)' },
      {
        type: 'code',
        language: 'text',
        filename: 'wire_text.txt',
        code: `<command_id|name> <session_id>\n
<payload>\n

# Server response:
<command_id> <flags> <session_id>\n
<payload>\n`,
      },
      {
        type: 'table',
        headers: ['Text Mode Constraint', 'Technical Explanation'],
        rows: [
          ['No newlines in payload', 'The \\n character delimits the end of each text frame'],
          ['Text payloads only', 'No built-in base64 encoding or escaping'],
          ['~10x slower than binary', 'read_text_line reads the stream byte by byte'],
          ['Not supported on UDP', 'Only available on TCP and Unix stream sockets'],
        ],
      },
      { type: 'h2', id: 'paquet-decouverte', text: 'UDP Discovery Packet (13 Bytes)' },
      {
        type: 'table',
        headers: ['Offset', 'Size', 'Type', 'Field', 'Values'],
        rows: [
          ['0', '4 B', 'uint32_t', 'magic_number', 'e.g. 0xCAFEBABE or 0x53525644'],
          ['4', '1 B', 'uint8_t', 'action', '0x01 = client probe · 0x02 = server announcement'],
          ['5', '4 B', 'int32_t', 'tcp_port', 'Exposed TCP port (-1 on client)'],
          ['9', '4 B', 'int32_t', 'udp_port', 'Exposed UDP port (-1 on client)'],
        ],
      },
    ],
  },
  {
    id: 'architecture',
    category: 'Référence',
    title: 'Internal Architecture',
    subtitle: 'Deep dive into UringEngine, coroutine lifecycle, zero-copy strategy, and the ThreadPool model.',
    sourceFile: 'ARCHITECTURE.md',
    readTime: '7 min',
    blocks: [
      { type: 'h2', id: 'philosophie', text: '1. Design Philosophy' },
      {
        type: 'list',
        items: [
          'Separation of concerns: the framework manages all I/O, sessions, authentication dispatch, and transports. Developers only write business logic and never touch raw file descriptors.',
          'Inversion of control (IoC): the framework owns the event loop and invokes your injected interfaces (IAuthenticator, ISessionStore) and handlers.',
          'Zero-Copy, Zero-Allocation critical path: payloads are passed as std::span<const std::byte> pointing straight into the receive buffer, while Context lives on the coroutine frame.',
        ],
      },
      { type: 'h2', id: 'boucle-io-uring', text: '2. How Coroutines Interface with io_uring' },
      {
        type: 'p',
        text: 'Unlike epoll/poll which require two syscalls per I/O cycle, io_uring uses two ring buffers shared between kernel and user space: the Submission Queue (SQ) and Completion Queue (CQ).',
      },
      {
        type: 'code',
        language: 'text',
        filename: 'coroutine_wiring.txt',
        code: `1. Application call: co_await async_read(fd, buffer)
2. UringOperation allocated directly on the coroutine frame
3. SQE populated: io_uring_prep_recv(sqe, fd, buffer, size) + user_data = &op
4. Coroutine suspends (op.coroutine stores the coroutine_handle)
5. io_uring_submit(&ring) submits the request to the kernel
6. Kernel finishes I/O and writes a CQE with cqe->user_data == &op
7. run() reads the CQE, copies cqe->res into op.cqe_res, and invokes op.coroutine.resume()`,
      },
      { type: 'h2', id: 'pipeline-commande', text: '3. Command Processing Pipeline' },
      {
        type: 'code',
        language: 'text',
        filename: 'process_command.txt',
        code: `1. router_.get(command_id)               -> O(1) lookup in std::array<Endpoint, 65536>
2. Context ctx(header, payload, session) -> Stack allocation (includes std::any locals_)
3. If requires_auth                      -> co_await authenticator_->authenticate(ctx)
4. Transport check                       -> ANY or TCP / UDP match
5. co_await endpoint->handler(ctx)       -> User handler execution
6. Send ResponseFrame + session_store_->save(session)`,
      },
      { type: 'h2', id: 'modele-threading', text: '4. Single-Thread & Optional ThreadPool' },
      {
        type: 'p',
        text: 'All I/O and coroutines execute cooperatively on a single thread, eliminating lock contention. For blocking system calls (popen, opendir, getpwuid, ALSA), Server::enable_thread_pool(N) offloads work to N worker threads.',
      },
      {
        type: 'table',
        headers: ['Shared Resource', 'Threads Involved', 'Protection Mechanism'],
        rows: [
          ['io_uring SQ (from event loop)', 'Event loop only', 'Lock-free (no mutex needed)'],
          ['io_uring SQ (from workers)', 'Workers + Event loop', 'sqe_mutex_ in UringEngine to post IORING_OP_NOP'],
          ['Worker task queue', 'All workers', 'std::mutex + std::condition_variable'],
          ['Shared state per enqueue()', '1 worker + Event loop', 'Dedicated per-operation std::mutex'],
          ['SessionStore / Authenticator', 'Event loop only', 'Lock-free (resumed via NOP CQE on event loop)'],
        ],
      },
      { type: 'h2', id: 'concurrence-combinateurs', text: '5. when_all & co_start Combinators' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'concurrency.cpp',
        code: `// Heterogeneous: preserves each return type in a std::tuple
auto [a, b] = co_await when_all(fetch_sensor(), read_config());

// Homogeneous: runs N tasks concurrently and returns std::vector<T>
std::vector<Task<int>> tasks;
auto results = co_await when_all(std::move(tasks));

// Fire-and-forget: starts coroutine without awaiting completion
co_start(background_task);`,
      },
    ],
  },
  {
    id: 'api-reference',
    category: 'Référence',
    title: 'C++20 API Reference',
    subtitle: 'Complete signatures for Server, Endpoint, Context, Session, Task, ThreadPool, and combinators.',
    sourceFile: 'README.md',
    readTime: '5 min',
    blocks: [
      { type: 'h2', id: 'api-server', text: 'Server Configuration' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'include/servd/Server.hpp',
        code: `Server& enable_tcp(uint16_t port, ProtocolMode mode = ProtocolMode::BINARY);
Server& enable_udp(uint16_t port);
Server& enable_unix_socket(const std::string& path, ProtocolMode mode = ProtocolMode::BINARY);
Server& enable_discovery(const DiscoveryConfig& config);
Server& set_max_clients(size_t max_clients);
Server& set_session_store(std::shared_ptr<ISessionStore> store);
Server& set_authenticator(std::shared_ptr<IAuthenticator> authenticator);
Server& load_config(const std::string& path);

void enable_thread_pool(size_t thread_count = 4);
ThreadPool& thread_pool();

void init();   // Opens sockets and prepares accept loops
void run();    // Enters the io_uring event loop (blocking)
void stop();   // Signals graceful shutdown of the loop`,
      },
      { type: 'h2', id: 'api-routing', text: 'Routing & Handlers' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'include/servd/router/Router.hpp',
        code: `using Handler = std::function<Task<ResponseFrame>(Context&)>;

struct ResponseFrame {
    uint16_t flags = 0;
    std::vector<std::byte> payload;
};

Endpoint& add_command(uint16_t command_id, Handler handler);
void add_command_name(const std::string& name, uint16_t command_id);

// Chainable Endpoint constraints:
Endpoint& require_auth();
Endpoint& tcp_only();
Endpoint& udp_only();`,
      },
      { type: 'h2', id: 'api-threadpool', text: 'ThreadPool::enqueue' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'threadpool_usage.cpp',
        code: `// Inside a coroutine handler:
auto gpu_stats = co_await app.thread_pool().enqueue([&]() {
    return readGpuInfo(); // blocking call: popen / opendir / ALSA
});
// The server keeps serving other clients while the worker executes.`,
      },
    ],
  },
  {
    id: 'examples',
    category: 'Référence',
    title: 'Complete Examples',
    subtitle: 'Authenticated chat server, periodic broadcast, and ready-to-run binary Python client.',
    sourceFile: 'examples.md',
    readTime: '4 min',
    blocks: [
      { type: 'h2', id: 'exemple-chat', text: 'M2M Chat Server in C++20' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'chat_server.cpp',
        code: `constexpr uint16_t CMD_AUTH  = 0x01;
constexpr uint16_t CMD_MSG   = 0x02;
constexpr uint16_t CMD_BCAST = 0x06;

Server app;
app.enable_tcp(8080)
   .add_command(CMD_AUTH, [](Context& ctx) -> Task<ResponseFrame> {
        std::string name((const char*)ctx.payload().data(), ctx.payload().size());
        ctx.session().set_authenticated(true, name);
        LOG(INFO, "%s joined the chat", name.c_str());
        co_return ResponseFrame{ 0, encode("Welcome " + name) };
   })
   .add_command(CMD_MSG, [&app](Context& ctx) -> Task<ResponseFrame> {
        std::string msg((const char*)ctx.payload().data(), ctx.payload().size());
        std::string full = ctx.session().user_identifier() + ": " + msg;
        co_await app.broadcast_if(CMD_BCAST, encode(full),
            [sid = ctx.header().session_id](const Session& s) {
                return s.is_authenticated() && s.id() != sid;
            });
        co_return ResponseFrame{ 0, {} };
   }).require_auth();`,
      },
      { type: 'h2', id: 'exemple-client-python', text: 'Python Binary Client with Listener Thread' },
      {
        type: 'code',
        language: 'python',
        filename: 'examples/client_test.py',
        code: `import socket, struct, threading, time

sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
sock.connect(('127.0.0.1', 8080))

def listen():
    while True:
        hdr = sock.recv(16)
        if not hdr:
            break
        cmd, fl, ln, sid = struct.unpack('<HHIQ', hdr)
        payload = sock.recv(ln) if ln else b''
        print(f"[{cmd}] {payload.decode()}")

threading.Thread(target=listen, daemon=True).start()

# Send PING (0x01)
sock.sendall(struct.pack('<HHIQ', 0x01, 0, 0, 0))
time.sleep(1)

# Send LOGIN (0x02) with session_id = 1
payload = b"admin"
sock.sendall(struct.pack('<HHIQ', 0x02, 0, len(payload), 0x01) + payload)
time.sleep(60)`,
      },
    ],
  },
  {
    id: 'roadmap-license',
    category: 'Référence',
    title: 'Roadmap & License',
    subtitle: 'Known limitations in v0.1, planned milestones (v0.2 to v0.5+), and MIT License.',
    sourceFile: 'TODO.md · LICENSE',
    readTime: '4 min',
    blocks: [
      { type: 'h2', id: 'roadmap-v02', text: 'Short Term (v0.2)' },
      {
        type: 'table',
        headers: ['Workstream', 'Priority', 'Status'],
        rows: [
          ['Unit tests (routes, auth, sessions)', 'High', 'Planned'],
          ['Automated client/server integration tests', 'High', 'Planned'],
          ['Standardized error codes in ResponseFrame.flags', 'Medium', 'Planned'],
          ['Graceful shutdown (drain active connections)', 'Medium', 'Planned'],
          ['Track UringTcpConnection instances by fd', 'Medium', 'Planned'],
          ['CMake install rules + Doxygen comments', 'Medium', 'Planned'],
        ],
      },
      { type: 'h2', id: 'roadmap-long', text: 'Medium & Long Term (v0.3 – v0.5+)' },
      {
        type: 'table',
        headers: ['Version', 'Target Features'],
        rows: [
          ['v0.3–v0.4', 'Native TLS/SSL, per-session/IP rate limiting, middleware pipeline, disconnect hook, zstd/lz4 compression, SIGHUP hot-reload'],
          ['v0.5+', 'Multi-threaded io_uring (work stealing), WebSocket wrapper, Unix SO_PEERCRED, IOCP/kqueue abstraction, Prometheus & OpenTelemetry metrics'],
        ],
      },
      { type: 'h2', id: 'limitations-v01', text: 'Known Limitations (v0.1)' },
      {
        type: 'list',
        items: [
          'No built-in TLS transport layer (use the integrated X25519 + AES-256-GCM application encryption).',
          'Fixed std::array<Endpoint, 65536> router uses ~4 MB of RAM.',
          'InMemorySessionStore does not persist sessions across server restarts.',
          'No automatic request timeout if a handler never calls co_return.',
          'Linux >= 5.1 specific (io_uring); CAP_NET_ADMIN required for UDP broadcast.',
        ],
      },
      { type: 'h2', id: 'licence-mit', text: 'MIT License' },
      {
        type: 'code',
        language: 'text',
        filename: 'LICENSE',
        code: `MIT License — Copyright (c) 2026 Noah

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, subject to the MIT License conditions.`,
      },
    ],
  },
];
