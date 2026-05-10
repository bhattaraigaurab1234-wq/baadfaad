require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');
const path    = require('path');

const authRoutes         = require('./routes/auth.routes');
const groupRoutes        = require('./routes/group.routes');
const expenseRoutes      = require('./routes/expense.routes');
const balanceRoutes      = require('./routes/balance.routes');
const paymentRoutes      = require('./routes/payment.routes');
const notificationRoutes = require('./routes/notification.routes');
const userRoutes         = require('./routes/user.routes');
const messageRoutes      = require('./routes/message.routes');
const friendRoutes       = require('./routes/friend.routes');
const dmRoutes           = require('./routes/dm.routes');
const aiRoutes           = require('./routes/ai.routes');
const { errorHandler }   = require('./middleware/error.middleware');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/api/health', (req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));

app.use('/api/auth',                     authRoutes);
app.use('/api/groups',                   groupRoutes);
app.use('/api/groups/:groupId/messages', messageRoutes);
app.use('/api/expenses',                 expenseRoutes);
app.use('/api/balances',                 balanceRoutes);
app.use('/api/payments',                 paymentRoutes);
app.use('/api/notifications',            notificationRoutes);
app.use('/api/users',                    userRoutes);
app.use('/api/friends',                  friendRoutes);
app.use('/api/dm',                       dmRoutes);
app.use('/api/ai',                       aiRoutes);

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use(errorHandler);

module.exports = app;
