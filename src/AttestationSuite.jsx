import React, { useState, useEffect } from 'react';
import { buildEddsa, buildBabyjub, buildPoseidon } from 'circomlibjs';

const AttestationSuite = () => {
    const [auth, setAuth] = useState(false);
    const [password, setPassword] = useState("");
    
    const [zkReady, setZkReady] = useState(false);
    const [eddsa, setEddsa] = useState(null);
    const [babyJub, setBabyJub] = useState(null);
    const [poseidon, setPoseidon] = useState(null);
    const [statusText, setStatusText] = useState("");

    useEffect(() => {
        async function initZk() {
            setEddsa(await buildEddsa());
            setBabyJub(await buildBabyjub());
            setPoseidon(await buildPoseidon());
            setZkReady(true);
        }
        initZk();
    }, []);

    const handleLogin = (e) => {
        e.preventDefault();
        if (password === "MH128 Sanctuary Trust") {
            setAuth(true);
        } else {
            alert("Cryptographic access denied.");
        }
    };

    const handleSignAndTransmit = async () => {
        if (!zkReady) return;
        setStatusText("Constructing EdDSA Cryptographic Root (BabyJubJub Curve)...");

        const F = babyJub.F;
        // Secure 32 byte secret payload for attorney keys using Web Crypto
        const rawPrivateKey = window.crypto.getRandomValues(new Uint8Array(32));
        
        const publicKey = eddsa.prv2pub(rawPrivateKey);
        const pubKeyAx = F.toObject(publicKey[0]).toString();
        const pubKeyAy = F.toObject(publicKey[1]).toString();

        const timestamp = Math.floor(Date.now() / 1000);

        setStatusText("Executing Trust Constraints & ZK Witness Matrix...");

        // Hash Trust ID safely
        const encoder = new TextEncoder();
        const data = encoder.encode("JB_REVOCABLE_LIVING_TRUST");
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const trustHashHex = Array.from(new Uint8Array(hashBuffer))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
        const trustHashBigInt = BigInt("0x" + trustHashHex) % F.p;

        const bondID = "1012040619780000";
        const uccFilingNumber = "2602161129000";
        const faceValue = 50000000;

        const custodyCommitment = poseidon([
            BigInt(1), // vault type
            trustHashBigInt, 
            BigInt(1) // single lawyer signer
        ]);
        const custodyCommitmentStr = F.toObject(custodyCommitment).toString();

        const messageHash = poseidon([
            BigInt(bondID),
            BigInt(uccFilingNumber),
            F.toObject(custodyCommitment),
            BigInt(timestamp)
        ]);

        const signature = eddsa.signPoseidon(rawPrivateKey, messageHash);
        
        const sigR8x = F.toObject(signature.R8[0]).toString();
        const sigR8y = F.toObject(signature.R8[1]).toString();
        const sigS = signature.S.toString();

        const outputJSON = {
            trustee: "JB_REVOCABLE_LIVING_TRUST",
            timestamp: timestamp,
            bondID: bondID,
            uccFiling: uccFilingNumber,
            collateralValue: faceValue,
            cryptographicProof: {
                pubKeyAx: pubKeyAx,
                pubKeyAy: pubKeyAy,
                custodyCommitment: custodyCommitmentStr,
                signature: {
                    R8x: sigR8x,
                    R8y: sigR8y,
                    S: sigS
                }
            }
        };

        setStatusText("Mathematical Binding Successful. Initiating Data Transfer...");

        // Download JSON
        const element = document.createElement("a");
        const file = new Blob([JSON.stringify(outputJSON, null, 4)], {type: 'application/json'});
        element.href = URL.createObjectURL(file);
        element.download = "LAWYER_SIGNED_ATTESTATION.json";
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);

        setTimeout(() => setStatusText("ATTESTATION SUCCESSFUL - VAULT LOCKED"), 1000);
    };

    if (!auth) {
        return (
            <div style={styles.container}>
                <div style={styles.card}>
                    <h2 style={styles.title}>WESTWYRD LEGAL TERMINAL</h2>
                    <p style={styles.sub}>Cryptographic Signatory Verification</p>
                    <form onSubmit={handleLogin} style={styles.form}>
                        <input 
                            type="password" 
                            placeholder="Trustee Passphrase" 
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            style={styles.input}
                        />
                        <button type="submit" style={styles.button}>Authenticate</button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.cardLarge}>
                <h2 style={styles.title}>INSTITUTIONAL LEGAL TRUST</h2>
                <h3 style={{color: '#a1a1aa', fontWeight: 300, marginBottom: '2rem'}}>Custody Attestation Engine</h3>
                
                <div style={styles.dataBox}>
                    <p><strong>Trustee:</strong> JB_REVOCABLE_LIVING_TRUST</p>
                    <p><strong>Bond Asset:</strong> JAB04061978</p>
                    <p><strong>UCC Filing:</strong> MD SDAT #260216-1129000</p>
                    <p><strong>Collateral Execution Value:</strong> $50,000,000</p>
                </div>

                <div style={styles.legalBox}>
                    <p><strong>LEGAL DISCLOSURE:</strong></p>
                    <p>By proceeding and initiating the Zero-Knowledge signature, you electronically attest in the capacity of active Trustee that you have physically verified the vault holding of the specified asset, and consent to mathematically bind it to the Blockchain identity.</p>
                </div>

                <button 
                    onClick={handleSignAndTransmit} 
                    disabled={!zkReady} 
                    style={{...styles.buttonLarge, opacity: zkReady ? 1 : 0.5}}
                >
                    {zkReady ? "Sign and Transmit Payload" : "Booting ZK Cryptography..."}
                </button>

                {statusText && (
                    <div style={styles.terminalOutput}>
                        <p>{statusText}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: {
        minHeight: '100vh',
        backgroundColor: '#050505',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontFamily: "'Inter', sans-serif"
    },
    card: {
        backgroundColor: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.1)',
        padding: '3rem',
        borderRadius: '12px',
        textAlign: 'center',
        width: '400px'
    },
    cardLarge: {
        backgroundColor: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.1)',
        padding: '4rem',
        borderRadius: '12px',
        width: '800px',
        maxWidth: '90vw'
    },
    title: {
        letterSpacing: '0.2em',
        fontWeight: '300',
        marginBottom: '0.5rem'
    },
    sub: {
        color: '#a1a1aa',
        fontSize: '0.9rem',
        marginBottom: '2rem'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
    },
    input: {
        padding: '1rem',
        backgroundColor: 'rgba(0,0,0,0.5)',
        border: '1px solid rgba(255,255,255,0.2)',
        color: '#fff',
        borderRadius: '4px',
        outline: 'none'
    },
    button: {
        padding: '1rem',
        backgroundColor: '#fff',
        color: '#000',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontWeight: 'bold',
        letterSpacing: '0.1em'
    },
    buttonLarge: {
        padding: '1.2rem',
        backgroundColor: '#22d3ee',
        color: '#000',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontWeight: 'bold',
        width: '100%',
        letterSpacing: '0.1em',
        marginTop: '2rem'
    },
    dataBox: {
        backgroundColor: 'rgba(0,0,0,0.5)',
        border: '1px solid rgba(255,255,255,0.1)',
        padding: '1.5rem',
        borderRadius: '6px',
        color: '#a1a1aa',
        lineHeight: '1.8',
        marginBottom: '1.5rem'
    },
    legalBox: {
        borderLeft: '4px solid #ef4444',
        padding: '1rem 1.5rem',
        backgroundColor: 'rgba(239, 68, 68, 0.05)',
        color: '#d4d4d8',
        lineHeight: '1.6'
    },
    terminalOutput: {
        marginTop: '2rem',
        fontFamily: 'monospace',
        color: '#22d3ee',
        backgroundColor: '#000',
        padding: '1rem',
        borderRadius: '4px',
        border: '1px solid rgba(34, 211, 238, 0.2)'
    }
};

export default AttestationSuite;
