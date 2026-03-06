import fastify from 'fastify';
import pino from 'pino';

// const server = fastify({
//   logger: pino({
//     level: 'info', // Log level
//     transport: {
//       target: 'pino-pretty', // Optional for readable logs
//       options: {
//         colorize: true,
//         translateTime: 'HH:MM:ss Z'
//       }
//     }
//   })
// });


const server = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty',
    options: {
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname'
    }
  }
});
export default server;