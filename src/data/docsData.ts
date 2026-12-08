import { DOC_CHAPTERS_EN } from './docsDataEn';

export type Lang = 'fr' | 'en';
export type DocCategory = 'Démarrage' | 'Guides' | 'Référence';

export const CATEGORY_LABELS: Record<Lang, Record<DocCategory, string>> = {
  fr: {
    Démarrage: 'Démarrage',
    Guides: 'Guides',
    Référence: 'Référence',
  },
  en: {
    Démarrage: 'Getting Started',
    Guides: 'Guides',
    Référence: 'Reference',
  },
};

export type DocBlock =
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3'; id: string; text: string }
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'code'; language: string; filename?: string; code: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'callout'; title: string; text: string }
  | { type: 'widget'; kind: 'protocol-builder' | 'cmake-selector' };

export interface DocChapter {
  id: string;
  category: DocCategory;
  title: string;
  subtitle: string;
  sourceFile: string;
  readTime: string;
  blocks: DocBlock[];
}

export const DOC_CHAPTERS: DocChapter[] = [
  {
    id: 'overview',
    category: 'Démarrage',
    title: 'Vue d’ensemble',
    subtitle:
      'Framework serveur C++20 asynchrone pour le M2M, basé sur Linux io_uring et les coroutines, sans aucun mutex sur le chemin critique.',
    sourceFile: 'README.md',
    readTime: '3 min',
    blocks: [
      { type: 'h2', id: 'pourquoi-servd', text: 'Pourquoi servd ?' },
      {
        type: 'p',
        text: 'servd est un framework C++20 conçu pour bâtir des serveurs M2M (Machine-to-Machine), IoT et distribués à latence minimale. Il s’appuie directement sur io_uring (Linux ≥ 5.1) et les coroutines C++20 pour offrir un débit maximal avec un modèle de programmation linéaire et lisible.',
      },
      { type: 'h2', id: 'fonctionnalites-cles', text: 'Fonctionnalités principales' },
      {
        type: 'table',
        headers: ['Capacité', 'Implémentation'],
        rows: [
          ['Protocole binaire', 'En-tête compact de 16 octets, payload brut via std::span sans copie ni parsing'],
          ['Transports unifiés', 'TCP (binaire ou texte), UDP et sockets Unix sur une boucle io_uring unique'],
          ['Routage O(1)', 'Indexation directe par command_id dans un tableau fixe de 65 536 entrées'],
          ['Chiffrement bout-en-bout', 'Échange de clés X25519 éphémère + AES-256-GCM via Botan 3'],
          ['Authentification & Sessions', 'Stratégies injectables IAuthenticator et ISessionStore'],
          ['Messagerie serveur', 'Push mid-request (push_event), broadcast ciblé et tâches périodiques'],
          ['Concurrence moderne', 'when_all(), co_start() et ThreadPool optionnel via IORING_OP_NOP'],
          ['Découverte LAN', 'Annonce et réponse automatique par broadcast UDP (paquet de 9/13 octets)'],
        ],
      },
      { type: 'h2', id: 'prerequis-systeme', text: 'Prérequis système' },
      {
        type: 'table',
        headers: ['Composant', 'Version / Détail'],
        rows: [
          ['Système', 'Linux ≥ 5.1 (requis pour io_uring)'],
          ['Compilateur', 'GCC ≥ 11 ou Clang ≥ 14 (support complet des coroutines C++20)'],
          ['Dépendances', 'liburing-dev, libbotan-3-dev (Botan ≥ 3.0), CMake ≥ 3.16'],
          ['Privilèges runtime', 'CAP_NET_ADMIN ou root pour le broadcast UDP de découverte'],
        ],
      },
    ],
  },
  {
    id: 'getting-started',
    category: 'Démarrage',
    title: 'Démarrage rapide',
    subtitle: 'Compilez servd et lancez votre premier serveur TCP/UDP asynchrone en moins de cinq minutes.',
    sourceFile: 'getting-started.md',
    readTime: '4 min',
    blocks: [
      { type: 'h2', id: 'installation-deps', text: '1. Installer les dépendances' },
      {
        type: 'code',
        language: 'bash',
        filename: 'Debian / Ubuntu',
        code: `sudo apt update
sudo apt install cmake g++ libbotan-3-dev liburing-dev`,
      },
      { type: 'h2', id: 'compilation', text: '2. Compiler le projet' },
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
        text: 'La compilation génère deux cibles : l’exécutable d’exemple build/servd ainsi que la bibliothèque statique build/libservd_core.a prête à être liée.',
      },
      { type: 'h2', id: 'premier-serveur', text: '3. Premier serveur (app/main.cpp)' },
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
            LOG(INFO, "PING reçu via transport %d", (int)ctx.current_transport());
            auto span = ctx.payload();
            std::vector<std::byte> echo(span.begin(), span.end());
            co_return ResponseFrame{ 0, std::move(echo) };
       });

    app.init();
    app.run();
}`,
      },
      { type: 'h2', id: 'execution-test', text: '4. Lancer et tester' },
      {
        type: 'code',
        language: 'bash',
        filename: 'shell',
        code: `cmake -B build && cmake --build build
