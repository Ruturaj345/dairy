import { FastifyInstance } from "fastify";
import {
    createcollection, getAllCollections,
    getCollectionById,
    updateCollection,
    deleteCollection,
    getCollectionByFarmerCode,
} from "../controller/collection.controller";

export async function collectionRoutes(fastify: FastifyInstance) {
    fastify.post("/", createcollection);
    fastify.get("/", getAllCollections);
    fastify.get("/farmer/:code", getCollectionByFarmerCode);
    fastify.get("/:id", getCollectionById);
    fastify.put("/:id", updateCollection);
    fastify.delete("/:id", deleteCollection);
}
