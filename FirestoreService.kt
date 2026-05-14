package com.example.controlgastosapp.network

import android.util.Log
import com.example.controlgastosapp.db.GastoEntity
import com.google.firebase.firestore.ktx.firestore
import com.google.firebase.ktx.Firebase
import kotlinx.coroutines.tasks.await

/**
 * Servicio Firestore — persistencia NoSQL en la nube.
 * HU-06: Los gastos se sincronizan con Firebase para
 *        respaldo en la nube y acceso multi-dispositivo.
 */
object FirestoreService {

    private val db         = Firebase.firestore
    private val colGastos  = db.collection("gastos")
    private val colPresup  = db.collection("presupuestos")

    /** Guardar un gasto en Firestore */
    suspend fun guardarGasto(gasto: GastoEntity): String {
        return try {
            val doc = colGastos.add(mapOf(
                "nombre"      to gasto.nombre,
                "valor"       to gasto.valor,
                "categoria"   to gasto.categoria,
                "fecha"       to gasto.fecha,
                "mongoId"     to gasto.mongoId
            )).await()
            Log.d("Firestore", "Gasto guardado: ${doc.id}")
            doc.id
        } catch (e: Exception) {
            Log.e("Firestore", "Error guardando gasto: ${e.message}")
            ""
        }
    }

    /** Eliminar un gasto de Firestore */
    suspend fun eliminarGasto(firestoreId: String) {
        try {
            colGastos.document(firestoreId).delete().await()
        } catch (e: Exception) {
            Log.e("Firestore", "Error eliminando: ${e.message}")
        }
    }

    /** Guardar presupuesto en Firestore (documento por categoría) */
    suspend fun guardarPresupuesto(categoria: String, limite: Double, umbral: Int) {
        try {
            colPresup.document(categoria).set(mapOf(
                "categoria"    to categoria,
                "limite"       to limite,
                "umbralAlerta" to umbral
            )).await()
        } catch (e: Exception) {
            Log.e("Firestore", "Error presupuesto: ${e.message}")
        }
    }
}
