import { FastifyReply, FastifyRequest } from "fastify";
import UserDetails from "../models/user-details.model";
import { FarmerBankDetailsInput } from "../interfaces/farmer_bankdetails.interface";

// Create Farmer Bank Details
export async function createFarmerBankDetails(request: FastifyRequest, reply: FastifyReply) {
  try {
    const data = request.body as FarmerBankDetailsInput;

    const newRecord = await UserDetails.create({ ...data });

    return reply.status(201).send({
      status_code: 201,
      message: "user details created successfully",
      data: newRecord,
    });
  } catch (error: any) {
    return reply.status(500).send({
      status_code: 500,
      message: "Internal server error",
      error: error.message,
    });
  }
}

// Get Farmer Bank Details by ID
export async function getFarmerBankById(request: FastifyRequest, reply: FastifyReply) {
  try {
    const { id } = request.params as { id: string };

    if (!id) {
      return reply.status(400).send({
        status_code: 400,
        message: "ID is required",
      });
    }

    const record = await UserDetails.findOne({ where: { id } });

    if (!record) {
      return reply.status(404).send({
        status_code: 404,
        message: "user details not found",
        data: [],
      });
    }

    return reply.status(200).send({
      status_code: 200,
      message: "user details retrieved successfully",
      data: record,
    });
  } catch (error: any) {
    return reply.status(500).send({
      status_code: 500,
      message: "Internal server error",
      error: error.message,
    });
  }
}

// Get All Farmer Bank Details (with pagination)
export async function getAllFarmerBankDetails(
  request: FastifyRequest<{ Querystring: { page?: string; limit?: string } }>,
  reply: FastifyReply
) {
  try {
    const page = parseInt(request.query.page || "1");
    const limit = parseInt(request.query.limit || "10");
    const offset = (page - 1) * limit;

    const { rows, count } = await UserDetails.findAndCountAll({
      limit,
      offset,
    });

    if (!rows.length) {
      return reply.status(404).send({
        status_code: 404,
        message: "No user records found",
        data: [],
      });
    }

    return reply.status(200).send({
      status_code: 200,
      message: "user records retrieved successfully",
      data: rows,
      totalCount: count,
      page,
      limit,
    });
  } catch (error: any) {
    return reply.status(500).send({
      status_code: 500,
      message: "Internal server error",
      error: error.message,
    });
  }
}

// Update Farmer Bank Details
export async function updateFarmerBankDetails(request: FastifyRequest, reply: FastifyReply) {
  try {
    const { id } = request.params as { id: string };
    const updateData = request.body as Partial<FarmerBankDetailsInput>;

    if (!id) {
      return reply.status(400).send({
        status_code: 400,
        message: "ID is required",
      });
    }

    const [updated] = await UserDetails.update(updateData, { where: { id } });

    if (!updated) {
      return reply.status(404).send({
        status_code: 404,
        message: "user details not found",
      });
    }

    return reply.status(200).send({
      status_code: 200,
      message: "user details updated successfully",
    });
  } catch (error: any) {
    return reply.status(500).send({
      status_code: 500,
      message: "Internal server error",
      error: error.message,
    });
  }
}

// Delete Farmer Bank Details
export async function deleteFarmerBankDetails(request: FastifyRequest, reply: FastifyReply) {
  try {
    const { id } = request.params as { id: string };

    if (!id) {
      return reply.status(400).send({
        status_code: 400,
        message: "ID is required",
      });
    }

    const record = await UserDetails.findByPk(id);
    if (!record) {
      return reply.status(404).send({
        status_code: 404,
        message: "user details not found or already deleted",
      });
    }

    await record.destroy();

    return reply.status(200).send({
      status_code: 200,
      message: "user details deleted successfully",
    });
  } catch (error: any) {
    return reply.status(500).send({
      status_code: 500,
      message: "Internal server error",
      error: error.message,
    });
  }
}
