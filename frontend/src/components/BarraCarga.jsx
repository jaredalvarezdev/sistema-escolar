import { useEffect, useState } from "react";
import { escucharCarga } from "../api/cliente";

// Barra delgada animada en la parte de arriba mientras la API está respondiendo.
// Espera un momento antes de aparecer para no parpadear en respuestas rápidas.
export default function BarraCarga() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let espera;
    const quitar = escucharCarga((pendientes) => {
      clearTimeout(espera);
      if (pendientes > 0) espera = setTimeout(() => setVisible(true), 150);
      else espera = setTimeout(() => setVisible(false), 200);
    });
    return () => {
      clearTimeout(espera);
      quitar();
    };
  }, []);

  return (
    <div className={`barra-carga${visible ? " visible" : ""}`} role="progressbar" aria-hidden={!visible}>
      <div className="barra-carga-relleno" />
    </div>
  );
}