sudo ./build/servd

# Dans un second terminal :
python3 examples/client_test.py`,
      },
      {
        type: 'p',
        text: 'Le script client_test.py envoie CMD_PING (0x01), vérifie la réponse reçue, déclenche CMD_LOGIN (0x02) puis reste connecté pour afficher les notifications push émises par le serveur.',
      },
    ],
  },
  {
    id: 'integration',
    category: 'Démarrage',
    title: 'Intégration CMake',
    subtitle: 'Liez servd::servd_core dans votre projet C++20 via CPM.cmake, find_package ou add_subdirectory.',
    sourceFile: 'integration.md',
    readTime: '3 min',
    blocks: [
      { type: 'h2', id: 'methode-cmake', text: 'Choisir une méthode d’intégration' },
      { type: 'widget', kind: 'cmake-selector' },
      { type: 'h2', id: 'headers-publics', text: 'Headers publics disponibles' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'include/servd/',
        code: `#include <servd/Server.hpp>        // Classe principale Server
#include <servd/Protocol.hpp>      // FrameHeader, énumérations, paquets discovery
#include <servd/Context.hpp>       // Contexte de requête et property bag
#include <servd/Task.hpp>          // Coroutines Task<T>, when_all(), co_start()
#include <servd/ThreadPool.hpp>    // Pool de threads pour appels bloquants
#include <servd/interfaces/*.hpp>  // IAuthenticator, ISessionStore, IConnection, Session
#include <servd/auth/*.hpp>        // DefaultAuthenticator
#include <servd/store/*.hpp>       // InMemorySessionStore
#include <servd/crypto/*.hpp>      // AesGcm, X25519, Rng (Botan 3)
#include <Logger/Logger.hpp>       // Journalisation ANSI / fichier`,
      },
      { type: 'h2', id: 'structure-minimale', text: 'Structure de projet minimale' },
      {
        type: 'code',
        language: 'cmake',
        filename: 'CMakeLists.txt',
        code: `cmake_minimum_required(VERSION 3.16)
project(mon_app CXX)
set(CMAKE_CXX_STANDARD 20)

find_package(servd REQUIRED)
add_executable(mon_app src/main.cpp)
target_link_libraries(mon_app PRIVATE servd::servd_core)`,
      },
    ],
  },
  {
    id: 'commands',
    category: 'Guides',
    title: 'Commandes & Routage',
    subtitle: 'Définissez des handlers coroutines routés en O(1), appliquez des contraintes réseau et manipulez le Context.',
    sourceFile: 'guide/commands.md',
    readTime: '5 min',
    blocks: [
      { type: 'h2', id: 'enregistrer-commande', text: 'Enregistrer une commande' },
      {
        type: 'p',
        text: 'Chaque trame entrante est routée vers son handler en temps constant O(1) grâce à son command_id (uint16_t). La signature d’un handler est une coroutine retournant Task<ResponseFrame>.',
      },
      {
        type: 'code',
        language: 'cpp',
        filename: 'handler.cpp',
        code: `Server app;

app.add_command(0x01, [](Context& ctx) -> Task<ResponseFrame> {
    // ctx.header()            → const FrameHeader&
    // ctx.payload()           → std::span<const std::byte>
    // ctx.session()           → Session&
    // ctx.current_transport() → TransportType (TCP / UDP / UNIX)
    co_return ResponseFrame{ 0, /* payload */ };
});`,
      },
      { type: 'h2', id: 'contraintes-endpoint', text: 'Contraintes fluides sur Endpoint' },
      {
        type: 'p',
        text: 'add_command() retourne une référence vers l’Endpoint créé, permettant de chaîner des restrictions d’authentification ou de transport.',
      },
      {
        type: 'code',
        language: 'cpp',
        filename: 'constraints.cpp',
        code: `app.add_command(CMD_SECRET, handler)
    .require_auth()   // Rejette si IAuthenticator::authenticate(ctx) retourne false
    .tcp_only();      // Restreint au transport TCP (.udp_only() aussi disponible)`,
      },
      { type: 'h2', id: 'utiliser-context', text: 'Utiliser le Context & Property Bag' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'context.cpp',
        code: `// Lire l’en-tête et le payload zero-copy
const FrameHeader& hdr = ctx.header();
uint16_t cmd = hdr.command_id;
uint64_t sid = hdr.session_id;
bytes data = ctx.payload();

// Property bag (std::any) pour échanger des données entre authenticator et handler
ctx.set<std::string>("role", "admin");
const std::string* role = ctx.get_if<std::string>("role"); // nullptr si absent
auto exact_role = ctx.get<std::string>("role");            // lève bad_any_cast si absent

// Envoyer un événement push non sollicité au client courant
co_await ctx.push_event(CMD_ALERT, alert_bytes);`,
      },
      { type: 'h2', id: 'noms-mode-texte', text: 'Alias textuels pour le mode débogage' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'text_names.cpp',
        code: `app.add_command_name("PING", CMD_PING);
app.add_command_name("LOGIN", CMD_LOGIN);`,
      },
      {
        type: 'p',
        text: 'En mode texte, un client peut alors envoyer « PING 0\\npayload\\n » plutôt que l’identifiant numérique.',
      },
    ],
  },
  {
    id: 'authentication',
    category: 'Guides',
    title: 'Authentification',
    subtitle: 'Injectez votre propre logique d’authentification via le pattern Strategy et l’interface IAuthenticator.',
    sourceFile: 'guide/authentication.md',
    readTime: '4 min',
    blocks: [
      { type: 'h2', id: 'default-auth', text: 'Comportement par défaut' },
      {
        type: 'p',
        text: 'Si aucun authenticator personnalisé n’est injecté, servd utilise DefaultAuthenticator qui vérifie simplement session.is_authenticated() == true sur les routes marquées .require_auth(). Sans .require_auth(), une commande est publique.',
      },
      {
        type: 'code',
        language: 'cpp',
        filename: 'auth_route.cpp',
        code: `app.add_command(CMD_ADMIN, admin_handler)
   .require_auth();`,
      },
      { type: 'h2', id: 'custom-auth', text: 'Implémenter un IAuthenticator personnalisé' },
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
            ctx.set<std::string>("role", "admin"); // transmis au handler via Context
            co_return true;
        }
        co_return false;
    }
};

