import React, { useState } from "react";
import { MessageCircle, ClipboardCheck, Users, ListChecks, ChevronRight, Check, X } from "lucide-react";

const TABS = [
  { id: "preguntas", label: "Preguntas", icon: MessageCircle },
  { id: "evaluacion", label: "Evaluación", icon: ClipboardCheck },
  { id: "rol", label: "Ejercicio de rol", icon: Users },
  { id: "procedimientos", label: "Procedimientos", icon: ListChecks },
];

const STOPWORDS = new Set([
  "que","como","cual","cuales","para","con","los","las","del","una","uno","unas","unos",
  "por","hay","hago","hace","cuando","donde","tengo","tiene","tienen","hacer","puedo",
  "debo","este","esta","esto","hola","hi","favor","hacen","sobre","hace","hacia",
]);

const FAQ = [
  // PRODUCTOS
  { cat: "productos", q: "¿Qué tallas manejamos en camisetas deportivas?", a: "Manejamos tallas de la S a la XXL. Si un cliente no encuentra su talla en piso, se puede consultar bodega o pedir por catálogo." },
  { cat: "productos", q: "¿Cómo recomiendo una zapatilla para correr?", a: "Pregunta el terreno (calle, trote, gimnasio), la frecuencia de uso y si tiene alguna molestia. Ofrece dos opciones y explica la diferencia de amortiguación." },
  { cat: "productos", q: "¿Qué diferencia hay entre una zapatilla de running y una urbana?", a: "La de running prioriza amortiguación y soporte para impacto repetido; la urbana prioriza estilo y comodidad casual, no está pensada para correr distancias largas." },
  { cat: "productos", q: "¿Tenemos productos para niños?", a: "Sí, contamos con línea infantil en calzado y ropa deportiva básica. Consulta el catálogo o disponibilidad en bodega según la tienda." },
  { cat: "productos", q: "¿Cómo sé si un producto está en stock en otra tienda?", a: "Consulta el sistema de inventario por tienda. Si no tienes acceso, pide apoyo al encargado de tienda." },
  { cat: "productos", q: "¿Qué material usan las camisetas deportivas?", a: "La mayoría son de poliéster transpirable (dry-fit). Revisa la etiqueta de cada producto para el detalle exacto." },
  { cat: "productos", q: "¿Cómo recomiendo una prenda para gimnasio vs para exteriores?", a: "Para gimnasio prioriza transpirabilidad y libertad de movimiento; para exteriores considera protección al clima (cortavientos, impermeable)." },
  { cat: "productos", q: "¿Qué hago si el cliente pregunta algo técnico que no sé responder?", a: "No inventes la respuesta. Dile que vas a confirmar y consulta al encargado o la ficha técnica del producto." },
  { cat: "productos", q: "¿Cómo explico la diferencia de precio entre dos zapatillas similares?", a: "Enfócate en materiales, tecnología de amortiguación y durabilidad, no solo en la marca. Sé honesto si la diferencia es principalmente de marca." },
  { cat: "productos", q: "¿Qué hago si un producto está exhibido pero descontinuado?", a: "Infórmalo al cliente con honestidad y ofrece el reemplazo vigente más parecido." },

  // VENTAS
  { cat: "ventas", q: "¿Cómo hago una venta cruzada (cross-selling)?", a: "Ofrece productos complementarios al que el cliente ya eligió: por ejemplo, medias deportivas o una mochila si compra zapatillas para correr." },
  { cat: "ventas", q: "¿Qué hago si el cliente duda entre dos productos?", a: "Resalta las diferencias clave según su necesidad y deja que decida sin presionarlo. Ofrece probar ambos si es posible." },
  { cat: "ventas", q: "¿Cómo cierro una venta cuando el cliente dice 'lo voy a pensar'?", a: "Pregunta qué duda tiene, refuerza el beneficio principal y ofrece guardarlo o apartarlo si aplica la política de la tienda." },
  { cat: "ventas", q: "¿Qué promociones puedo ofrecer?", a: "Solo las vigentes indicadas por el encargado o el sistema de precios. No inventes descuentos ni ofertas no autorizadas." },
  { cat: "ventas", q: "¿Cómo manejo a un cliente que solo quiere ver precios?", a: "Bríndale la información con amabilidad, sin presionar. Muchas veces vuelve a comprar si la atención fue buena." },
  { cat: "ventas", q: "Le prometí un descuento que no existe, ¿qué hago?", a: "Discúlpate de inmediato con el cliente, explica el error con honestidad y consulta al encargado si se puede hacer una excepción puntual." },
  { cat: "ventas", q: "¿Puedo presionar al cliente para que compre más rápido?", a: "No. La presión genera desconfianza y devoluciones. Guía la decisión, no la fuerces." },
  { cat: "ventas", q: "¿Qué hago si vendí un producto y luego noto que era el último y estaba reservado para otro cliente?", a: "Informa de inmediato al encargado para resolverlo, y comunícate con honestidad con el cliente afectado ofreciendo una alternativa." },
  { cat: "ventas", q: "¿Cómo manejo una venta a un cliente mayorista o distribuidor?", a: "Consulta con el encargado las condiciones especiales de precio y cantidad antes de cerrar la venta." },
  { cat: "ventas", q: "¿Qué hago si aplico mal un descuento en caja?", a: "Anúlalo antes de finalizar el ticket si es posible; si ya se emitió, repórtalo de inmediato al encargado para corregirlo." },

  // ATENCIÓN AL CLIENTE
  { cat: "atencion", q: "¿Cómo se hace un cambio de producto?", a: "El cliente debe traer el producto sin uso, con etiqueta y el ticket de compra, dentro de 15 días. Se revisa el estado y se genera la nota de cambio en caja." },
  { cat: "atencion", q: "¿Qué hago si un cliente reclama por un producto defectuoso?", a: "Escucha el reclamo, revisa el producto, y si aplica garantía, genera la hoja de garantía y remite al encargado." },
  { cat: "atencion", q: "¿Qué hago si un cliente llega molesto o alterado?", a: "Mantén la calma, escucha sin interrumpir, y muestra disposición a resolver. Si no puedes resolverlo, deriva al encargado sin ignorar al cliente." },
  { cat: "atencion", q: "¿Cómo atiendo a un cliente que no habla bien español?", a: "Usa lenguaje simple, apóyate en gestos o el producto físico, y si es necesario usa un traductor del celular." },
  { cat: "atencion", q: "¿Qué hago si no tengo la talla o el producto que pide el cliente?", a: "Ofrece revisar en otra tienda o bodega, o sugiere una alternativa similar. Toma sus datos si no hay solución." },
  { cat: "atencion", q: "Le di mal información a un cliente y ya se fue, ¿qué hago?", a: "Si tienes sus datos de contacto, comunícate para corregir la información. Si no, repórtalo al encargado para prevenir el mismo error." },
  { cat: "atencion", q: "¿Qué hago si un cliente exige hablar con el gerente por un error mío?", a: "Mantén la calma, no te pongas a la defensiva, y deriva al encargado con la información clara de lo ocurrido." },
  { cat: "atencion", q: "¿Cómo manejo a un cliente que se queja en redes sociales por algo ocurrido en tienda?", a: "No respondas tú directamente en el caso ni prometas nada; informa de inmediato al encargado o al área de comunicaciones." },
  { cat: "atencion", q: "¿Qué hago si un cliente pide hablar con alguien que no está disponible?", a: "Ofrece tomar sus datos y el motivo para que lo contacten apenas esté disponible, o busca a otro responsable de turno." },
  { cat: "atencion", q: "¿Cómo atiendo a un cliente con alguna discapacidad?", a: "Trátalo con naturalidad y respeto, pregunta si necesita ayuda específica y bríndala sin sobreactuar." },

  // PROCESOS INTERNOS
  { cat: "procesos", q: "¿Cómo abro la caja al inicio del turno?", a: "Cuenta el fondo inicial, regístralo en el sistema, verifica que la impresora de tickets tenga papel y confirma la apertura con el encargado." },
  { cat: "procesos", q: "¿Cómo cierro la caja al final del turno?", a: "Cuenta el efectivo y cuadra con el sistema, reporta cualquier diferencia, imprime el reporte de cierre y guarda el efectivo en la caja fuerte." },
  { cat: "procesos", q: "¿Qué hago si falta dinero al cuadrar caja?", a: "Repórtalo de inmediato al encargado, no intentes cubrirlo por tu cuenta. Se revisa junto con el reporte del sistema." },
  { cat: "procesos", q: "¿Cómo registro la llegada de mercadería nueva?", a: "Verifica la guía de remisión contra lo físico recibido, registra las unidades en el sistema y ubica los productos en su lugar." },
  { cat: "procesos", q: "¿Qué hago si un producto tiene el precio equivocado en el sistema?", a: "No lo vendas hasta confirmar el precio correcto con el encargado. Reporta el error para que se corrija." },
  { cat: "procesos", q: "Cobré de más o de menos por error, ¿qué hago?", a: "Repórtalo de inmediato al encargado. Si el cliente sigue en tienda, corrige el ticket; si ya se fue, sigue el protocolo interno de ajuste." },
  { cat: "procesos", q: "¿Qué hago si me equivoco al ingresar un producto en el sistema de inventario?", a: "Corrige el registro apenas lo notes y avisa al encargado si ya se generó una venta o movimiento con el dato erróneo." },
  { cat: "procesos", q: "¿Qué hago si un compañero comete un error frente a un cliente?", a: "No lo corrijas de forma brusca frente al cliente. Apóyalo con discreción y conversa el tema en privado después." },
  { cat: "procesos", q: "¿Qué hago si llega un cliente cuando estoy a punto de cerrar la tienda?", a: "Atiéndelo con la misma amabilidad, no le hagas sentir que estorba, salvo que la política de cierre indique lo contrario." },
  { cat: "procesos", q: "¿Qué hago si detecto un producto robado o hurto en proceso?", a: "No confrontes directamente. Avisa con discreción al encargado o seguridad siguiendo el protocolo de la tienda." },
];

