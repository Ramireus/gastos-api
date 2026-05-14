package com.example.controlgastosapp.repository

import android.util.Log
import com.example.controlgastosapp.db.GastoDao
import com.example.controlgastosapp.db.GastoEntity
import com.example.controlgastosapp.network.ApiService
import com.example.controlgastosapp.network.FirestoreService
import com.example.controlgastosapp.network.GastoApi
import com.example.controlgastosapp.network.VerificarResponse
import com.example.controlgastosapp.network.ReporteMensual
import com.example.controlgastosapp.network.ReporteCategorias
import kotlinx.coroutines.flow.Flow

/**
 * Repositorio central — patrón Repository.
 *
 * Estrategia OFFLINE-FIRST:
 * 1. Guarda SIEMPRE en SQLite (Room) primero → UI nunca espera la red
 * 2. Intenta sincronizar con la API REST → MongoDB
 * 3. Intenta sincronizar con Firestore
 * Sin red: datos en Room con sincronizado=false, se sincronizan después.
 */
class GastoRepository(
    private val dao: GastoDao,
    private val api: ApiService
) {
    /** Flow reactivo — la UI se actualiza sola al cambiar Room */
    val gastos: Flow<List<GastoEntity>> = dao.observarTodos()

    /** Insertar gasto offline-first */
    suspend fun insertar(nombre: String, valor: Double, categoria: String): GastoEntity {
        // 1. Guardar en SQLite inmediatamente
        val entidad = GastoEntity(nombre = nombre, valor = valor, categoria = categoria)
        val localId = dao.insertar(entidad).toInt()
        val guardado = entidad.copy(id = localId)

        // 2. Intentar sincronizar con API + Firestore en segundo plano
        try {
            val res = api.crearGasto(GastoApi(nombre = nombre, valor = valor, categoria = categoria))
            if (res.isSuccessful) {
                val mongoId = res.body()?.id ?: ""
                dao.marcarSincronizado(localId, mongoId)
                FirestoreService.guardarGasto(guardado.copy(mongoId = mongoId))
                Log.d("Repo", "Gasto sincronizado con API y Firestore")
            }
        } catch (e: Exception) {
            Log.w("Repo", "Sin conexión — guardado solo local: ${e.message}")
        }

        return guardado
    }

    /** Eliminar gasto */
    suspend fun eliminar(gasto: GastoEntity) {
        dao.eliminar(gasto)
        if (gasto.mongoId.isNotBlank()) {
            try { api.eliminarGasto(gasto.mongoId) } catch (_: Exception) {}
        }
    }

    /** Sincronizar pendientes cuando vuelve la conexión */
    suspend fun sincronizarPendientes() {
        val pendientes = dao.pendientesDeSinc()
        for (g in pendientes) {
            try {
                val res = api.crearGasto(GastoApi(nombre = g.nombre, valor = g.valor, categoria = g.categoria))
                if (res.isSuccessful) {
                    val mongoId = res.body()?.id ?: ""
                    dao.marcarSincronizado(g.id, mongoId)
                    FirestoreService.guardarGasto(g.copy(mongoId = mongoId))
                }
            } catch (e: Exception) {
                Log.w("Repo", "Fallo sinc ${g.id}: ${e.message}")
            }
        }
    }

    /** Verificar umbrales — lógica de negocio en el backend */
    suspend fun verificarUmbrales(): VerificarResponse? = try {
        api.verificarUmbrales().body()
    } catch (_: Exception) { null }

    /** Reporte mensual desde la API */
    suspend fun reporteMensual(): ReporteMensual? = try {
        api.reporteMensual().body()
    } catch (_: Exception) { null }

    /** Reporte por categorías desde la API */
    suspend fun reporteCategorias(): ReporteCategorias? = try {
        api.reporteCategorias().body()
    } catch (_: Exception) { null }

    /** Total local sin red */
    suspend fun totalLocal(): Double = dao.totalGeneral() ?: 0.0
}
