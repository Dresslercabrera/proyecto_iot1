// src/models/Sensor.js
const { pool } = require("../config/database");

class Sensor {
    constructor(data) {
        this.id = data.id;
        this.luz = data.luz;
        this.sonido = data.sonido;
        this.fecha = data.fecha;
    }

    // ================== OBTENER TODOS (con paginación) ==================
    static async getAll(limit = 100, offset = 0) {
        try {
            const [rows] = await pool.execute(
                "SELECT * FROM datos_sensores ORDER BY fecha DESC LIMIT ? OFFSET ?",
                [Number(limit), Number(offset)]
            );
            return rows.map(row => new Sensor(row));
        } catch (error) {
            console.error("❌ Error en getAll:", error);
            throw error;
        }
    }

    // ================== OBTENER RECIENTES ==================
    static async getRecent(limit = 50) {
        try {
            const [rows] = await pool.execute(
                "SELECT * FROM datos_sensores ORDER BY fecha DESC LIMIT ?",
                [Number(limit)]
            );
            return rows.map(row => new Sensor(row));
        } catch (error) {
            console.error("❌ Error en getRecent:", error);
            throw error;
        }
    }

    // ================== POR RANGO DE FECHAS ==================
    static async getByDateRange(startDate, endDate) {
        try {
            const [rows] = await pool.execute(
                "SELECT * FROM datos_sensores WHERE fecha BETWEEN ? AND ? ORDER BY fecha DESC",
                [startDate, endDate]
            );
            return rows.map(row => new Sensor(row));
        } catch (error) {
            console.error("❌ Error en getByDateRange:", error);
            throw error;
        }
    }

    // ================== ESTADÍSTICAS ==================
    static async getStats() {
        try {
            const [rows] = await pool.execute(`
                SELECT 
                    COUNT(*) AS total_registros,
                    AVG(luz) AS promedio_luz,
                    MIN(luz) AS min_luz,
                    MAX(luz) AS max_luz,
                    AVG(sonido) AS promedio_sonido,
                    MIN(sonido) AS min_sonido,
                    MAX(sonido) AS max_sonido,
                    MIN(fecha) AS fecha_primer_registro,
                    MAX(fecha) AS fecha_ultimo_registro
                FROM datos_sensores
            `);
            return rows[0];
        } catch (error) {
            console.error("❌ Error en getStats:", error);
            throw error;
        }
    }

    // ================== AGRUPAR POR HORA ==================
    static async getHourlyData(hours = 24) {
        try {
            const [rows] = await pool.execute(`
                SELECT 
                    DATE_FORMAT(fecha, '%Y-%m-%d %H:00:00') AS hora,
                    AVG(luz) AS promedio_luz,
                    AVG(sonido) AS promedio_sonido,
                    COUNT(*) AS cantidad_registros
                FROM datos_sensores 
                WHERE fecha >= DATE_SUB(NOW(), INTERVAL ? HOUR)
                GROUP BY DATE_FORMAT(fecha, '%Y-%m-%d %H:00:00')
                ORDER BY hora ASC
            `, [Number(hours)]);
            return rows;
        } catch (error) {
            console.error("❌ Error en getHourlyData:", error);
            throw error;
        }
    }

    // ================== CREAR NUEVO REGISTRO ==================
    static async create(sensorData) {
        try {
            const { luz, sonido } = sensorData;
            const [result] = await pool.execute(
                "INSERT INTO datos_sensores (luz, sonido, fecha) VALUES (?, ?, NOW())",
                [luz, sonido]
            );
            return result.insertId;
        } catch (error) {
            console.error("❌ Error en create:", error);
            throw error;
        }
    }

    // ================== OBTENER ÚLTIMO REGISTRO ==================
    static async getLatest() {
        try {
            const [rows] = await pool.execute(
                "SELECT * FROM datos_sensores ORDER BY fecha DESC LIMIT 1"
            );
            return rows.length > 0 ? new Sensor(rows[0]) : null;
        } catch (error) {
            console.error("❌ Error en getLatest:", error);
            throw error;
        }
    }
}

module.exports = Sensor;
