"use client";

import { useState } from "react";

// ====== Only these things need to be changed ======
const REPO = "divyanshmishra01/get-community";
const VERSION = "1.0.1";
const FILE_NAME = "Community.Setup.1.0.0.exe"; // name of the asset in the release
const SIZE_LABEL = "136 MB";
// Hash without the "sha256:" prefix, so it matches the certutil output
const SHA256 = "df152e1177fe3bfc9b2ca6276b6d1df51b2eeaf33c93cdc4fe221600446e30e0";
// ==================================================

// Link for a specific version. If you set artifactName to "Community-Setup.exe"
// in electron-builder, use the line below instead (it always points to the latest release automatically):
// https://github.com/${REPO}/releases/latest/download/Community-Setup.exe
const DOWNLOAD_URL = `https://github.com/${REPO}/releases/download/v${VERSION}/${FILE_NAME}`;

const styles = {
  card: {
    maxWidth: 560,
    padding: 24,
    borderRadius: 14,
    border: "1px solid rgba(128,128,128,0.3)",
    background: "rgba(128,128,128,0.06)",
    fontFamily: "inherit",
    lineHeight: 1.55,
  },
  title: { margin: 0, fontSize: 20, fontWeight: 650 },
  meta: { margin: "4px 0 16px", opacity: 0.7, fontSize: 14 },
  button: {
    display: "inline-block",
    padding: "12px 22px",
    borderRadius: 10,
    background: "#2563eb",
    color: "#fff",
    fontWeight: 600,
    textDecoration: "none",
  },
  note: {
    marginTop: 18,
    padding: "12px 14px",
    borderRadius: 10,
    background: "rgba(234,179,8,0.12)",
    border: "1px solid rgba(234,179,8,0.45)",
    fontSize: 14,
  },
  hashLabel: { marginTop: 16, fontSize: 13, opacity: 0.75 },
  hashRow: { display: "flex", gap: 8, alignItems: "center", marginTop: 6 },
  hash: {
    flex: 1,
    minWidth: 0,
    padding: "8px 10px",
    borderRadius: 8,
    background: "rgba(128,128,128,0.15)",
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
    fontSize: 12,
    wordBreak: "break-all",
  },
  copy: {
    padding: "8px 12px",
    borderRadius: 8,
    border: "1px solid rgba(128,128,128,0.4)",
    background: "transparent",
    color: "inherit",
    cursor: "pointer",
    fontSize: 13,
  },
};

export default function DownloadCard() {
  const [copied, setCopied] = useState(false);

  const copyHash = async () => {
    try {
      await navigator.clipboard.writeText(SHA256);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  return (
    <section style={styles.card} aria-labelledby="dl-title">
      <h3 id="dl-title" style={styles.title}>
        Community for Windows
      </h3>
      <p style={styles.meta}>
        Version {VERSION} · Windows 10/11 · {SIZE_LABEL}
      </p>

      <a href={DOWNLOAD_URL} style={styles.button} download>
        Download for Windows
      </a>

      <div style={styles.note} role="note">
        If Windows shows <strong>"Windows protected your PC"</strong>, click{" "}
        <strong>More info → Run anyway</strong>. This warning appears because the
        app is new and hasn't built up a reputation with Microsoft yet.
      </div>

      <div style={styles.hashLabel}>
        SHA256 to verify the file (on Windows: <code>certutil -hashfile {FILE_NAME} SHA256</code>)
      </div>
      <div style={styles.hashRow}>
        <code style={styles.hash}>{SHA256}</code>
        <button type="button" onClick={copyHash} style={styles.copy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </section>
  );
}