import React, { useEffect, useState } from 'react';
import { urlIconoObjeto, urlIconoPokemon } from '../batalla/recursos';

export const IconoPokemon: React.FC<{ id: number; alto?: number }> = ({ id, alto = 36 }) => {
    const [src, setSrc] = useState<string | null>(null);
    useEffect(() => {
        let activo = true;
        void urlIconoPokemon(id).then((u) => activo && setSrc(u));
        return () => {
            activo = false;
        };
    }, [id]);
    return src ? (
        <img src={src} alt="" style={{ height: alto, imageRendering: 'pixelated' }} />
    ) : (
        <span style={{ display: 'inline-block', height: alto, width: alto * 1.33 }} />
    );
};

export const IconoObjeto: React.FC<{ clave: string; alto?: number }> = ({ clave, alto = 28 }) => {
    const [src, setSrc] = useState<string | null>(null);
    useEffect(() => {
        let activo = true;
        void urlIconoObjeto(clave).then((u) => activo && setSrc(u));
        return () => {
            activo = false;
        };
    }, [clave]);
    return src ? (
        <img src={src} alt="" style={{ height: alto, imageRendering: 'pixelated' }} />
    ) : (
        <span style={{ display: 'inline-block', height: alto, width: alto }} />
    );
};
