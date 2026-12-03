import { supabase } from "../utils/supabase";

export class ClientServiceError extends Error {
  constructor(message, code) {
    super(message);
    this.name = "ClientServiceError";
    this.code = code;
  }
}

const handleClientError = (error) => {
  if (error.code === "23503") {
    throw new ClientServiceError(
      "This client cannot be deleted because it has related shifts.",
      "CLIENT_HAS_SHIFTS",
    );
  }

  if (error.code === "23505") {
    throw new ClientServiceError(
      "A client with these details already exists.",
      "CLIENT_ALREADY_EXISTS",
    );
  }

  throw new ClientServiceError(
    "Something went wrong while working with the client.",
    error.code || "CLIENT_ERROR",
  );
};

const checkClientExists = async (id) => {
  const { data, error } = await supabase
    .from("clients")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (error) handleClientError(error);

  if (!data) {
    throw new ClientServiceError("Client not found.", "CLIENT_NOT_FOUND");
  }
};

export const getClients = async () => {
  const { data, error } = await supabase.from("clients").select("*");

  if (error) handleClientError(error);

  return data;
};

export const addClient = async ({ name, address, additional_info }) => {
  const { data, error } = await supabase
    .from("clients")
    .insert({
      name,
      address,
      additional_info,
    })
    .select()
    .single();

  if (error) handleClientError(error);

  return data;
};

export const updateClient = async ({ id, name, address, additional_info }) => {
  await checkClientExists(id);

  const { data, error } = await supabase
    .from("clients")
    .update({
      name,
      address,
      additional_info,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) handleClientError(error);

  return data;
};

export const deleteClient = async ({ id }) => {
  await checkClientExists(id);

  const { data, error } = await supabase
    .from("clients")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) handleClientError(error);

  if (!data) {
    throw new ClientServiceError(
      "Client could not be deleted. It may have related shifts.",
      "CLIENT_DELETE_FAILED",
    );
  }
};
