import React, { useState, useEffect } from 'react';

// =========================================================================
// LIGHTWEIGHT WEB CRYPTO HELPER FUNCTIONS
// (Encrypts/Decrypts on-device using a derived key so it's not stored in plain text)
// =========================================================================
const SALT = "co-audit-salt-19283"; // Fixed salt for local device derivation

async function getKey(password) {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: enc.encode(SALT),
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
}

async function encryptData(plainText, secret = "local-device-pass") {
  try {
    const enc = new TextEncoder();
    const cryptoKey = await getKey(secret);
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv },
      cryptoKey,
      enc.encode(plainText)
    );
    
    // Combine IV and Encrypted buffer to store as a single string
    const ivHex = Array.from(iv).map(b => b.toString(16).padStart(2, '0')).join('');
    const encryptedBytes = new Uint8Array(encrypted);
    const encryptedHex = Array.from(encryptedBytes).map(b => b.toString(16).padStart(2, '0')).join('');
    
    return `${ivHex}:${encryptedHex}`;
  } catch (err) {
    console.error("Encryption failed:", err);
    throw new Error("Could not encrypt the key securely.");
  }
}

async function decryptData(cipherText, secret = "local-device-pass") {
  try {
    if (!cipherText || !cipherText.includes(':')) return '';
    const [ivHex, encryptedHex] = cipherText.split(':');
    
    // Reconstruct Uint8Arrays from Hex strings
    const iv = new Uint8Array(ivHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
    const encrypted = new Uint8Array(encryptedHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
    
    const cryptoKey = await getKey(secret);
    const decrypted = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: iv },
      cryptoKey,
      encrypted
    );
    
    const dec = new TextDecoder();
    return dec.decode(decrypted);
  } catch (err) {
    console.error("Decryption failed:", err);
    return ''; // Returns empty if decryption fails or salt mismatches
  }
}

// =========================================================================
// MAIN SETTINGS COMPONENT
// =========================================================================
export default function Settings() {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' }); // 'success' | 'error' | ''
  const [isSaving, setIsSaving] = useState(false);

  // Load and decrypt key on mount
  useEffect(() => {
    async function loadKey() {
      const storedEncryptedKey = localStorage.getItem('GEMINI_API_KEY_SECURE');
      if (storedEncryptedKey) {
        const decrypted = await decryptData(storedEncryptedKey);
        setApiKey(decrypted);
      }
    }
    loadKey();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setStatus({ type: '', message: '' });

    if (!apiKey.trim()) {
      // If user clears the input, remove it from localStorage
      localStorage.removeItem('GEMINI_API_KEY_SECURE');
      setStatus({ type: 'success', message: 'API key cleared successfully.' });
      setIsSaving(false);
      return;
    }

    try {
      // Encrypt the key locally before saving
      const encrypted = await encryptData(apiKey.trim());
      localStorage.setItem('GEMINI_API_KEY_SECURE', encrypted);
      setStatus({ type: 'success', message: 'Gemini API key encrypted and saved locally.' });
    } catch (err) {
      setStatus({ type: 'error', message: 'Failed to securely encrypt your key.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="h-screen overflow-y-auto w-full bg-zinc-950 text-zinc-100 p-6 font-sans antialiased">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Header Section */}
        <section className="border-b border-zinc-900 pb-6">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100 font-sans">
            System Settings
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Configure your development environment properties and AI engine credentials.
          </p>
        </section>

        {/* Form Container */}
        <div className="bg-zinc-900/40 border border-zinc-900 rounded-xl overflow-hidden shadow-2xl p-6 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-3 h-3 rounded-full bg-indigo-500"></span>
            <h2 className="text-sm font-semibold text-zinc-300 uppercase tracking-widest font-mono">
              // Gemini LLM Provider Config
            </h2>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="api-key" className="block text-xs font-mono text-zinc-400">
                Gemini API Key:
              </label>
              <div className="relative">
                <input
                  id="api-key"
                  type={showKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-300 rounded-lg pl-4 pr-12 py-3 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all leading-relaxed"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer text-xs font-mono"
                >
                  {showKey ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            {/* Status Message */}
            {status.message && (
              <div className={`p-4 rounded-lg border text-xs font-mono flex items-center gap-2.5 ${
                status.type === 'success' 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
              }`}>
                <span className={`w-2 h-2 rounded-full ${status.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                {status.message}
              </div>
            )}

            {/* Submit Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-zinc-900">
              <span className="text-[11px] text-zinc-500 font-mono">
                Status: {apiKey ? 'Configured (Encrypted)' : 'Unset'}
              </span>
              
              <button
                type="submit"
                disabled={isSaving}
                className="px-5 py-2 text-xs font-mono font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-all duration-200 shadow-[0_4px_12px_rgba(79,70,229,0.2)] disabled:opacity-50 cursor-pointer flex items-center gap-2"
              >
                {isSaving ? (
                  <>
                    <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    SAVING...
                  </>
                ) : (
                  "Save Secure Key"
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Security / Privacy Warning Panel */}
        <section className="bg-zinc-900/10 border border-zinc-800/40 rounded-xl p-5 space-y-3.5">
          <div className="flex items-center gap-2 text-amber-500">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider">Device-Bound Security Notice</h3>
          </div>
          
          <p className="text-xs text-zinc-400 leading-relaxed">
            All API key configurations are kept strictly on your device. Keys are used only for local network requests and <strong className="text-zinc-200 font-medium">will never be synchronized, logged, or sent to our storage servers</strong>.
          </p>
        </section>

      </div>
    </div>
  );
}