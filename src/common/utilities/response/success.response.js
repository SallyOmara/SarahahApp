export const SuccessResponse = ({
  res,
  message = "done",
  status = 200,
  data = undefined,
} = {}) => {
  return (res, res.json({ status, message, data }));
};