const CATEGORY_LABEL = {
  productos: "Productos",
  ventas: "Ventas",
  atencion: "Atención al cliente",
  procesos: "Procesos internos",
};

function normalize(str) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[¿?¡!.,]/g, "")
    .trim();
}

function tokenize(str) {
  return normalize(str)
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

function searchFAQ(query) {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return null;

  let best = null;
  let bestScore = 0;

  for (const item of FAQ) {
    const itemTokens = tokenize(item.q + " " + item.a);
    let score = 0;
    for (const t of qTokens) {
      if (itemTokens.includes(t)) {
        score += 2;
      } else if (itemTokens.some((it) => it.startsWith(t) || t.startsWith(it))) {
        score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  return bestScore >= 2 ? best : null;
}

const QUIZ = [
  {
    q: "Un cliente quiere cambiar una camiseta comprada hace 20 días, sin etiqueta. ¿Qué haces?",
    options: ["Se la cambio igual", "Explico que superó el plazo y no tiene etiqueta, ofrezco alternativas", "La rechazo sin explicar"],
    correct: 1,
  },
  {
    q: "¿Cuál es el primer paso para recomendar una zapatilla deportiva?",
    options: ["Ofrecer la más cara", "Preguntar el uso que le dará el cliente", "Elegir por color"],
    correct: 1,
  },
  {
    q: "Un producto tiene defecto de fábrica. ¿Qué corresponde?",
    options: ["Ignorarlo", "Aplicar garantía y generar la hoja correspondiente", "Decirle que compre otro"],
    correct: 1,
  },
];

const PROCEDIMIENTOS = [
  {
    title: "Apertura de caja",
    steps: ["Contar el fondo inicial.", "Registrar el monto en el sistema.", "Verificar que la impresora de tickets tenga papel.", "Confirmar apertura con el encargado de turno."],
  },
  {
    title: "Cambios y devoluciones",
    steps: ["Verificar ticket de compra y estado del producto.", "Confirmar que estén dentro del plazo (15 días).", "Registrar el cambio en el sistema.", "Entregar nuevo producto o nota de crédito."],
  },
  {
    title: "Cierre de caja",
    steps: ["Contar el efectivo y cuadrar con el sistema.", "Reportar cualquier diferencia al encargado.", "Imprimir el reporte de cierre.", "Guardar el efectivo en la caja fuerte."],
  },
];

const ROLE_SCENARIOS = [
  {
    prompt: "Un cliente entra buscando zapatillas para empezar a correr, dice que nunca ha corrido antes.",
    options: [
      { text: "Le ofreces directamente el modelo más caro.", feedback: "No es lo ideal: primero hay que entender su necesidad antes de recomendar.", good: false },
      { text: "Le preguntas cuánto planea correr y si tiene alguna molestia física.", feedback: "Correcto: entender la necesidad antes de recomendar genera confianza.", good: true },
      { text: "Le dices que elija cualquiera porque todas son iguales.", feedback: "No es correcto: cada modelo tiene un uso distinto.", good: false },
    ],
  },
  {
    prompt: "Una clienta reclama molesta porque su pedido llegó incompleto.",
    options: [
      { text: "Le explicas con calma, revisas el pedido y ofreces una solución.", feedback: "Correcto: mantener la calma y ofrecer solución es la atención esperada.", good: true },
      { text: "Le dices que no es tu problema.", feedback: "No es correcto: siempre se debe dar seguimiento al cliente.", good: false },
      { text: "La ignoras hasta que se calme sola.", feedback: "No es correcto: hay que atender el reclamo de inmediato.", good: false },
    ],
  },
];

function TabButton({ tab, active, onClick }) {
  const Icon = tab.icon;
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "10px 16px",
        borderRadius: 10,
        border: "none",
        cursor: "pointer",
        fontWeight: 600,
        fontSize: 14,
        background: active ? "#111318" : "transparent",
        color: active ? "#F4D93E" : "#111318",
        transition: "all 0.15s ease",
      }}
    >
      <Icon size={16} />
      {tab.label}
    </button>
  );
}

function Preguntas() {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState(null);
  const [activeCat, setActiveCat] = useState("todas");

  const handleAsk = () => {
    const found = searchFAQ(query);
    setAnswer(
      found
        ? found.a
        : "No tengo esa respuesta registrada todavía. Consulta con tu encargado de tienda y avísanos para agregarla."
    );
  };

  const categories = ["todas", "productos", "ventas", "atencion", "procesos"];
  const filteredFAQ = activeCat === "todas" ? FAQ : FAQ.filter((f) => f.cat === activeCat);

  return (
    <div>
      <p style={{ color: "#5B6070", fontSize: 14, marginBottom: 16 }}>Escribe una duda sobre productos, atención al cliente, ventas o procesos internos.</p>
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAsk()}
          placeholder="Ej: ¿Cómo se hace un cambio de producto?"
          style={{ flex: 1, padding: "12px 14px", borderRadius: 10, border: "1.5px solid #E2E4EA", fontSize: 14, outline: "none" }}
        />
        <button onClick={handleAsk} style={{ background: "#F4D93E", border: "none", borderRadius: 10, padding: "0 18px", fontWeight: 700, cursor: "pointer" }}>
          Preguntar
        </button>
      </div>
      {answer && (
        <div style={{ background: "#F7F8FA", border: "1px solid #E2E4EA", borderRadius: 12, padding: 16, marginBottom: 20, fontSize: 14, lineHeight: 1.6 }}>
          {answer}
        </div>
      )}

      <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setActiveCat(c)}
            style={{
              border: "1px solid #E2E4EA",
              borderRadius: 20,
              padding: "6px 12px",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              background: activeCat === c ? "#111318" : "#fff",
              color: activeCat === c ? "#F4D93E" : "#111318",
            }}
          >
            {c === "todas" ? "Todas" : CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>

      <p style={{ fontSize: 12, color: "#9AA0AC", marginBottom: 8, fontWeight: 600, letterSpacing: 0.4 }}>PREGUNTAS FRECUENTES</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {filteredFAQ.map((f, i) => (
          <button
            key={i}
            onClick={() => setAnswer(f.a)}
            style={{ textAlign: "left", background: "#fff", border: "1px solid #E2E4EA", borderRadius: 10, padding: 12, cursor: "pointer", fontSize: 13, color: "#111318" }}
          >
            {f.q}
          </button>
        ))}
      </div>
    </div>
  );
}

