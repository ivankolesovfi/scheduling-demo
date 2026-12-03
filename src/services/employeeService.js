import { supabase } from "../utils/supabase";

export class EmployeeServiceError extends Error {
  constructor(message, code) {
    super(message);
    this.name = "EmployeeServiceError";
    this.code = code;
  }
}

const handleEmployeeError = (error) => {
  if (error.code === "23503") {
    throw new EmployeeServiceError(
      "This employee cannot be deleted because they have related shifts.",
      "EMPLOYEE_HAS_SHIFTS",
    );
  }

  if (error.code === "23505") {
    throw new EmployeeServiceError(
      "An employee with these details already exists.",
      "EMPLOYEE_ALREADY_EXISTS",
    );
  }

  throw new EmployeeServiceError(
    "Something went wrong while working with the employee.",
    error.code || "EMPLOYEE_ERROR",
  );
};

const checkEmployeeExists = async (id) => {
  const { data, error } = await supabase
    .from("employees")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (error) handleEmployeeError(error);

  if (!data) {
    throw new EmployeeServiceError("Employee not found.", "EMPLOYEE_NOT_FOUND");
  }
};

export const getEmployees = async () => {
  const { data, error } = await supabase.from("employees").select("*");

  if (error) handleEmployeeError(error);

  return data;
};

export const addEmployee = async ({ name, phone }) => {
  const { data, error } = await supabase
    .from("employees")
    .insert({
      name,
      phone: phone || null,
    })
    .select()
    .single();

  if (error) handleEmployeeError(error);

  return data;
};

export const updateEmployee = async ({ id, name, phone }) => {
  await checkEmployeeExists(id);

  const { data, error } = await supabase
    .from("employees")
    .update({
      name,
      phone: phone || null,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) handleEmployeeError(error);

  return data;
};

export const deleteEmployee = async ({ id }) => {
  await checkEmployeeExists(id);

  const { data, error } = await supabase
    .from("employees")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) handleEmployeeError(error);

  if (!data) {
    throw new EmployeeServiceError(
      "Employee could not be deleted. They may have related shifts.",
      "EMPLOYEE_DELETE_FAILED",
    );
  }
};
