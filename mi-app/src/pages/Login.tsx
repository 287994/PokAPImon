import React, { useState } from 'react';
import type { Usuario } from '../services/sesion';
import './Login.css';
//Importa las funciones de comunicacion con el backend
import { iniciarSesion, registrarUsuario } from '../services/usuariosService';

//Definir interfaz que exige main.tsx
interface LoginProps {
    onAuthSuccess: (usuario: Usuario) => void;
}

//Desestructura onAuthSuccess para usarlo sin escribir props.onAuthSuccess
export const Login: React.FC<LoginProps> = ({ onAuthSuccess }) => {
    //Bandera para alternar el modo de pantalla
    const [isRegistering, setIsRegistering] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');

    //Funcion async al enviar el formulario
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

        const respuesta = isRegistering ? await registrarUsuario(username, password) : await iniciarSesion(username, password);

        if (respuesta === null) {
            setError("ERROR: algo salió mal en el proceso de sign in");
            return;
        }

        if(isRegistering){
            setIsRegistering(false);
            setPassword('');
            setConfirmPassword('');
            setError('REGISTRO EXITOSO, AHORA INICIA SESION');
            return;
        }

        const userP=await iniciarSesion(username,password);

        if (!userP) {
            setError('Usuario o contraseña incorrectos');
            return;
        }
        //Login exitoso y le pasa el nombre de usuario a main.tsx
        onAuthSuccess(userP);

    };

    return (
        //Contenedor para centrar la pokedex, añadir la carcasa y botones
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

                {//Pantalla oscura
                }
                <div className="pokedex-screen">
                    <h2>{isRegistering ? 'NUEVO ENTRENADOR' : 'INICIAR SESIÓN'}</h2>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            {
                            //Conecta la etiqueta con el input de username
                            }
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

                {//Boton inferior de la carcasa
                }
                <button
                    type="button"
                    className="btn-toggle"
                    onClick={() => {
                        setIsRegistering(!isRegistering);
                        setError('');
                    }}
                >
                    {isRegistering ? 'VOLVER A INICIAR SESIÓN' : 'REGISTRAR NUEVO ENTRENADOR'}
                </button>
            </div>
        </div>
    );
};