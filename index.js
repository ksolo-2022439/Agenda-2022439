process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

import 'dotenv/config'
import { config } from 'dotenv';
import { initServer } from './src/configs/app.js';

config();

initServer();