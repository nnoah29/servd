import { useMemo, useState } from 'react';
import { CodeBlock } from './CodeBlock';
import type { Lang } from '../data/docsData';

export function ProtocolBuilder({ lang = 'fr' }: { lang?: Lang }) {
  const [cmdId, setCmdId] = useState<number>(1);
  const [flags, setFlags] = useState<number>(0);
  const [sessionId, setSessionId] = useState<number>(42);
  const [payloadText, setPayloadText] = useState<string>('PING');

  const { headerHex, payloadHex, totalBytes, pythonSnippet } = useMemo(() => {
    const encoder = new TextEncoder();
    const payloadBytes = encoder.encode(payloadText);

    const buf = new ArrayBuffer(16);
    const view = new DataView(buf);
    view.setUint16(0, Math.max(0, Math.min(65535, cmdId)), true);
    view.setUint16(2, Math.max(0, Math.min(65535, flags)), true);
    view.setUint32(4, payloadBytes.length, true);
    view.setBigUint64(8, BigInt(Math.max(0, sessionId)), true);

    const hdrArr = Array.from(new Uint8Array(buf)).map((b) =>
      b.toString(16).padStart(2, '0').toUpperCase()
    );
    const payArr = Array.from(payloadBytes).map((b) =>
      b.toString(16).padStart(2, '0').toUpperCase()
    );

    const escaped = payloadText.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    const cmdHex = `0x${Math.max(0, Math.min(65535, cmdId))
      .toString(16)
      .padStart(4, '0')
      .toUpperCase()}`;

    return {
      headerHex: hdrArr,
      payloadHex: payArr,
      totalBytes: 16 + payloadBytes.length,
      pythonSnippet: `import struct\npayload = b"${escaped}"\nframe = struct.pack('<HHIQ', ${cmdHex}, ${flags}, len(payload), ${sessionId}) + payload`,
    };
  }, [cmdId, flags, sessionId, payloadText]);

  return (
    <div className="protocol-builder">
      <div className="pb-controls">
        <label className="pb-field">
          <span className="pb-label">command_id (uint16)</span>
          <input
            type="number"
            min={0}
            max={65535}
            value={cmdId}
            onChange={(e) => setCmdId(Number(e.target.value) || 0)}
            className="pb-input"
          />
        </label>
        <label className="pb-field">
          <span className="pb-label">flags (uint16)</span>
          <input
            type="number"
            min={0}
            max={65535}
            value={flags}
            onChange={(e) => setFlags(Number(e.target.value) || 0)}
            className="pb-input"
          />
        </label>
        <label className="pb-field">
          <span className="pb-label">session_id (uint64)</span>
          <input
            type="number"
            min={0}
            value={sessionId}
            onChange={(e) => setSessionId(Number(e.target.value) || 0)}
            className="pb-input"
          />
        </label>
        <label className="pb-field pb-field-wide">
          <span className="pb-label">payload UTF-8</span>
          <input
            type="text"
            value={payloadText}
            onChange={(e) => setPayloadText(e.target.value)}
            className="pb-input"
            placeholder={lang === 'en' ? 'Raw data...' : 'Données brutes...'}
          />
        </label>
      </div>

      <div className="pb-presets">
        <button
          type="button"
          className="pb-preset-btn"
          onClick={() => {
            setCmdId(1);
            setFlags(0);
            setSessionId(42);
            setPayloadText('PING');
          }}
        >
          CMD_PING (0x0001)
        </button>
        <button
          type="button"
          className="pb-preset-btn"
          onClick={() => {
            setCmdId(0x00f0);
            setFlags(0);
            setSessionId(1024);
            setPayloadText('X25519_PUBKEY');
          }}
        >
          CMD_KEY_EXCHANGE (0x00F0)
        </button>
        <button
          type="button"
          className="pb-preset-btn"
          onClick={() => {
            setCmdId(0x00f1);
            setFlags(0);
            setSessionId(1024);
            setPayloadText('IV12+TAG16+CT');
          }}
        >
          CMD_ENCRYPTED (0x00F1)
        </button>
      </div>

      <div className="pb-hex-readout">
        <div className="pb-hex-head">
          <span>
            {lang === 'en'
              ? 'Little-Endian wire frame'
              : 'Trame Little-Endian sur le fil'}
          </span>
          <span className="pb-hex-total">
            {totalBytes} {lang === 'en' ? 'bytes' : 'octets'}
          </span>
        </div>
        <div className="pb-hex-bytes">
          <span className="pb-group pb-group-cmd" title="command_id (2B)">
            {headerHex.slice(0, 2).join(' ')}
          </span>
          <span className="pb-group pb-group-flags" title="flags (2B)">
            {headerHex.slice(2, 4).join(' ')}
          </span>
          <span className="pb-group pb-group-len" title="payload_length (4B)">
            {headerHex.slice(4, 8).join(' ')}
          </span>
          <span className="pb-group pb-group-sid" title="session_id (8B)">
            {headerHex.slice(8, 16).join(' ')}
          </span>
          {payloadHex.length > 0 && (
            <span className="pb-group pb-group-pay" title="payload">
              {payloadHex.join(' ')}
            </span>
          )}
        </div>
      </div>

      <CodeBlock
        code={pythonSnippet}
        language="python"
        filename="frame_pack.py"
        lang={lang}
      />
    </div>
  );
}