// Injection dans main()
app.set_authenticator(std::make_shared<MyAuth>());`,
      },
      { type: 'h2', id: 'flux-auth', text: 'Flux d’exécution typique' },
      {
        type: 'list',
        items: [
          '1. Le client envoie CMD_LOGIN avec ses identifiants ; le handler appelle ctx.session().set_authenticated(true, "alice").',
          '2. Le client appelle une route protégée par .require_auth().',
          '3. Le framework invoque co_await authenticator_->authenticate(ctx) avant le handler.',
          '4. Si authenticate() retourne false, la commande est rejetée et ignorée ; si true, les données déposées via ctx.set<T>() sont accessibles dans le handler.',
        ],
      },
    ],
  },
  {
    id: 'encryption',
    category: 'Guides',
    title: 'Chiffrement X25519 + AES-GCM',
    subtitle: 'Chiffrement de bout en bout transparent par session grâce à Botan 3, sans aucune dépendance OpenSSL.',
    sourceFile: 'guide/encryption.md',
    readTime: '5 min',
    blocks: [
      { type: 'h2', id: 'principe-crypto', text: 'Fonctionnement transparent' },
      {
        type: 'p',
        text: 'servd intègre un chiffrement authentifié optionnel par session basé sur l’échange de clés éphémères X25519 et le chiffrement symétrique AES-256-GCM (Botan 3). Dès qu’un client réalise le handshake, les commandes chiffrées sont automatiquement déchiffrées, routées vers le handler interne, puis leur réponse est re-chiffrée avant renvoi.',
      },
      { type: 'h2', id: 'commandes-reservees', text: 'Commandes réservées' },
      {
        type: 'table',
        headers: ['ID Hex', 'Constante', 'Rôle'],
        rows: [
          ['0x00F0', 'CMD_KEY_EXCHANGE', 'Échange de clés publiques X25519 (32 octets)'],
          ['0x00F1', 'CMD_ENCRYPTED_MESSAGE', 'Trame chiffrée [12B IV][16B Tag][Ciphertext]'],
          ['0x00F0–0x00FF', 'Plage réservée', 'Ne pas utiliser pour vos commandes applicatives'],
        ],
      },
      { type: 'h2', id: 'handshake-etapes', text: 'Déroulé du handshake' },
      {
        type: 'list',
        items: [
          '1. Le client génère une paire X25519 éphémère et envoie CMD_KEY_EXCHANGE (0x00F0) avec sa clé publique brute de 32 octets.',
          '2. Le serveur génère sa paire X25519, calcule le secret partagé, stocke la clé AES-256 dans la session (session.set_aes_key()) et renvoie sa propre clé publique de 32 octets.',
          '3. Le client dérive la même clé AES-256 localement (aucune clé secrète ne transite sur le réseau).',
          '4. Chaque message suivant est encapsulé dans CMD_ENCRYPTED_MESSAGE (0x00F1) avec un nonce aléatoire de 12 octets généré via getrandom et un tag GCM de 16 octets.',
        ],
      },
      { type: 'h2', id: 'client-python-crypto', text: 'Implémentation client (Python)' },
      {
        type: 'code',
        language: 'python',
        filename: 'examples/test_encryption.py',
        code: `from cryptography.hazmat.primitives.asymmetric import x25519
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
import os, struct, hashlib

