import { useCallback, useEffect, useState } from "react";
import { App } from "antd";
import api, { mensajeError } from "../api/cliente";

// Trae una lista de la API; si url es null no hace la petición
export default function useDatos(url, inicial = []) {
  const { message } = App.useApp();
  const [datos, setDatos] = useState(inicial);
  const [cargando, setCargando] = useState(false);

  const recargar = useCallback(async () => {
    if (!url) return;
    setCargando(true);
    try {
      const { data } = await api.get(url);
      setDatos(data);
    } catch (e) {
      message.error(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, [url, message]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { datos, cargando, recargar, setDatos };
}
