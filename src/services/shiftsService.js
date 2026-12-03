import { supabase } from "../utils/supabase";

export class ShiftServiceError extends Error {
  constructor(message, code) {
    super(message);
    this.name = "ShiftServiceError";
    this.code = code;
  }
}

const handleShiftError = (error) => {
  if (error.code === "23P01") {
    throw new ShiftServiceError(
      "This employee already has an overlapping shift.",
      "SHIFT_EMPLOYEE_OVERLAP",
    );
  }

  if (error.code === "23514") {
    throw new ShiftServiceError(
      "A shift must have an employee, a client, and a valid time range.",
      "SHIFT_VALIDATION_FAILED",
    );
  }

  if (error.code === "23503") {
    throw new ShiftServiceError(
      "The selected employee or client no longer exists.",
      "SHIFT_RELATION_NOT_FOUND",
    );
  }

  if (error.code === "23505") {
    throw new ShiftServiceError(
      "A shift with these details already exists.",
      "SHIFT_ALREADY_EXISTS",
    );
  }

  throw new ShiftServiceError(
    "Something went wrong while working with the shift.",
    error.code || "SHIFT_ERROR",
  );
};

const validateShift = ({ start_time, end_time, employee_id, client_id }) => {
  if (employee_id === null || employee_id === undefined || employee_id === "") {
    throw new ShiftServiceError("Select an employee.", "SHIFT_EMPLOYEE_REQUIRED");
  }

  if (client_id === null || client_id === undefined || client_id === "") {
    throw new ShiftServiceError("Select a client.", "SHIFT_CLIENT_REQUIRED");
  }

  if (!start_time || !end_time) {
    throw new ShiftServiceError(
      "Provide both a start time and an end time.",
      "SHIFT_TIME_REQUIRED",
    );
  }

  const startTime = new Date(start_time);
  const endTime = new Date(end_time);

  if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime())) {
    throw new ShiftServiceError(
      "Provide valid start and end times.",
      "SHIFT_TIME_INVALID",
    );
  }

  if (startTime >= endTime) {
    throw new ShiftServiceError(
      "The shift end time must be after the start time.",
      "SHIFT_TIME_ORDER_INVALID",
    );
  }

  const isSameDay =
    startTime.getFullYear() === endTime.getFullYear() &&
    startTime.getMonth() === endTime.getMonth() &&
    startTime.getDate() === endTime.getDate();

  if (!isSameDay) {
    throw new ShiftServiceError(
      "A shift must start and end on the same day.",
      "SHIFT_MULTIDAY_NOT_ALLOWED",
    );
  }

  const getMinutesFromMidnight = (date) => date.getHours() * 60 + date.getMinutes();
  const startMinutes = getMinutesFromMidnight(startTime);
  const endMinutes = getMinutesFromMidnight(endTime);

  if (startMinutes < 7 * 60 || endMinutes > 19 * 60) {
    throw new ShiftServiceError(
      "Shift times must stay between 07:00 and 19:00.",
      "SHIFT_OUTSIDE_WORKING_HOURS",
    );
  }

  if (endMinutes - startMinutes < 2 * 60) {
    throw new ShiftServiceError(
      "A shift must be at least two hours long.",
      "SHIFT_DURATION_TOO_SHORT",
    );
  }
};

const checkEmployeeExists = async (id) => {
  const { data, error } = await supabase
    .from("employees")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (error) handleShiftError(error);

  if (!data) {
    throw new ShiftServiceError(
      "The selected employee does not exist.",
      "SHIFT_EMPLOYEE_NOT_FOUND",
    );
  }
};

const checkClientExists = async (id) => {
  const { data, error } = await supabase
    .from("clients")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (error) handleShiftError(error);

  if (!data) {
    throw new ShiftServiceError(
      "The selected client does not exist.",
      "SHIFT_CLIENT_NOT_FOUND",
    );
  }
};

const checkShiftExists = async (id) => {
  const { data, error } = await supabase
    .from("shifts")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (error) handleShiftError(error);

  if (!data) {
    throw new ShiftServiceError("Shift not found.", "SHIFT_NOT_FOUND");
  }
};

const checkEmployeeAvailability = async ({
  employee_id,
  start_time,
  end_time,
  excludeShiftId,
}) => {
  let query = supabase
    .from("shifts")
    .select("id")
    .eq("employee_id", employee_id)
    .lt("start_time", end_time)
    .gt("end_time", start_time)
    .limit(1);

  if (excludeShiftId !== undefined && excludeShiftId !== null) {
    query = query.neq("id", excludeShiftId);
  }

  const { data, error } = await query.maybeSingle();

  if (error) handleShiftError(error);

  if (data) {
    throw new ShiftServiceError(
      "This employee already has an overlapping shift.",
      "SHIFT_EMPLOYEE_OVERLAP",
    );
  }
};

const validateShiftRelationsAndAvailability = async (shift, excludeShiftId) => {
  validateShift(shift);
  await checkEmployeeExists(shift.employee_id);
  await checkClientExists(shift.client_id);
  await checkEmployeeAvailability({ ...shift, excludeShiftId });
};

export const getShifts = async () => {
  const { data, error } = await supabase.from("shifts").select("*");

  if (error) handleShiftError(error);

  return data;
};

export const addShift = async ({
  start_time,
  end_time,
  status,
  notes,
  employee_id,
  client_id,
}) => {
  const shift = {
    start_time,
    end_time,
    status,
    notes,
    employee_id,
    client_id,
  };

  await validateShiftRelationsAndAvailability(shift);

  const { data, error } = await supabase
    .from("shifts")
    .insert(shift)
    .select()
    .single();

  if (error) handleShiftError(error);

  return data;
};

export const updateShift = async ({
  id,
  start_time,
  end_time,
  status,
  notes,
  employee_id,
  client_id,
}) => {
  await checkShiftExists(id);

  const shift = {
    start_time,
    end_time,
    status,
    notes,
    employee_id,
    client_id,
  };

  await validateShiftRelationsAndAvailability(shift, id);

  const { data, error } = await supabase
    .from("shifts")
    .update(shift)
    .eq("id", id)
    .select()
    .single();

  if (error) handleShiftError(error);

  return data;
};

export const deleteShift = async ({ id }) => {
  await checkShiftExists(id);

  const { data, error } = await supabase
    .from("shifts")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) handleShiftError(error);

  if (!data) {
    throw new ShiftServiceError(
      "Shift could not be deleted.",
      "SHIFT_DELETE_FAILED",
    );
  }
};
