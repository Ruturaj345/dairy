import { Model, ModelStatic } from 'sequelize';
import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import User from '../models/user.model';
import Role from '../models/role.model';
import Shift from '../models/shift.model';
import Client from '../models/client.model';
import UserMapping from '../models/user-mapping.model';
import Collection from '../models/collection.model';
import UserDetails from '../models/user-details.model';
import Meeting from '../models/meeting.model';
import Payment from '../models/payment.model';
import UserInvitation from '../models/user-invitation.model';

// Import all models
declare module 'fastify' {
    interface FastifyInstance {
        models: {
            User: ModelStatic<User>;
            Role: ModelStatic<Role>;
            Shift: ModelStatic<Shift>;
            Client: ModelStatic<Client>;
            UserMapping: ModelStatic<UserMapping>;
            collection: ModelStatic<Collection>;
            UserDetails: ModelStatic<UserDetails>;
            Meeting: ModelStatic<Meeting>;
            Payment: ModelStatic<Payment>;
            UserInvitation: ModelStatic<UserInvitation>;
        }
    }
}

// Model Initialization Plugin
const modelInitializationPlugin: FastifyPluginAsync = fp(async (fastify) => {
    // Ensure sequelize is available
    if (!fastify.sequelize) {
        throw new Error('Sequelize instance not found. Ensure sequelize plugin is registered first.');
    }
    // Initialize models
    const models = {
        User: User.initModel(fastify.sequelize),
        Role: Role.initModel(fastify.sequelize),
        Shift: Shift.initModel(fastify.sequelize),
        Client: Client.initModel(fastify.sequelize),
        UserMapping: UserMapping.initModel(fastify.sequelize),
        collection: Collection.initModel(fastify.sequelize),
        UserDetails: UserDetails.initModel(fastify.sequelize),
        Meeting: Meeting.initModel(fastify.sequelize),
        Payment: Payment.initModel(fastify.sequelize),
        UserInvitation: UserInvitation.initModel(fastify.sequelize)
    }

    fastify.decorate('models', models as {
        User: ModelStatic<User>;
        Role: ModelStatic<Role>;
        Shift: ModelStatic<Shift>;
        Client: ModelStatic<Client>;
        UserMapping: ModelStatic<UserMapping>;
        collection: ModelStatic<Collection>;
        UserDetails: ModelStatic<UserDetails>;
        Meeting: ModelStatic<Meeting>;
        Payment: ModelStatic<Payment>;
        UserInvitation: ModelStatic<UserInvitation>;

    });

    const setupAssociations = (modelMap: typeof models) => {
        const {
            User, Role, Shift, Client, UserMapping, collection, UserDetails, Payment, UserInvitation
        } = modelMap;

        User.hasMany(UserMapping, { foreignKey: 'user_id', as: 'user_mappings' });
        UserMapping.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
        Shift.belongsTo(Client, { foreignKey: 'client_id', as: 'client' })

        UserMapping.belongsTo(Client, { foreignKey: 'client_id', as: 'client' });
        UserMapping.belongsTo(Shift, { foreignKey: 'shift_id', as: 'shift' });
        UserMapping.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });

        collection.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });
        collection.belongsTo(User, { foreignKey: 'updated_by', as: 'updater' });            

        UserInvitation.belongsTo(Client, { foreignKey: 'client_id', as: 'client' });


       
    }
    setupAssociations(models);
    fastify.log.info('Models initialized successfully');


});

export default modelInitializationPlugin;
