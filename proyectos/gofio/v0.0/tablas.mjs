// Tablas de los capítulos 1-3 de Gofio, ejecutadas UNA vez con node sobre el código de la v0.1.1 (commit 8d211df).
// Cómo ejecutarlo: clona github.com/sergiolearns/gofio, haz «git checkout 8d211df», copia aquí este archivo y ejecuta «node tablas.mjs».
import * as G from './js/cerebro/index.js';
const P = G.PLANTILLA_SERGIO;
const out = {};
// ── Capítulo 1: energía (R1), proteína (R7), ritmos (R4, R5) y margen del gasto (R2)
const peso = 78.2, alt = 182, edad = 19;
const rmr = 10 * peso + 6.25 * alt - 5 * edad + 5;
out.mifflin = { rmr, pal: [1.55, 1.70, 1.85].map((p) => [p, Math.round(rmr * p)]) };
out.proteina = [1.6, 1.8, 2.0, 2.2].map((g) => [g, Math.round(g * peso)]);
out.ritmos = [0.25, 0.5, 0.7, 1].map((p) => [p, +(peso * p / 100).toFixed(2), Math.round(peso * p / 100 * 6500 / 7)]);
out.margen = [7, 14, 21, 28].map((n) => { const sxx = n * (n * n - 1) / 12; const se = 0.5 / Math.sqrt(sxx); const kgsem = 1.96 * se * 7; const kcal = 1.96 * se * 6500; return [n, +kgsem.toFixed(2), Math.round(kcal)]; });
out.densidad = [8, 10, 12, 15].map((F) => { const f = F / (F + 10.4); return [F, +f.toFixed(2), Math.round(f * 9441 + (1 - f) * 1816)]; });
// e1RM del libro
out.e1rm = [[70, 8, 2], [70, 8, 0], [100, 5, 1], [60, 12, 1]].map(([p, r, i]) => [p, r, i, +G.e1rm(p, r, i).toFixed(1)]);
// Volumen de la plantilla (propuesta A)
out.volA = G.volumenPlantilla(P);
out.dias = P.dias.map((d) => [d.id, d.nombre, d.ejercicios.reduce((s, e) => s + e.series, 0)]);
// ── Capítulo 3: el planificador con el ejemplo del libro
const hacer = (diaId, fecha, hora = 18) => { const ts = Date.parse(`${fecha}T${String(hora).padStart(2, '0')}:00:00`); return G.diaDe(P, diaId).ejercicios.flatMap((e) => Array.from({ length: e.series }, () => ({ ejercicioId: e.ej, fecha, ts }))); };
const lunes = '2026-11-16';
const series = hacer(P.dias[0].id, lunes);
const sesiones = [{ fecha: lunes, diaId: P.dias[0].id }];
const hist = []; for (let w = 1; w <= 4; w++) for (const k of [0, 1, 2]) { const f = new Date(Date.parse(lunes) - (7 * w - k * 2) * 86400000).toISOString().slice(0, 10); hist.push({ fecha: f, diaId: P.dias[k].id }); }
const mar = G.planificar({ plantilla: P, series, sesiones: [...hist, ...sesiones], hoy: '2026-11-17', ahora: Date.parse('2026-11-17T18:00:00') });
out.martes = { dia: mar.diaId, razon: mar.razon, quedan: mar.quedan, esperadas: mar.esperadas, punt: mar.puntuaciones, motivo: mar.motivo, frescura: Object.entries(mar.frescura).filter(([, f]) => f < 1).map(([m]) => m), deuda: mar.deuda };
const s2 = [...series, ...hacer(mar.diaId, '2026-11-17')];
const mie = G.planificar({ plantilla: P, series: s2, sesiones: [...hist, ...sesiones, { fecha: '2026-11-17', diaId: mar.diaId }], hoy: '2026-11-18', ahora: Date.parse('2026-11-18T18:00:00'), diasPorSemana: 3 });
out.miercoles = { tipo: mie.tipo, grandes: mie.grandes, ejercicios: mie.ejercicios, vol: mie.ejercicios ? G.volumen(mie.ejercicios) : null, total: mie.ejercicios ? mie.ejercicios.reduce((s, e) => s + e.series, 0) : 0 };
// Progresión
out.prog = [
  ['todas en el tope', G.proximaVez({ peso: 70, series: [{ reps: 10, rir: 2 }, { reps: 10, rir: 1 }, { reps: 10, rir: 1 }], repMin: 8, repMax: 10, tipo: 'multi', escalon: 2.5 })],
  ['no todas', G.proximaVez({ peso: 70, series: [{ reps: 10, rir: 1 }, { reps: 9, rir: 1 }, { reps: 8, rir: 1 }], repMin: 8, repMax: 10, tipo: 'multi', escalon: 2.5 })],
  ['fallo corto', G.proximaVez({ peso: 70, series: [{ reps: 7, rir: 0 }, { reps: 6, rir: 0 }], repMin: 8, repMax: 10, tipo: 'multi', escalon: 2.5 })],
];
out.escalones = [G.siguienteEscalon(20, [10, 12.5, 15, 17.5, 20, 22.5, 25], 1), G.siguienteEscalon(57.5, 2.5, 1), G.redondearAEscalon(99, 2.5)];
// Vuelta
const v = G.vuelta(['2026-10-20'], '2026-11-16');
out.vuelta = { v, aplicada: G.aplicarVuelta({ peso: 110, series: 3, rir: { min: 1, max: 2 } }, v, 2.5) };
out.vueltaTramos = [3, 7, 8, 14, 20, 21, 30].map((d) => { const f = new Date(Date.parse('2026-11-16') - d * 86400000).toISOString().slice(0, 10); return [d, G.vuelta([f], '2026-11-16').tipo]; });
out.constancia = G.constancia(['2026-10-20', '2026-10-22', '2026-11-03', '2026-11-04', '2026-11-05', '2026-11-16'], '2026-11-18', 6);
console.log(JSON.stringify(out, null, 1));
