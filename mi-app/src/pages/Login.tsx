import React, { useState } from 'react';
import type { Usuario } from '../services/sesion';
import './Login.css';

const API_URL = `${(import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:3000'}/usuarios`;

interface LoginProps {
    onAuthSuccess: (usuario: Usuario) => void;
}

export const Login: React.FC<LoginProps> = ({ onAuthSuccess }) => {
    const [isRegistering, setIsRegistering] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');


        if (!username.trim() || !password.trim()) {
            setError('ERROR: COMPLETA TODOS LOS CAMPOS');
            return;
        }

        if (isRegistering && password !== confirmPassword) {
            setError('ERROR: LAS CONTRASEÑAS NO COINCIDEN');
            return;
        }

        try {
            const url = isRegistering? API_URL : `${API_URL}/login`;
            const res= await fetch(url, {
                method:"POST",
                headers:{"Content-Type":"application/json"},
                body: JSON.stringify({
                    name: username,
                    contrasenia: password,})                
            })

            const cuerpo = await res.json().catch(() => null) as { error?: string; idUser?: number; name?: string } | null;

            if(!res.ok){
                setError(`ERROR: ${cuerpo?.error ?? 'algo salió mal en el proceso de sign in'}`)
                return;
            }

            if(isRegistering){
                setIsRegistering(false);
                setPassword('');
                setConfirmPassword('');
                setError('REGISTRO EXITOSO, AHORA INICIA SESION');
                return;
            }

            if (typeof cuerpo?.idUser !== 'number') {
                setError('ERROR: respuesta inválida del servidor');
                return;
            }
            onAuthSuccess({ idUser: cuerpo.idUser, name: cuerpo.name ?? username });

        } catch {
            setError('ERROR: problemas conectando con el servidor');
        }

    };

    return (
        <div className="login-wrapper">
            <div className="pokedex-body">
                <div className="pokedex-header">
                    <div className="camera-lens"></div>
                    <div className="led-lights">
                        <span className="led red"></span>
                        <span className="led yellow"></span>
                        <span className="led green"></span>
                    </div>
                </div>

                <div className="pokedex-screen">
                    <h2>{isRegistering ? 'NUEVO ENTRENADOR' : 'INICIAR SESIÓN'}</h2>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="username">NOMBRE ENTRENADOR</label>
                            <input
                                id="username"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Ej. AshMostaza67"
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">CONTRASEÑA</label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                            />
                        </div>

                        {isRegistering && (
                            <div className="form-group">
                                <label htmlFor="confirmPassword">CONFIRMAR CONTRASEÑA</label>
                                <input
                                    id="confirmPassword"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="••••••••"
                                />
                            </div>
                        )}

                        {error && <p className="error-msg">{error}</p>}

                        <button type="submit" className="btn-pokedex">
                            {isRegistering ? 'REGISTRAR DATOS' : 'INICIAR POKAPIMON'}
                        </button>
                    </form>
                </div>

                {/* Botón inferior de la carcasa */}
                <button
                    type="button"
                    className="btn-toggle"
                    onClick={() => {
                        setIsRegistering(!isRegistering);
                        setError('');
                    }}
                >
                    {isRegistering
                        ? 'VOLVER A INICIAR SESIÓN'
                        : 'REGISTRAR NUEVO ENTRENADOR'}
                </button>
            </div>
        </div>
    );
};