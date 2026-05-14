package com.example.controlgastosapp.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.controlgastosapp.db.AppDatabase
import com.example.controlgastosapp.db.GastoEntity
import com.example.controlgastosapp.network.AlertaCategoria
import com.example.controlgastosapp.network.ApiService
import com.example.controlgastosapp.network.CategoriaReporte
import com.example.controlgastosapp.repository.GastoRepository
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

/**
 * ViewModel — gestiona el estado de la UI y delega lógica al Repository.
 * Sobrevive rotaciones de pantalla.
 */
class GastoViewModel(app: Application) : AndroidViewModel(app) {

    private val repo = GastoRepository(
        dao = AppDatabase.getInstance(app).gastoDao(),
        api = ApiService.crear()
    )

    /** Lista reactiva de gastos locales */
    val gastos: StateFlow<List<GastoEntity>> = repo.gastos
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val _alertas = MutableStateFlow<List<AlertaCategoria>>(emptyList())
    val alertas: StateFlow<List<AlertaCategoria>> = _alertas

    private val _reporteCategorias = MutableStateFlow<List<CategoriaReporte>>(emptyList())
    val reporteCategorias: StateFlow<List<CategoriaReporte>> = _reporteCategorias

    private val _cargando = MutableStateFlow(false)
    val cargando: StateFlow<Boolean> = _cargando

    private val _mensaje = MutableStateFlow("")
    val mensaje: StateFlow<String> = _mensaje

    init {
        cargarDatosRemoto()
    }

    fun cargarDatosRemoto() {
        viewModelScope.launch {
            repo.sincronizarPendientes()
            val verificar = repo.verificarUmbrales()
            _alertas.value = verificar?.alertas ?: emptyList()
            val reporte = repo.reporteCategorias()
            _reporteCategorias.value = reporte?.categorias ?: emptyList()
        }
    }

    fun agregarGasto(nombre: String, valor: Double, categoria: String) {
        viewModelScope.launch {
            _cargando.value = true
            try {
                repo.insertar(nombre, valor, categoria)
                _mensaje.value = "✅ Gasto guardado"
                // Refrescar alertas desde la API
                val v = repo.verificarUmbrales()
                _alertas.value = v?.alertas ?: emptyList()
            } catch (e: Exception) {
                _mensaje.value = "❌ Error: ${e.message}"
            } finally {
                _cargando.value = false
            }
        }
    }

    fun eliminarGasto(gasto: GastoEntity) {
        viewModelScope.launch {
            repo.eliminar(gasto)
            _mensaje.value = "🗑️ Gasto eliminado"
        }
    }

    fun limpiarMensaje() { _mensaje.value = "" }
}