type CmakeMethod = 'cpm' | 'find_package' | 'submodule';

export function CmakeSelector({ lang = 'fr' }: { lang?: Lang }) {
  const [method, setMethod] = useState<CmakeMethod>('cpm');

  const snippets: Record<CmakeMethod, { filename: string; codeLang: string; code: string }> = {
    cpm: {
      filename: 'CMakeLists.txt (CPM.cmake)',
      codeLang: 'cmake',
      code: `include(cmake/CPM.cmake)

CPMAddPackage("gh:nnoah29/servd@0.1.0")

target_link_libraries(my_app PRIVATE servd::servd_core)`,
    },
    find_package: {
      filename:
        lang === 'en'
          ? 'System install + find_package'
          : 'Installation système + find_package',
      codeLang: 'bash',
      code:
        lang === 'en'
          ? `# 1. Install servd system-wide
cmake -B build -DCMAKE_INSTALL_PREFIX=/usr/local
cmake --build build
sudo cmake --install build

# 2. In your CMakeLists.txt:
# find_package(servd REQUIRED)
# target_link_libraries(my_app PRIVATE servd::servd_core)`
          : `# 1. Installer servd sur le système
cmake -B build -DCMAKE_INSTALL_PREFIX=/usr/local
cmake --build build
sudo cmake --install build

# 2. Dans votre CMakeLists.txt :
# find_package(servd REQUIRED)
# target_link_libraries(my_app PRIVATE servd::servd_core)`,
    },
    submodule: {
      filename: 'CMakeLists.txt (add_subdirectory)',
      codeLang: 'cmake',
      code: `add_subdirectory(extern/servd)
target_link_libraries(my_app PRIVATE servd_core)`,
    },
  };

  const current = snippets[method];

  return (
    <div className="cmake-selector">
      <div
        className="segmented-control cmake-tabs"
        role="tablist"
        aria-label={lang === 'en' ? 'CMake method' : 'Méthode CMake'}
      >
        <button
          type="button"
          role="tab"
          aria-selected={method === 'cpm'}
          className={`seg-btn${method === 'cpm' ? ' is-active' : ''}`}
          onClick={() => setMethod('cpm')}
        >
          CPM.cmake
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={method === 'find_package'}
          className={`seg-btn${method === 'find_package' ? ' is-active' : ''}`}
          onClick={() => setMethod('find_package')}
        >
          find_package
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={method === 'submodule'}
          className={`seg-btn${method === 'submodule' ? ' is-active' : ''}`}
          onClick={() => setMethod('submodule')}
        >
          add_subdirectory
        </button>
      </div>

      <CodeBlock
        code={current.code}
        language={current.codeLang}
        filename={current.filename}
        lang={lang}
      />
    </div>
  );
}
