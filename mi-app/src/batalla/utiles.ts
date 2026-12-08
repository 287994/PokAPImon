export const dormir = (ms: number) => new Promise<void>(r => setTimeout(r, ms)) /* Esta función pausa todo para permitir que otros procesos se ejecuten como las llamadas de eventos */ 
