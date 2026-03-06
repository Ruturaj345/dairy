// import fp from 'fastify-plugin';
// import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
// import { decodeToken } from '../middleware/verify_token';
// import { setCurrentUser } from '../db/hooks/time_format_hook';

// export default fp(async (fastify: FastifyInstance) => {
//   fastify.decorateRequest('user', null);

//   fastify.addHook('preHandler', async (request: FastifyRequest, reply: FastifyReply) => {
//     if(!request.headers?.authorization || request.headers?.authorization == 'null')
//       return;
//     const user = await decodeToken(request, reply);
//     if (user) {
//       request.user = user;
//       setCurrentUser(user.user_id);
      
//       const now = new Date();
      
//       // Automatically handle created_by, updated_by, created_at and updated_at fields
//       if (request.method === 'POST' && request.body && typeof request.body === 'object') {
//         // For POST requests, set both created_by/updated_by and created_at/updated_at
//         request.body = {
//           ...request.body,
//           created_by: user.user_id,
//           updated_by: user.user_id,
//           created_at: now,
//           updated_at: now
//         };
//       } else if (request.method === 'PUT' && request.body && typeof request.body === 'object') {
//         // For PUT requests, set only updated_by and updated_at
//         request.body = {
//           ...request.body,
//           updated_by: user.user_id,
//           updated_at: now
//         };
//       }
//     }
//   });
  
//   fastify.addHook('onResponse', () => {
//     setCurrentUser(null); 
//   });
// }, {
//   name: 'user-context'
// });