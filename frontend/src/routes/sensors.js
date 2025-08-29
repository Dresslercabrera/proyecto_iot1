const express = require('express');
const router = express.Router();
const sensorController = require('../controllers/sensorController');
const { authenticateToken } = require('../middleware/auth');

// ✅ Todas las rutas de sensores requieren autenticación
router.use(authenticateToken);

// ================== RUTAS DE SENSORES ==================

// 📌 Obtener datos recientes
router.get('/recent', async (req, res, next) => {
  try {
    await sensorController.getRecentData(req, res);
  } catch (error) {
    next(error);
  }
});

// 📌 Obtener todos los datos con paginación
router.get('/all', async (req, res, next) => {
  try {
    await sensorController.getAllData(req, res);
  } catch (error) {
    next(error);
  }
});

// 📌 Obtener datos por rango de fechas
router.get('/range', async (req, res, next) => {
  try {
    await sensorController.getDataByDateRange(req, res);
  } catch (error) {
    next(error);
  }
});

// 📌 Obtener estadísticas
router.get('/stats', async (req, res, next) => {
  try {
    await sensorController.getStats(req, res);
  } catch (error) {
    next(error);
  }
});

// 📌 Obtener datos agrupados por hora
router.get('/hourly', async (req, res, next) => {
  try {
    await sensorController.getHourlyData(req, res);
  } catch (error) {
    next(error);
  }
});

// 📌 Obtener último registro
router.get('/latest', async (req, res, next) => {
  try {
    await sensorController.getLatest(req, res);
  } catch (error) {
    next(error);
  }
});

// 📌 Crear nuevo registro (para simulación o pruebas)
router.post('/create', async (req, res, next) => {
  try {
    await sensorController.createData(req, res);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
