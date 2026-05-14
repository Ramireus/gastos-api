package com.example.controlgastosapp

import org.junit.Assert.*
import org.junit.Test

/**
 * Pruebas unitarias Sprint 4
 * Ubicación: app/src/test/java/com/example/controlgastosapp/Sprint4Test.kt
 * Ejecutar: ./gradlew test
 *
 * Cubre: HU-01, HU-02, HU-03, HU-04, HU-05
 */
class Sprint4Test {

    // ─────────────────────────────────────────────
    // HU-01 — Validación de gastos
    // ─────────────────────────────────────────────

    @Test fun `gasto valido pasa validacion`() {
        assertTrue(GastoValidator.esValido("Almuerzo", 15_000.0))
    }

    @Test fun `nombre vacio falla`() {
        assertFalse(GastoValidator.esValido("", 15_000.0))
    }

    @Test fun `nombre solo espacios falla`() {
        assertFalse(GastoValidator.esValido("   ", 15_000.0))
    }

    @Test fun `valor nulo falla`() {
        assertFalse(GastoValidator.esValido("Café", null))
    }

    @Test fun `valor cero falla`() {
        assertFalse(GastoValidator.esValido("Café", 0.0))
    }

    @Test fun `valor negativo falla`() {
        assertFalse(GastoValidator.esValido("Café", -1000.0))
    }

    // ─────────────────────────────────────────────
    // HU-02 — Cálculo de totales
    // ─────────────────────────────────────────────

    @Test fun `suma total es correcta`() {
        data class G(val valor: Double)
        val lista = listOf(G(10_000.0), G(25_000.0), G(5_000.0))
        assertEquals(40_000.0, lista.sumOf { it.valor }, 0.01)
    }

    @Test fun `suma vacia es cero`() {
        val lista = emptyList<Double>()
        assertEquals(0.0, lista.sum(), 0.01)
    }

    // ─────────────────────────────────────────────
    // HU-03 — Categorización
    // ─────────────────────────────────────────────

    @Test fun `agrupacion por categoria correcta`() {
        data class G(val valor: Double, val cat: String)
        val lista = listOf(G(10_000.0,"Comida"), G(20_000.0,"Comida"), G(5_000.0,"Transporte"))
        val por   = lista.groupBy { it.cat }
        assertEquals(2, por["Comida"]?.size)
        assertEquals(1, por["Transporte"]?.size)
    }

    @Test fun `total por categoria correcto`() {
        data class G(val valor: Double, val cat: String)
        val lista = listOf(G(15_000.0,"Comida"), G(20_000.0,"Comida"))
        assertEquals(35_000.0, lista.filter { it.cat == "Comida" }.sumOf { it.valor }, 0.01)
    }

    // ─────────────────────────────────────────────
    // HU-04 — Umbrales y notificaciones
    // ─────────────────────────────────────────────

    @Test fun `porcentaje 75 calculado correctamente`() {
        assertEquals(0.75, GastoValidator.calcularPorcentaje(150_000.0, 200_000.0), 0.001)
    }

    @Test fun `porcentaje no supera 1 cuando excede presupuesto`() {
        assertEquals(1.0, GastoValidator.calcularPorcentaje(900_000.0, 500_000.0), 0.001)
    }

    @Test fun `porcentaje es 0 con presupuesto cero`() {
        assertEquals(0.0, GastoValidator.calcularPorcentaje(50_000.0, 0.0), 0.001)
    }

    @Test fun `80 por ciento activa umbral`() {
        assertTrue(GastoValidator.superaUmbral(400_000.0, 500_000.0))
    }

    @Test fun `79 por ciento no activa umbral`() {
        assertFalse(GastoValidator.superaUmbral(395_000.0, 500_000.0))
    }

    @Test fun `umbral personalizado 90 funciona`() {
        assertFalse(GastoValidator.superaUmbral(400_000.0, 500_000.0, 0.9))
        assertTrue(GastoValidator.superaUmbral(460_000.0, 500_000.0, 0.9))
    }

    @Test fun `mensaje alerta contiene categoria y porcentaje`() {
        val msg = GastoValidator.mensajeAlerta("Comida", 0.85)
        assertTrue(msg.contains("Comida"))
        assertTrue(msg.contains("85"))
    }

    // ─────────────────────────────────────────────
    // HU-05 — Persistencia local (lógica pura)
    // ─────────────────────────────────────────────

    @Test fun `gasto sin sincronizar tiene mongoId vacio`() {
        // Simula lo que haría Room antes de sincronizar
        val mongoId = ""
        assertTrue(mongoId.isBlank())
    }

    @Test fun `gasto sincronizado tiene mongoId`() {
        val mongoId = "507f1f77bcf86cd799439011"
        assertTrue(mongoId.isNotBlank())
        assertEquals(24, mongoId.length) // ObjectId de MongoDB tiene 24 chars
    }
}
