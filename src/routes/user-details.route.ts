import { FastifyInstance } from "fastify";
import {createFarmerBankDetails, getFarmerBankById, getAllFarmerBankDetails, updateFarmerBankDetails, deleteFarmerBankDetails} from "../controller/user-details.controller";

export default async function userDetails(fastify: FastifyInstance) {
  fastify.post("/", createFarmerBankDetails);
  fastify.get("/:id", getFarmerBankById);
  fastify.get("/", getAllFarmerBankDetails);
  fastify.put("/:id", updateFarmerBankDetails);
  fastify.delete("/:id", deleteFarmerBankDetails);
}
