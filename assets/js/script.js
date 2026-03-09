const formulario = document.getElementById(`formularioTarea`);
const listaTareas = document.getElementById(`listaTarea`);

function actualizarReloj() {
  const ahora = new Date();

  const opcionesFecha = {
    day: "2-digit",
    month: "long",
    year: "numeric",
  };
  const fechaString = ahora.toLocaleDateString("es-ES", opcionesFecha);

  const horaString = ahora.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  document.getElementById("current-date").textContent = fechaString;
  document.getElementById("current-time").textContent = horaString;
}

// Definir la clase Tarea con propiedades y métodos
class Tarea {
  constructor(id, descripcion, estado = "pendiente", fechaLimite = null) {
    this.id = id;
    this.descripcion = descripcion;
    this.estado = estado;
    this.fechaCreacion = new Date();
    this.fechaLimite = fechaLimite ? new Date(fechaLimite) : null;
  }
  cambiarEstado(nuevoEstado) {
    this.estado = nuevoEstado;
  }
}

class gestorTareas {
  constructor() {
    const data = JSON.parse(localStorage.getItem("tareas")) || [];
    this.tareas = data.map(
      (t) => new Tarea(t.id, t.descripcion, t.estado, t.fechaLimite),
    );
  }
  agregarTarea(tarea) {
    this.tareas.push(tarea);
    this.guardarTareas();
  }
  eliminarTarea(id) {
    this.tareas = this.tareas.filter((tarea) => tarea.id !== id);
    this.guardarTareas();
  }
  guardarTareas() {
    localStorage.setItem(`tareas`, JSON.stringify(this.tareas));
  }
}

const gestor = new gestorTareas();
const lista = document.getElementById("listaTarea");

document.getElementById("formularioTarea").addEventListener("submit", (e) => {
  e.preventDefault();
  const desc = document.getElementById("descripcion").value;
  const fechaLimite = document.getElementById("fechaLimite").value;
  const nueva = new Tarea(Date.now(), desc, "pendiente", fechaLimite);

  // Simular retraso de 1 segundo para mostrar el mensaje de creación
  setTimeout(() => {
    gestor.agregarTarea(nueva);
    renderTareas();
    alert("¡Nueva tarea creada!");
  }, 1000);
  e.target.reset();
  console.log("Tarea creada:", nueva);
});

function renderTareas() {
  listaTareas.innerHTML = "";
  gestor.tareas.forEach((t) => {
    const li = document.createElement("li");
    const { texto, clase } = calcularTiempoRestante(t.fechaLimite);
    li.innerHTML = `
          <span>${t.descripcion} <span class="estado">(${t.estado})</span>
          ${t.fechaLimite ? `<span class="fecha">Límite: ${t.fechaLimite.toLocaleDateString()}</span>` : ""}
          ${t.fechaLimite ? `<span class="contador ${clase}">${texto}</span>` : ""}
          </span>
          <div>
            <button onclick="cambiarEstado(${t.id})">✔</button>
            <button onclick="eliminar(${t.id})">🗑</button>
          </div>
        `;
    listaTareas.appendChild(li);
  });
}

function calcularTiempoRestante(fechaLimite) {
  if (!fechaLimite) return { texto: "", clase: "" };
  const ahora = new Date();
  const limite = new Date(fechaLimite);
  const diferencia = limite - ahora;
  if (diferencia <= 0) return { texto: "¡Vencida!", clase: "rojo" }; // tarea vencida
  const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
  const horas = Math.floor((diferencia / (1000 * 60 * 60)) % 24);
  const minutos = Math.floor((diferencia / (1000 * 60)) % 60);
  const segundos = Math.floor((diferencia / 1000) % 60);
  let clase = "verde";
  if (diferencia < 1000 * 60 * 60)
    clase = "rojo"; // menos de 1 hora
  else if (diferencia < 1000 * 60 * 60 * 24) clase = "amarillo"; //menos de 24 horas
  const texto = `${dias}d ${horas}h ${minutos}m ${segundos}s`;

  console.log("tiempo restante:", texto, "clase:", clase);
  return { texto: `${dias}d ${horas}h ${minutos}m ${segundos}s`, clase };
}

function cambiarEstado(id) {
  const tarea = gestor.tareas.find((t) => t.id === id);
  if (!tarea) return;
  console.log(`Cambiando estado de tarea ${id} de ${tarea.estado}`);
  console.log(tarea);
  tarea.estado = tarea.estado === "pendiente" ? "completada" : "pendiente";
  gestor.guardarTareas();
  renderTareas();
}

function eliminar(id) {
  gestor.eliminarTarea(id);
  renderTareas();
}

// Función para obtener el clima usando la API de WeatherAPI
async function obtenerClima() {
  try {
    // Usamos la API con tu key y la ubicación (Gran Santiago, Chile)
    const response = await fetch(
      `https://api.weatherapi.com/v1/current.json?key=a7eeff849cc84732968174325261401&q=Santiago,Chile&lang=es`,
    );
    const data = await response.json();

    // Extraemos datos relevantes
    const ciudad = data.location.name;
    const region = data.location.region;
    const pais = data.location.country;
    const temperatura = data.current.temp_c;
    const condicion = data.current.condition.text;

    // Mostramos en el HTML
    document.getElementById("weather").textContent =
      `🌤️ Clima en ${ciudad}, ${region}, ${pais}: ${temperatura}°C - ${condicion}`;

    console.log("Datos del clima:", data);
  } catch (error) {
    console.error("Error al obtener el clima:", error);
    document.getElementById("weather").textContent =
      "No se pudo obtener el clima.";
  }
}
// Actualizar contador cada segundo
setInterval(renderTareas, 1000);

// Inicializar
renderTareas();
actualizarReloj();
obtenerClima();