# 1. Handshake X25519
client_priv = x25519.X25519PrivateKey.generate()
client_pub = client_priv.public_key().public_bytes_raw()
# Envoyer CMD_KEY_EXCHANGE (0x00F0) avec client_pub (32 bytes)
# Recevoir server_pub_bytes (32 bytes)

server_pub = x25519.X25519PublicKey.from_public_bytes(server_pub_bytes)
shared = client_priv.exchange(server_pub)
aes_key = hashlib.sha256(shared).digest()[:32]
aesgcm = AESGCM(aes_key)

# 2. Envoi d'une commande applicative chiffrée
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
        title: 'Intégrité & Confidentialité persistante',
        text: 'Le tag GCM est vérifié automatiquement par Botan 3 : toute trame altérée ou rejouée entraîne la fermeture immédiate de la connexion. Les clés X25519 éphémères n’étant jamais persistées sur disque, la confidentialité persistante (Forward Secrecy) est assurée.',
      },
    ],
  },
  {
    id: 'messaging',
    category: 'Guides',
    title: 'Messagerie, Push & Timers',
    subtitle: 'Envoyez des notifications non sollicitées, diffusez à des groupes ciblés et planifiez des tâches périodiques.',
    sourceFile: 'guide/messaging.md',
    readTime: '3 min',
    blocks: [
      { type: 'h2', id: 'push-handler', text: 'Push depuis un handler' },
      {
        type: 'p',
        text: 'À l’intérieur d’un handler, ctx.push_event() permet d’émettre une trame asynchrone non sollicitée vers le client de la session courante, même avant le co_return final.',
      },
      {
        type: 'code',
        language: 'cpp',
        filename: 'push.cpp',
        code: `co_await ctx.push_event(CMD_NOTIF, notification_bytes);`,
      },
      { type: 'h2', id: 'broadcast-server', text: 'Envoi ciblé et broadcast depuis Server' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'broadcast.cpp',
        code: `// Vers une session identifiée
co_await app.send_to(session_id, CMD_MSG, payload);

// À toutes les sessions actives
co_await app.broadcast(CMD_ALERT, payload);

// Aux sessions validant un prédicat
co_await app.broadcast_if(CMD_ALERT, payload,
    [](const Session& s) { return s.is_authenticated(); }
);`,
      },
      { type: 'h2', id: 'taches-periodiques', text: 'Timers périodiques via io_uring' },
      {
        type: 'p',
        text: 'Les tâches périodiques reposent sur IORING_OP_TIMEOUT dans la même boucle d’événements, sans créer de thread supplémentaire.',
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
    title: 'Sessions & Persistance',
    subtitle: 'Cycle de vie automatique par session_id (uint64_t) et stockage injectable via ISessionStore.',
    sourceFile: 'guide/sessions.md',
    readTime: '3 min',
    blocks: [
      { type: 'h2', id: 'api-session', text: 'API de l’objet Session' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'session_api.cpp',
        code: `Session& session = ctx.session();

session.id();                               // uint64_t transmis dans FrameHeader
session.is_authenticated();                 // bool
session.set_authenticated(true, "alice");   // marque la session comme authentifiée
session.user_identifier();                  // const std::string& → "alice"

// État cryptographique (après handshake CMD_KEY_EXCHANGE)
session.has_aes_key();                      // bool
session.set_aes_key(key);                   // stocke la clé AES-256 (32 octets)
session.aes_key();                          // const std::array<uint8_t, 32>&`,
      },
      { type: 'h2', id: 'session-store', text: 'Stockage injectable (ISessionStore)' },
      {
        type: 'p',
        text: 'Par défaut, les sessions sont conservées en mémoire via InMemorySessionStore. Pour persister dans Redis, SQLite ou sur disque, implémentez ISessionStore :',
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
        text: 'Le moteur appelle automatiquement get_or_create(session_id) avant d’exécuter le handler puis save(session) juste après. L’état survit donc aux reconnexions TCP ou aux échanges UDP sans état.',
      },
    ],
  },
  {
    id: 'discovery',
    category: 'Guides',
    title: 'Découverte réseau LAN',
    subtitle: 'Permettez aux clients M2M de localiser automatiquement le serveur sur le réseau local par broadcast UDP.',
    sourceFile: 'guide/discovery.md',
    readTime: '3 min',
    blocks: [
      { type: 'h2', id: 'config-discovery', text: 'Activation côté serveur' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'discovery.cpp',
        code: `app.enable_discovery({
    .broadcast_port = 42069,
    .magic_number = 0xCAFEBABE,       // identifiant réseau pour filtrer vos serveurs
    .respond_to_clients = true,
    .active_announce_if_idle = false  // ou std::chrono::seconds(30)
});`,
      },
      { type: 'h2', id: 'client-discovery', text: 'Sonde côté client (Python)' },
      {
        type: 'code',
        language: 'python',
        filename: 'discover.py',
        code: `import socket, struct

sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)

# Requête CLIENT_LOOKING_FOR_SERVER (action = 0x01)
packet = struct.pack('<IBii', 0xCAFEBABE, 0x01, -1, -1)
sock.sendto(packet, ('<broadcast>', 42069))

sock.settimeout(3)
data, addr = sock.recvfrom(1024)
magic, action, tcp_port, udp_port = struct.unpack('<IBii', data)
print(f"Serveur détecté à {addr[0]} → TCP:{tcp_port} UDP:{udp_port}")`,
      },
      {
        type: 'callout',
        title: 'Permissions réseau requises',
        text: 'L’envoi et la réception de paquets UDP broadcast requièrent la capacité Linux CAP_NET_ADMIN ou l’exécution avec privilèges root. La découverte se limite au segment LAN local.',
      },
    ],
  },
  {
    id: 'configuration',
    category: 'Guides',
    title: 'Configuration, Transports & Logs',
    subtitle: 'Exposez plusieurs transports simultanés, chargez un fichier .conf et configurez le Logger ANSI.',
    sourceFile: 'guide/configuration.md',
    readTime: '3 min',
    blocks: [
      { type: 'h2', id: 'transports-simultanes', text: 'Transports simultanés' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'transports.cpp',
        code: `Server app;
app.enable_tcp(8080, ProtocolMode::BINARY);          // TCP binaire (recommandé)
app.enable_tcp(8081, ProtocolMode::TEXT);            // TCP texte (debug netcat, ~10× plus lent)
app.enable_udp(8082);                                // UDP (toujours binaire)
app.enable_unix_socket("/tmp/servd.sock", ProtocolMode::BINARY);
app.set_max_clients(100);                            // Ferme immédiatement au-delà`,
      },
      { type: 'h2', id: 'fichier-conf', text: 'Fichier de configuration (.conf)' },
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
      { type: 'h2', id: 'journalisation', text: 'Journalisation' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'logging.cpp',
        code: `#include <Logger/Logger.hpp>

Logger::setLevel(LogLevel::DEBUG);   // DEBUG, INFO, WARN, ERROR
Logger::setLogFile("/var/log/servd.log");

LOG(INFO, "Serveur démarré sur le port %d", port);
LOGS(ERROR, "Erreur critique : " << message);`,
      },
      {
        type: 'p',
        text: 'Les sorties sur terminal TTY bénéficient d’une coloration ANSI automatique, tandis que les fichiers journaux restent en texte brut propre.',
      },
    ],
  },
  {
    id: 'protocol',
    category: 'Référence',
    title: 'Protocole filaire',
    subtitle: 'Spécification exacte de l’en-tête binaire 16 octets, du mode texte et des paquets de découverte UDP.',
    sourceFile: 'protocol.md',
    readTime: '4 min',
    blocks: [
      { type: 'h2', id: 'mode-binaire', text: 'Mode binaire (recommandé)' },
      {
        type: 'p',
        text: 'Chaque trame débute par un FrameHeader fixe de 16 octets encodé en little-endian, suivi immédiatement par payload_length octets bruts. Aucun format de sérialisation n’est imposé (structs C, FlatBuffers, CBOR, Protobuf ou JSON).',
      },
      {
        type: 'table',
        headers: ['Offset', 'Taille', 'Type C++', 'Champ', 'Description'],
        rows: [
          ['0', '2 B', 'uint16_t', 'command_id', 'Identifiant de route (lookup O(1))'],
          ['2', '2 B', 'uint16_t', 'flags', 'Métadonnées / indicateurs de réponse'],
          ['4', '4 B', 'uint32_t', 'payload_length', 'Taille du payload en octets'],
          ['8', '8 B', 'uint64_t', 'session_id', 'Identifiant de session persistant'],
        ],
      },
      { type: 'h2', id: 'inspecteur-trame', text: 'Constructeur interactif de trame FrameHeader' },
      { type: 'widget', kind: 'protocol-builder' },
      { type: 'h2', id: 'mode-texte', text: 'Mode texte (débogage TCP / Unix)' },
      {
        type: 'code',
        language: 'text',
        filename: 'wire_text.txt',
        code: `<command_id|name> <session_id>\n
<payload>\n

# Réponse serveur :
<command_id> <flags> <session_id>\n
<payload>\n`,
      },
      {
        type: 'table',
        headers: ['Contrainte du mode texte', 'Explication technique'],
        rows: [
          ['Pas de retour ligne dans le payload', 'Le caractère \\n délimite la fin de la trame texte'],
          ['Données textuelles uniquement', 'Pas d’encodage base64 ou d’échappement intégré'],
          ['~10× plus lent que le binaire', 'read_text_line lit le flux octet par octet'],
          ['Non supporté sur UDP', 'Uniquement disponible sur les flux TCP et Unix'],
        ],
      },
      { type: 'h2', id: 'paquet-decouverte', text: 'Paquet de découverte UDP (13 octets)' },
      {
        type: 'table',
        headers: ['Offset', 'Taille', 'Type', 'Champ', 'Valeurs'],
        rows: [
          ['0', '4 B', 'uint32_t', 'magic_number', 'Ex. 0xCAFEBABE ou 0x53525644'],
          ['4', '1 B', 'uint8_t', 'action', '0x01 = requête client · 0x02 = annonce serveur'],
          ['5', '4 B', 'int32_t', 'tcp_port', 'Port TCP exposé (-1 côté client)'],
          ['9', '4 B', 'int32_t', 'udp_port', 'Port UDP exposé (-1 côté client)'],
        ],
      },
    ],
  },
  {
    id: 'architecture',
    category: 'Référence',
    title: 'Architecture interne',
    subtitle: 'Plongée dans UringEngine, le cycle de vie des coroutines, la stratégie zero-copy et le modèle ThreadPool.',
    sourceFile: 'ARCHITECTURE.md',
    readTime: '7 min',
    blocks: [
      { type: 'h2', id: 'philosophie', text: '1. Philosophie de conception' },
      {
        type: 'list',
        items: [
          'Séparation des responsabilités : le framework gère toute l’I/O, les sessions, le dispatch d’authentification et les transports. Le développeur n’écrit que la logique métier et ne manipule jamais de descripteur de fichier.',
          'Inversion de contrôle (IoC) : le framework possède la boucle d’événements et appelle vos interfaces injectées (IAuthenticator, ISessionStore) et handlers.',
          'Chemin critique Zero-Copy, Zero-Allocation : le payload est passé sous forme de std::span<const std::byte> pointant directement dans le buffer de réception. L’objet Context vit sur la pile de la coroutine.',
        ],
      },
      { type: 'h2', id: 'boucle-io-uring', text: '2. Comment les coroutines s’interfacent avec io_uring' },
      {
        type: 'p',
        text: 'Contrairement à epoll/poll qui requièrent deux appels système par opération, io_uring utilise deux anneaux partagés entre l’espace noyau et l’espace utilisateur : Submission Queue (SQ) et Completion Queue (CQ).',
      },
      {
        type: 'code',
        language: 'text',
        filename: 'coroutine_wiring.txt',
        code: `1. Appel applicatif : co_await async_read(fd, buffer)
2. Allocation d'une UringOperation sur la pile de la coroutine
3. Remplissage du SQE : io_uring_prep_recv(sqe, fd, buffer, size) + user_data = &op
4. Suspension de la coroutine (op.coroutine stocke le coroutine_handle)
5. io_uring_submit(&ring) soumet la requête au noyau
6. Le noyau termine l'I/O et écrit un CQE avec cqe->user_data == &op
7. La boucle run() lit le CQE, copie cqe->res dans op.cqe_res et appelle op.coroutine.resume()`,
      },
      { type: 'h2', id: 'pipeline-commande', text: '3. Pipeline de traitement des commandes' },
      {
        type: 'code',
        language: 'text',
        filename: 'process_command.txt',
        code: `1. router_.get(command_id)               → Lookup O(1) dans std::array<Endpoint, 65536>
2. Context ctx(header, payload, session) → Allocation sur pile (inclut locals_ std::any)
3. Si requires_auth                      → co_await authenticator_->authenticate(ctx)
4. Vérification transport                → ANY ou correspondance TCP / UDP
5. co_await endpoint->handler(ctx)       → Exécution du handler utilisateur
6. Envoi de ResponseFrame + session_store_->save(session)`,
      },
      { type: 'h2', id: 'modele-threading', text: '4. Mono-thread & ThreadPool optionnel' },
      {
        type: 'p',
        text: 'Toute l’I/O et toutes les coroutines s’exécutent de manière coopérative sur un seul thread, supprimant toute contention de verrous. Pour les appels système bloquants (popen, opendir, getpwuid, ALSA), Server::enable_thread_pool(N) délègue le travail à N threads ouvriers.',
      },
      {
        type: 'table',
        headers: ['Ressource partagée', 'Threads impliqués', 'Mécanisme de protection'],
        rows: [
          ['io_uring SQ (depuis event loop)', 'Event loop uniquement', 'Aucun verrou requis'],
          ['io_uring SQ (depuis workers)', 'Workers + Event loop', 'sqe_mutex_ dans UringEngine pour poster IORING_OP_NOP'],
          ['File de tâches workers', 'Tous les workers', 'std::mutex + std::condition_variable'],
          ['État partagé par enqueue()', '1 worker + Event loop', 'std::mutex dédié par opération'],
          ['SessionStore / Authenticator', 'Event loop uniquement', 'Aucun verrou (reprise via CQE NOP sur l’event loop)'],
        ],
      },
      { type: 'h2', id: 'concurrence-combinateurs', text: '5. Combinateurs when_all et co_start' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'concurrency.cpp',
        code: `// Hétérogène : préserve chaque type de retour dans un std::tuple
auto [a, b] = co_await when_all(fetch_sensor(), read_config());

// Homogène : lance N tâches en parallèle et retourne std::vector<T>
std::vector<Task<int>> tasks;
auto results = co_await when_all(std::move(tasks));

// Fire-and-forget : lance la coroutine sans l'attendre
co_start(background_task);`,
      },
    ],
  },
  {
    id: 'api-reference',
    category: 'Référence',
    title: 'Référence API C++20',
    subtitle: 'Signatures complètes de Server, Endpoint, Context, Session, Task, ThreadPool et combinateur.',
    sourceFile: 'README.md',
    readTime: '5 min',
    blocks: [
      { type: 'h2', id: 'api-server', text: 'Configuration Server' },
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

void init();   // Ouvre les sockets et prépare les boucles d'acceptation
void run();    // Entre dans la boucle io_uring (bloquant)
void stop();   // Signale l'arrêt propre de la boucle`,
      },
      { type: 'h2', id: 'api-routing', text: 'Routage & Handlers' },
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

// Contraintes chaînables sur Endpoint :
Endpoint& require_auth();
Endpoint& tcp_only();
Endpoint& udp_only();`,
      },
      { type: 'h2', id: 'api-threadpool', text: 'ThreadPool::enqueue' },
      {
        type: 'code',
        language: 'cpp',
        filename: 'threadpool_usage.cpp',
        code: `// À l'intérieur d'un handler coroutine :
auto gpu_stats = co_await app.thread_pool().enqueue([&]() {
    return readGpuInfo(); // appel bloquant popen / opendir / ALSA
});
// Le serveur continue de servir les autres clients pendant l'exécution du worker.`,
      },
    ],
  },
  {
    id: 'examples',
    category: 'Référence',
    title: 'Exemples complets',
    subtitle: 'Serveur de chat authentifié, diffusion périodique et client binaire Python prêt à l’emploi.',
    sourceFile: 'examples.md',
    readTime: '4 min',
    blocks: [
      { type: 'h2', id: 'exemple-chat', text: 'Serveur de chat M2M en C++20' },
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
        LOG(INFO, "%s a rejoint le chat", name.c_str());
        co_return ResponseFrame{ 0, encode("Bienvenue " + name) };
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
      { type: 'h2', id: 'exemple-client-python', text: 'Client binaire Python avec thread d’écoute' },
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

# Envoyer PING (0x01)
sock.sendall(struct.pack('<HHIQ', 0x01, 0, 0, 0))
time.sleep(1)

# Envoyer LOGIN (0x02) avec session_id = 1
payload = b"admin"
sock.sendall(struct.pack('<HHIQ', 0x02, 0, len(payload), 0x01) + payload)
time.sleep(60)`,
      },
    ],
  },
  {
    id: 'roadmap-license',
    category: 'Référence',
    title: 'Feuille de route & Licence',
    subtitle: 'Limitations connues de la v0.1, évolutions prévues (v0.2 à v0.5+) et licence MIT.',
    sourceFile: 'TODO.md · LICENSE',
    readTime: '4 min',
    blocks: [
      { type: 'h2', id: 'roadmap-v02', text: 'Court terme (v0.2)' },
      {
        type: 'table',
        headers: ['Chantier', 'Priorité', 'Statut'],
        rows: [
          ['Tests unitaires (routes, auth, sessions)', 'Haute', 'Planifié'],
          ['Tests d’intégration client/serveur automatisés', 'Haute', 'Planifié'],
          ['Codes d’erreur standardisés dans ResponseFrame.flags', 'Moyenne', 'Planifié'],
          ['Arrêt gracieux (drain des connexions actives)', 'Moyenne', 'Planifié'],
          ['Suivi des objets UringTcpConnection par fd', 'Moyenne', 'Planifié'],
          ['Règles CMake install + commentaires Doxygen', 'Moyenne', 'Planifié'],
        ],
      },
      { type: 'h2', id: 'roadmap-long', text: 'Moyen & Long terme (v0.3 – v0.5+)' },
      {
        type: 'table',
        headers: ['Version', 'Fonctionnalités ciblées'],
        rows: [
          ['v0.3–v0.4', 'TLS/SSL natif, rate limiting par session/IP, pipeline middleware, hook de déconnexion, compression zstd/lz4, hot-reload SIGHUP'],
          ['v0.5+', 'io_uring multithread (work stealing), wrapper WebSocket, SO_PEERCRED Unix, abstraction IOCP/kqueue, métriques Prometheus & OpenTelemetry'],
        ],
      },
      { type: 'h2', id: 'limitations-v01', text: 'Limitations connues (v0.1)' },
      {
        type: 'list',
        items: [
          'Pas de couche TLS intégrée (utilisez le chiffrement applicatif X25519 + AES-256-GCM intégré).',
          'Le routeur fixe std::array<Endpoint, 65536> consomme ~4 Mo en RAM.',
          'InMemorySessionStore ne persiste pas les sessions après redémarrage.',
          'Aucun timeout de requête automatique si un handler ne fait jamais co_return.',
          'Spécifique Linux ≥ 5.1 (io_uring) ; CAP_NET_ADMIN requis pour le broadcast UDP.',
        ],
      },
      { type: 'h2', id: 'licence-mit', text: 'Licence MIT' },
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

export function getDocChapters(lang: Lang): DocChapter[] {
  return lang === 'en' ? DOC_CHAPTERS_EN : DOC_CHAPTERS;
}

export interface SearchHit {
  chapterId: string;
  chapterTitle: string;
  category: DocCategory;
  headingId?: string;
  snippet: string;
}

export function searchDocs(query: string, lang: Lang = 'fr'): SearchHit[] {
  const chapters = getDocChapters(lang);
  const q = query.trim().toLowerCase();
  if (!q) {
    return chapters.map((ch) => ({
      chapterId: ch.id,
      chapterTitle: ch.title,
      category: ch.category,
      snippet: ch.subtitle,
    }));
  }

  const hits: SearchHit[] = [];
  for (const ch of chapters) {
    if (
      ch.title.toLowerCase().includes(q) ||
      ch.subtitle.toLowerCase().includes(q) ||
      ch.sourceFile.toLowerCase().includes(q)
    ) {
      hits.push({
        chapterId: ch.id,
        chapterTitle: ch.title,
        category: ch.category,
        snippet: ch.subtitle,
      });
      continue;
    }

    for (const block of ch.blocks) {
      let haystack = '';
      let headingId: string | undefined;
      if (block.type === 'h2' || block.type === 'h3') {
        haystack = block.text;
        headingId = block.id;
      } else if (block.type === 'p') {
        haystack = block.text;
      } else if (block.type === 'code') {
        haystack = block.code;
      } else if (block.type === 'callout') {
        haystack = `${block.title} ${block.text}`;
      } else if (block.type === 'list') {
        haystack = block.items.join(' ');
      } else if (block.type === 'table') {
        haystack = block.rows.flat().join(' ');
      }

      if (haystack.toLowerCase().includes(q)) {
        hits.push({
          chapterId: ch.id,
          chapterTitle: ch.title,
          category: ch.category,
          headingId,
          snippet: haystack.slice(0, 120).replace(/\s+/g, ' '),
        });
        break;
      }
    }
  }
  return hits;
}