function Evaluacion() {
  const [i, setI] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = QUIZ[i];

  const pick = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === q.correct) setScore((s) => s + 1);
  };

  const next = () => {
    if (i + 1 < QUIZ.length) {
      setI(i + 1);
      setSelected(null);
    } else {
      setDone(true);
    }
  };

  const restart = () => {
    setI(0);
    setSelected(null);
    setScore(0);
    setDone(false);
  };

  if (done) {
    return (
      <div style={{ textAlign: "center", padding: "30px 0" }}>
        <p style={{ fontSize: 40, fontWeight: 800 }}>{score}/{QUIZ.length}</p>
        <p style={{ color: "#5B6070", marginBottom: 20 }}>Preguntas correctas</p>
        <button onClick={restart} style={{ background: "#111318", color: "#F4D93E", border: "none", borderRadius: 10, padding: "10px 20px", fontWeight: 700, cursor: "pointer" }}>
          Repetir evaluación
        </button>
      </div>
    );
  }

  return (
    <div>
      <p style={{ fontSize: 12, color: "#9AA0AC", fontWeight: 600, marginBottom: 12 }}>PREGUNTA {i + 1} DE {QUIZ.length}</p>
      <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>{q.q}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {q.options.map((opt, idx) => {
          const isCorrect = idx === q.correct;
          const isSelected = idx === selected;
          let bg = "#fff", border = "#E2E4EA";
          if (selected !== null) {
            if (isCorrect) { bg = "#EAF8EE"; border = "#4CAF6D"; }
            else if (isSelected) { bg = "#FDECEC"; border = "#E5484D"; }
          }
          return (
            <button
              key={idx}
              onClick={() => pick(idx)}
              style={{ display: "flex", justifyContent: "space-between", alignItems: "center", textAlign: "left", background: bg, border: `1.5px solid ${border}`, borderRadius: 10, padding: 12, cursor: selected === null ? "pointer" : "default", fontSize: 14 }}
            >
              {opt}
              {selected !== null && isCorrect && <Check size={16} color="#4CAF6D" />}
              {selected !== null && isSelected && !isCorrect && <X size={16} color="#E5484D" />}
            </button>
          );
        })}
      </div>
      {selected !== null && (
        <button onClick={next} style={{ marginTop: 16, background: "#F4D93E", border: "none", borderRadius: 10, padding: "10px 20px", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
          {i + 1 < QUIZ.length ? "Siguiente" : "Ver resultado"} <ChevronRight size={16} />
        </button>
      )}
    </div>
  );
}

function Rol() {
  const [i, setI] = useState(0);
  const [pickedIdx, setPickedIdx] = useState(null);
  const scenario = ROLE_SCENARIOS[i];

  const choose = (idx) => setPickedIdx(idx);
  const next = () => {
    setPickedIdx(null);
    setI((i + 1) % ROLE_SCENARIOS.length);
  };

  return (
    <div>
      <p style={{ fontSize: 12, color: "#9AA0AC", fontWeight: 600, marginBottom: 12 }}>ESCENARIO {i + 1} DE {ROLE_SCENARIOS.length}</p>
      <div style={{ background: "#F7F8FA", border: "1px solid #E2E4EA", borderRadius: 12, padding: 16, marginBottom: 16, fontSize: 14, lineHeight: 1.6 }}>
        {scenario.prompt}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {scenario.options.map((opt, idx) => {
          const isPicked = idx === pickedIdx;
          return (
            <div key={idx}>
              <button
                onClick={() => choose(idx)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: isPicked ? (opt.good ? "#EAF8EE" : "#FDECEC") : "#fff",
                  border: `1.5px solid ${isPicked ? (opt.good ? "#4CAF6D" : "#E5484D") : "#E2E4EA"}`,
                  borderRadius: 10,
                  padding: 12,
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                {opt.text}
              </button>
              {isPicked && (
                <p style={{ fontSize: 13, color: opt.good ? "#2E7D46" : "#C4302B", marginTop: 6, paddingLeft: 4 }}>{opt.feedback}</p>
              )}
            </div>
          );
        })}
      </div>
      {pickedIdx !== null && (
        <button onClick={next} style={{ marginTop: 16, background: "#111318", color: "#F4D93E", border: "none", borderRadius: 10, padding: "10px 20px", fontWeight: 700, cursor: "pointer" }}>
          Siguiente escenario
        </button>
      )}
    </div>
  );
}

function Procedimientos() {
  const [open, setOpen] = useState(0);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {PROCEDIMIENTOS.map((p, idx) => (
        <div key={idx} style={{ border: "1px solid #E2E4EA", borderRadius: 12, overflow: "hidden" }}>
          <button
            onClick={() => setOpen(open === idx ? -1 : idx)}
            style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: 14, background: "#F7F8FA", border: "none", cursor: "pointer", fontWeight: 700, fontSize: 14 }}
          >
            {p.title}
            <ChevronRight size={16} style={{ transform: open === idx ? "rotate(90deg)" : "none", transition: "transform 0.15s" }} />
          </button>
          {open === idx && (
            <ol style={{ padding: "12px 32px", margin: 0, fontSize: 14, lineHeight: 1.9, color: "#333" }}>
              {p.steps.map((s, si) => <li key={si}>{s}</li>)}
            </ol>
          )}
        </div>
      ))}
    </div>
  );
}

export default function GrekosTrainer() {
  const [tab, setTab] = useState("preguntas");

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", fontFamily: "'Segoe UI', system-ui, sans-serif", background: "#fff", borderRadius: 20, overflow: "hidden", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
      <div style={{ background: "#111318", padding: "20px 24px" }}>
        <p style={{ color: "#F4D93E", fontWeight: 800, fontSize: 20, letterSpacing: 0.5, margin: 0 }}>GRÉKOS</p>
        <p style={{ color: "#B7BAC4", fontSize: 13, margin: "2px 0 0" }}>Asistente de capacitación</p>
      </div>
      <div style={{ display: "flex", gap: 4, padding: "12px 12px 0", flexWrap: "wrap" }}>
        {TABS.map((t) => (
          <TabButton key={t.id} tab={t} active={tab === t.id} onClick={() => setTab(t.id)} />
        ))}
      </div>
      <div style={{ padding: 24, minHeight: 360 }}>
        {tab === "preguntas" && <Preguntas />}
        {tab === "evaluacion" && <Evaluacion />}
        {tab === "rol" && <Rol />}
        {tab === "procedimientos" && <Procedimientos />}
      </div>
    </div>
  );
}