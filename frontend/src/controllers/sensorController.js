// src/controllers/sensorController.js
const Sensor = require("../models/Sensor");

let io; // instancia de socket.io (inyectada desde server.js)

// ================== SOCKET ==================
const initSocket = (socketIo) => {
    io = socketIo;
};

// ================== OBTENER DATOS ==================

// Datos recientes (últimos X registros)
exports.getRecentData = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const data = await Sensor.getRecent(limit);
        res.json({ success: true, data });
    } catch (error) {
        console.error("❌ Error en getRecentData:", error);
        res.status(500).json({ success: false, message: "Error al obtener datos recientes" });
    }
};

// Todos los datos con paginación
exports.getAllData = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        const page = parseInt(req.query.page) || 1;
        const offset = (page - 1) * limit;

        const data = await Sensor.getAll(limit, offset);
        res.json({
            success: true,
            data,
            pagination: { page, limit, offset }
        });
    } catch (error) {
        console.error("❌ Error en getAllData:", error);
        res.status(500).json({ success: false, message: "Error al obtener todos los datos" });
    }
};

// Datos por rango de fechas
exports.getDataByDateRange = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        if (!startDate || !endDate) {
            return res.status(400).json({ success: false, message: "Fechas de inicio y fin son requeridas" });
        }

        const data = await Sensor.getByDateRange(startDate, endDate);
        res.json({ success: true, data });
    } catch (error) {
        console.error("❌ Error en getDataByDateRange:", error);
        res.status(500).json({ success: false, message: "Error al obtener datos por rango" });
    }
};

// Estadísticas (promedios, máximos y mínimos)
exports.getStats = async (req, res) => {
    try {
        const stats = await Sensor.getStats();
        res.json({ success: true, stats });
    } catch (error) {
        console.error("❌ Error en getStats:", error);
        res.status(500).json({ success: false, message: "Error al obtener estadísticas" });
    }
};

// Datos agrupados por hora (últimas X horas)
exports.getHourlyData = async (req, res) => {
    try {
        const hours = parseInt(req.query.hours) || 24;
        const data = await Sensor.getHourlyData(hours);
        res.json({ success: true, data });
    } catch (error) {
        console.error("❌ Error en getHourlyData:", error);
        res.status(500).json({ success: false, message: "Error al obtener datos por hora" });
    }
};

// Último registro
exports.getLatest = async (req, res) => {
    try {
        const latest = await Sensor.getLatest();
        if (!latest) {
            return res.status(404).json({ success: false, message: "No hay registros aún" });
        }
        res.json({ success: true, data: latest });
    } catch (error) {
        console.error("❌ Error en getLatest:", error);
        res.status(500).json({ success: false, message: "Error al obtener último registro" });
    }
};

// ================== CREAR DATOS ==================

// Crear nuevo registro (desde ESP32 o simulador)
exports.createData = async (req, res) => {
    try {
        const { luz, sonido } = req.body;
        if (luz === undefined || sonido === undefined) {
            return res.status(400).json({ success: false, message: "Valores de luz y sonido son requeridos" });
        }

        const insertId = await Sensor.create({ luz, sonido });
        const newData = await Sensor.getLatest(); // obtenemos el registro recién insertado

        // 🔥 Emitir en tiempo real si hay sockets conectados
        if (io) io.emit("nuevo_dato", newData);

        res.status(201).json({
            success: true,
            message: "Datos insertados correctamente",
            data: newData
        });
    } catch (error) {
        console.error("❌ Error en createData:", error);
        res.status(500).json({ success: false, message: "Error al crear datos de sensor" });
    }
};

// ================== EXPORTS ==================
exports.initSocket = initSocket;
