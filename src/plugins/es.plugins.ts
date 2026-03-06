import { FastifyPluginAsync } from "fastify";
import { esClient } from "../search/esclient"; // adjust path

const esUserIndexPlugin: FastifyPluginAsync = async (fastify) => {
    const index = "users";

    try {
        const exists = await esClient.indices.exists({ index });

        if (!exists) {
            await esClient.indices.create({
                index,
                mappings: {
                    properties: {
                        id: { type: "keyword" },
                        first_name: { type: "text" },
                        middle_name: { type: "text" },
                        last_name: { type: "text" },
                        phone: { type: "keyword" },
                        email: { type: "keyword" },
                        gender: { type: "keyword" },
                        birth_date: { type: "date" },
                        address: { type: "text" },
                        status: { type: "keyword" },
                        created_at: { type: "date" },
                        updated_at: { type: "date" }
                    }
                }
            });
            fastify.log.info(`Elasticsearch index created: ${index}`);
        } else {
            fastify.log.info(`Elasticsearch index already exists: ${index}`);
        }
    } catch (error: any) {
        fastify.log.error("Error creating Elasticsearch user index: " + error.message);
    }
};

export default esUserIndexPlugin;
