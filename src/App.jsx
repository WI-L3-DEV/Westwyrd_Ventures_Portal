import React, { useEffect, useState } from 'react';

// Replace this with your exact S3 bucket URL from Account B
const TELEMETRY_URL = "https://westwyrd-telemetry-drop.s3.amazonaws.com/telemetry.csv";

const App = () => {
    const [scrolled, setScrolled] = useState(false);
    const [telemetry, setTelemetry] = useState([]);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // LIVE MATRIX DEAD-DROP FETCH
    useEffect(() => {
        const fetchTelemetry = async () => {
            try {
                const response = await fetch(TELEMETRY_URL);
                if (response.ok) {
                    const text = await response.text();
                    // Basic CSV parsing logic
                    const rows = text.split('\n').filter(row => row.trim() !== '');
                    const parsed = rows.slice(1).map(row => {
                        const cols = row.split(',');
                        if(cols.length >= 4) {
                            return {
                                domain: cols[0],
                                target: cols[1],
                                state: cols[2],
                                interpretation: cols[3]
                            };
                        }
                        return null;
                    }).filter(Boolean);
                    setTelemetry(parsed);
                }
            } catch (error) {
                console.log("[UMBRA] Telemetry Sync Offline or initializing...");
            }
        };

        fetchTelemetry();
        const interval = setInterval(fetchTelemetry, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="matrix-container">
            <style>{`
                :root {
                    --bg-dark: #050505;
                    --text-primary: #ffffff;
                    --text-secondary: #a1a1aa;
                    --accent-cyan: #22d3ee;
                    --accent-red: #ef4444;
                    --glass-bg: rgba(255, 255, 255, 0.03);
                    --glass-border: rgba(255, 255, 255, 0.08);
                }
                
                body {
                    margin: 0;
                    padding: 0;
                    background-color: var(--bg-dark);
                    color: var(--text-primary);
                    font-family: 'Inter', -apple-system, sans-serif;
                    overflow-x: hidden;
                }

                .matrix-container {
                    min-height: 100vh;
                    background: radial-gradient(circle at 50% 0%, #111111 0%, var(--bg-dark) 100%);
                }

                .nav-header {
                    position: fixed;
                    top: 0;
                    width: 100%;
                    padding: 1.5rem 3rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    z-index: 100;
                    transition: all 0.3s ease;
                    backdrop-filter: ${scrolled ? 'blur(12px)' : 'none'};
                    background: ${scrolled ? 'rgba(5,5,5,0.8)' : 'transparent'};
                    border-bottom: ${scrolled ? '1px solid var(--glass-border)' : 'none'};
                }

                .brand-title {
                    font-size: 1.2rem;
                    font-weight: 700;
                    letter-spacing: 0.2em;
                    text-transform: uppercase;
                }

                .status-indicator {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    font-size: 0.8rem;
                    color: var(--text-secondary);
                    letter-spacing: 0.1em;
                }

                .pulse-dot {
                    width: 8px;
                    height: 8px;
                    background-color: var(--accent-cyan);
                    border-radius: 50%;
                    box-shadow: 0 0 10px var(--accent-cyan);
                    animation: pulse 2s infinite;
                }

                @keyframes pulse {
                    0% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.5; transform: scale(1.2); }
                    100% { opacity: 1; transform: scale(1); }
                }

                .hero-section {
                    padding: 12rem 3rem 6rem;
                    max-width: 1200px;
                    margin: 0 auto;
                }

                .hero-title {
                    font-size: 4rem;
                    font-weight: 300;
                    line-height: 1.1;
                    margin-bottom: 2rem;
                    letter-spacing: -0.02em;
                }

                .hero-subtitle {
                    font-size: 1.2rem;
                    color: var(--text-secondary);
                    max-width: 800px;
                    line-height: 1.6;
                    margin-bottom: 4rem;
                }

                .quadrivium-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                    gap: 2rem;
                    margin-bottom: 6rem;
                }

                .glass-card {
                    background: var(--glass-bg);
                    backdrop-filter: blur(16px);
                    border: 1px solid var(--glass-border);
                    border-radius: 12px;
                    padding: 2rem;
                    transition: transform 0.3s ease, border-color 0.3s ease;
                }

                .glass-card:hover {
                    transform: translateY(-5px);
                    border-color: rgba(255,255,255,0.2);
                }

                .card-title {
                    font-size: 1.5rem;
                    font-weight: 600;
                    margin-bottom: 1rem;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }

                .card-body {
                    color: var(--text-secondary);
                    line-height: 1.5;
                    font-size: 0.95rem;
                }

                .telemetry-section {
                    max-width: 1200px;
                    margin: 0 auto 6rem;
                    padding: 0 3rem;
                }

                .telemetry-title {
                    font-size: 2rem;
                    margin-bottom: 2rem;
                    font-weight: 300;
                }

                .data-table {
                    width: 100%;
                    border-collapse: collapse;
                }

                .data-table th, .data-table td {
                    padding: 1.5rem;
                    text-align: left;
                    border-bottom: 1px solid var(--glass-border);
                }

                .data-table th {
                    color: var(--text-secondary);
                    font-weight: 500;
                    font-size: 0.85rem;
                    text-transform: uppercase;
                    letter-spacing: 0.1em;
                }

                .data-table tr {
                    transition: background 0.3s ease;
                }

                .data-table tr:hover {
                    background: rgba(255,255,255,0.02);
                }

            `}</style>

            <nav className="nav-header">
                <div className="brand-title">WESTWYRD RESERVE</div>
                <div className="status-indicator">
                    <div className="pulse-dot"></div>
                    INFRASTRUCTURE SECURE
                </div>
            </nav>

            <main>
                <section className="hero-section">
                    <h1 className="hero-title">
                        Absolute State.<br />
                        Mathematical Sovereignty.
                    </h1>
                    <p className="hero-subtitle">
                        The Westwyrd Network operates as an independent, fully autonomous private reserve. 
                        We manage a highly classified digital treasury exceeding $10.8 billion entirely in-house, 
                        utilizing proprietary artificial intelligence, military-grade cryptography, and zero-knowledge logic. 
                        We do not rely on objective trust; we enforce truth through mathematics.
                    </p>

                    <div className="quadrivium-grid">
                        <div className="glass-card">
                            <h3 className="card-title">01 / DAEDALUS</h3>
                            <p className="card-body">
                                <strong>Cognition.</strong> The control plane and intelligence layer. DAEDALUS models outcomes, 
                                runs multi-perspectival arbitration scoring (VVALT), and fuses data to generate highly structured intent.
                            </p>
                        </div>
                        <div className="glass-card">
                            <h3 className="card-title">02 / VALKYR</h3>
                            <p className="card-body">
                                <strong>Judgment.</strong> The execution boundary. VALKYR intercepts intent, validates it against zero-knowledge proofs and strict policy limits, and physically slashes non-compliant algorithms.
                            </p>
                        </div>
                        <div className="glass-card">
                            <h3 className="card-title">03 / UMBRA</h3>
                            <p className="card-body">
                                <strong>Invisibility.</strong> The perimeter shield. UMBRA annihilates origin metadata, enforces explicit zero-knowledge data routing, and governs the Silence Paymaster protocols.
                            </p>
                        </div>
                        <div className="glass-card">
                            <h3 className="card-title">04 / ABRAXAS</h3>
                            <p className="card-body">
                                <strong>Perception.</strong> The spatial operator stratum. ABRAXAS converts the invisible mechanics of the system into high-dimensional geometric reality for real-time forensic visualization.
                            </p>
                        </div>
                    </div>
                </section>

                <section className="telemetry-section">
                    <h2 className="telemetry-title">Live Operational Matrix</h2>
                    <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Operational Domain</th>
                                    <th>Target Value</th>
                                    <th>Current State</th>
                                    <th>System Interpretation</th>
                                </tr>
                            </thead>
                            <tbody>
                                {telemetry.length > 0 ? (
                                    telemetry.map((row, idx) => (
                                        <tr key={idx}>
                                            <td>{row.domain}</td>
                                            <td>{row.target}</td>
                                            <td style={{ color: row.state.includes('LOCK') || row.state.includes('Override') ? '#ef4444' : '#10b981' }}>
                                                {row.state}
                                            </td>
                                            <td>{row.interpretation}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="4" style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)" }}>
                                            [UMBRA] Synchronizing with QPU Interface...
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default App;
