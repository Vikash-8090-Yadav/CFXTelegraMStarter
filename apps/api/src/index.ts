import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';

const app = express();
// Railway / Render set PORT; local uses API_PORT
const port = Number(process.env.PORT ?? process.env.API_PORT ?? 3001);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.get('/', (_req, res) => {
  res.json({ service: 'cfx-telegram-api', ok: true });
});
app.use('/api', routes);

app.listen(port, '0.0.0.0', () => {
  console.log(`CFX Telegram API running on port ${port}`);
});
