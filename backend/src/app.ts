import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import teamsRouter from './routes/teams.js';
import groupsRouter from './routes/groups.js';
import simulateRouter from './routes/simulate.js';
import spec from './openapi.js';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/teams', teamsRouter);
app.use('/api/groups', groupsRouter);
app.use('/api/simulate', simulateRouter);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(spec));

export default app;
