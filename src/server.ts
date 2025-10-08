import express, { Request, Response } from "express";
import cors from "cors";
import pool from "./db";
import { Booking } from "./types";
import { RowDataPacket, ResultSetHeader } from "mysql2";

const app = express();
const port = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// =======================================================
//                   ENDPOINT API
// =======================================================

app.get("/api/bookings", async (req: Request, res: Response) => {
  try {
    const query = "SELECT * FROM bookings ORDER BY date DESC, startTime DESC";
    const [rows] = await pool.query<RowDataPacket[]>(query);
    const fetchedBookings = rows as Booking[];

    const processedBookings = fetchedBookings.map((booking) => ({
      ...booking,
      consumption:
        typeof booking.consumption === "string"
          ? JSON.parse(booking.consumption)
          : booking.consumption,
    }));

    res.status(200).json(processedBookings);
  } catch (error) {
    console.error("Error get data from booking:", error);
    res.status(500).json({ message: "Gagal mengambil data dari database." });
  }
});

app.post(
  "/api/bookings",
  async (req: Request<{}, {}, Booking>, res: Response) => {
    const data: Booking = req.body;

    const consumptionJson = JSON.stringify(data.consumption);

    const query = `
        INSERT INTO bookings 
        (unit, room, capacity, date, startTime, endTime, participants, consumption, consumptionNominal)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const values = [
      data.unit,
      data.room,
      data.capacity,
      data.date,
      data.startTime,
      data.endTime,
      data.participants,
      consumptionJson,
      data.consumptionNominal,
    ];

    try {
      const [result] = await pool.execute(query, values);

      const insertResult = result as ResultSetHeader;
      const newBookingId = insertResult.insertId;

      console.log(
        `Pemesanan baru dengan ID ${newBookingId} berhasil disimpan.`
      );

      res.status(201).json({
        message: "Pemesanan berhasil dibuat!",
        booking: { ...data, id: newBookingId },
      });
    } catch (error) {
      console.error("Error saat menyimpan pemesanan:", error);
      res.status(500).json({ message: "Gagal menyimpan data ke database." });
    }
  }
);

app.listen(port, () => {
  console.log(`Running http://localhost:${port}`);
});
