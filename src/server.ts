import express, { Request, Response } from "express";

const app = express();
const PORT = 3000;

app.use(express.json()); // parsing incoming json

app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "Ok" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
